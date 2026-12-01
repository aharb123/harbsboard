// Puzzle training: adaptive, filtered practice, timed challenges and the original set.
import { PUZZLES as LEGACY } from '../../data/puzzles.js';
import { LineSession } from '../core/line-session.js';
import { lichessPuzzles } from '../data.js';
import * as profile from '../profile/profile.js';
import { themeName } from './themes.js';
import { $, el, head, pad, actions, button, seg, select, item, group, load, save } from '../ui/dom.js';

const LEVELS = { all: [0, 9999], beginner: [0, 1199], intermediate: [1200, 1799], advanced: [1800, 9999] };
const PHASES = ['opening', 'middlegame', 'endgame'];
const SKIP_THEMES = new Set([...PHASES, 'short', 'long', 'veryLong', 'oneMove', 'master', 'masterVsMaster', 'superGM']);
const stars = d => '★'.repeat(d) + '☆'.repeat(3 - d);
const legacyId = p => `legacy-${p.id}`;

export function initPuzzles(app) {
  const { game, board } = app;
  const filters = { level: 'all', theme: '', phase: '', ...load('harb.puzzleFilters', {}) };
  const panel = $('panel-puzzles');
  let data = null;
  const recent = [];

  const ensure = async () => {
    if (!data) data = await lichessPuzzles();
    return data;
  };

  // ── Choosing puzzles ───────────────────────────────────────────────────────
  const random = list => list[Math.floor(Math.random() * list.length)];
  function choose(candidates) {
    const seen = profile.puzzles().seen;
    const fresh = candidates.filter(p => !seen[p.id] && !recent.includes(p.id));
    const pool = fresh.length ? fresh : candidates.filter(p => !recent.slice(-20).includes(p.id));
    return random(pool.length ? pool : candidates);
  }
  function near(rating) {
    const seen = profile.puzzles().seen;
    for (const window of [80, 160, 320, 640, 4000]) {
      const pool = data.list.filter(p => Math.abs(p.rating - rating) <= window && !seen[p.id] && !recent.includes(p.id));
      if (pool.length >= 5) return random(pool);
    }
    return random(data.list);
  }
  function filtered() {
    const [low, high] = LEVELS[filters.level] || LEVELS.all;
    return data.list.filter(p => p.rating >= low && p.rating <= high &&
      (!filters.theme || p.themes.includes(filters.theme)) && (!filters.phase || p.themes.includes(filters.phase)));
  }

  // ── Running a puzzle ───────────────────────────────────────────────────────
  function run(puzzle, source, options = {}) {
    const legacy = source === 'legacy';
    // Lichess positions start before the opponent's move; the user answers it.
    const side = puzzle.fen.split(' ')[1];
    const userColor = legacy ? side : side === 'w' ? 'b' : 'w';
    const state = {
      recorded: Boolean(options.recorded), helped: Boolean(options.helped), retry: Boolean(options.retry),
      feedback: null, delta: null, timed: options.timed || null,
    };
    if (!legacy) { recent.push(puzzle.id); if (recent.length > 200) recent.shift(); }

    const mode = { kind: 'puzzle', exercise: true, puzzle, source };
    const outcome = result => {
      if (state.recorded) return;
      state.recorded = true;
      if (!legacy) state.delta = profile.recordPuzzle(puzzle, result, { source });
      else if (result !== 'solved') profile.logActivity('puzzle', { id: legacyId(puzzle), outcome: result, source });
    };

    const nextTimed = delay => {
      const t = state.timed;
      t.pending = setTimeout(() => {
        if (app.mode !== mode || t.over) return;
        run(near(550 + t.score * 75), 'timed', { timed: t });
      }, delay);
    };

    mode.session = new LineSession({
      game, userColor, startFen: puzzle.fen, line: puzzle.moves, alt: puzzle.alt,
      onEvent: event => {
        if (app.mode !== mode) return;
        const t = state.timed;
        if (event === 'wrong') {
          outcome(state.helped ? 'assisted' : 'failed');
          state.feedback = ['wrong', '✗ Not the solution. Try again.'];
          if (t) {
            t.strikes++;
            mode.session.cancel();
            state.feedback = ['wrong', `✗ Strike ${t.strikes} of 3`];
            if (t.strikes >= 3) endTimed(t, 'Three strikes.'); else nextTimed(800);
          }
        } else if (event === 'correct') state.feedback = ['correct', '✓ Correct. Keep going.'];
        else if (event === 'reply') state.feedback = ['info', 'Your turn.'];
        else if (event === 'done') {
          outcome(state.helped ? 'assisted' : 'solved');
          if (legacy) { profile.recordLegacySolved(puzzle.id); profile.logActivity('puzzle', { id: legacyId(puzzle), outcome: state.helped ? 'assisted' : 'solved', source }); }
          state.feedback = ['correct', '🎉 Puzzle solved!'];
          if (t) { t.score++; nextTimed(600); }
        } else if (event === 'revealed') state.feedback = ['info', 'Solution shown.'];
        app.render();
        refresh();
        if (event === 'done' || event === 'revealed') app.updateEngine();
      },
    });

    const next = () => {
      if (legacy) {
        const list = LEGACY;
        run(list[(list.findIndex(p => p.id === puzzle.id) + 1) % list.length], 'legacy');
      } else if (source === 'practice') {
        const pool = filtered();
        run(choose(pool.length ? pool : data.list), 'practice');
      } else run(near(profile.puzzles().rating), 'adaptive');
    };

    mode.card = () => {
      const t = state.timed;
      const live = !mode.session.finished;
      const body = [];
      let kind, title;
      if (legacy) {
        kind = `Original set · ${puzzle.type} · ${stars(puzzle.diff)}`;
        title = puzzle.title;
        body.push(el('p', { text: puzzle.desc }));
      } else {
        kind = t ? `Timed · ${t.minutes} minutes` : source === 'adaptive' ? `Adaptive · your rating ${profile.puzzles().rating}` : 'Practice';
        title = `${userColor === 'w' ? 'White' : 'Black'}: find the best move${puzzle.moves.length > 2 ? 's' : ''}`;
        // Rating and themes would give the idea away, so they wait for the end.
        if (!live && !t) {
          body.push(el('p', { text: `Puzzle ${puzzle.id} · rated ${puzzle.rating}${state.delta ? ` · your rating ${state.delta > 0 ? '+' : ''}${state.delta}` : ''}` }),
            el('p', { text: puzzle.themes.map(themeName).join(' · ') }));
        }
      }
      if (t) {
        body.push(el('div', { class: 'scoreline' }, el('b', { id: 'clock', text: clockText(t) }),
          el('span', { text: `Score ${t.score}` }), el('span', { text: `Strikes ${t.strikes}/3` })));
        if (t.over) body.push(el('div', { class: 'feedback info', text: `${t.over} You solved ${t.score}.${t.best ? ' New best!' : ''}` }));
      }
      if (state.feedback && !t?.over) body.push(el('div', { class: `feedback ${state.feedback[0]}`, role: 'status', text: state.feedback[1] }));

      const list = [];
      if (t) {
        if (t.over) list.push(button('Play again', () => startTimed(t.minutes), 'primary'));
        list.push(button(t.over ? 'Close' : 'Stop', () => { if (!t.over) endTimed(t, 'Stopped.'); else app.exitMode(); }));
      } else {
        if (live && !game.atTip) list.push(button('Return to current move', () => app.goTo(game.moves.length), 'primary'));
        else if (live) {
          list.push(button('Hint', () => {
            const move = mode.session.expected();
            if (!move || !mode.session.awaitingUser) return;
            state.helped = true;
            outcome('assisted');
            board.select(move.slice(0, 2));
            state.feedback = ['info', 'Hint: move the highlighted piece.'];
            app.renderCard();
          }), button('Solution', () => { state.helped = true; outcome('assisted'); mode.session.reveal(); }));
        } else {
          list.push(button('↺ Try again', () => run(puzzle, source, { recorded: true, retry: true })));
        }
        list.push(button('Next →', next, live ? '' : 'primary'), button('Exit puzzles', () => app.exitMode({ reset: true })));
      }
      return { kind, title, body, actions: list };
    };

    mode.snapshot = () => (state.timed ? null : {
      kind: 'puzzle', source, id: puzzle.id, count: game.moves.length, recorded: state.recorded, helped: state.helped,
    });
    mode.cancel = () => {
      const t = state.timed;
      if (!t) return;
      clearTimeout(t.pending);
      // Leaving a challenge ends it; moving on to its next puzzle does not.
      queueMicrotask(() => { if (app.mode?.source !== 'timed') clearInterval(t.interval); });
    };

    app.setMode(mode, { side: userColor });
    refresh();
    if (options.count !== undefined) mode.session.resume(options.count);
    else mode.session.start();
    app.showBoard();
  }

  // ── Timed challenge ────────────────────────────────────────────────────────
  const clockText = t => {
    const left = Math.max(0, Math.ceil((t.ends - Date.now()) / 1000));
    return `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  };
  function endTimed(t, reason) {
    if (t.over) return;
    t.over = reason;
    clearInterval(t.interval);
    clearTimeout(t.pending);
    app.mode?.session?.cancel();
    t.best = profile.recordTimed(t.minutes, t.score) && t.score > 0;
    app.render();
    refresh();
  }
  async function startTimed(minutes) {
    await ensure();
    app.leaveMode();
    const t = { minutes, ends: Date.now() + minutes * 60000, score: 0, strikes: 0, over: '' };
    run(near(550), 'timed', { timed: t });
    t.interval = setInterval(() => {
      if (app.mode?.source !== 'timed') return clearInterval(t.interval);
      if (Date.now() >= t.ends) endTimed(t, 'Time!');
      else if ($('clock')) $('clock').textContent = clockText(t);
    }, 250);
  }

  // ── Panel ──────────────────────────────────────────────────────────────────
  let countNode = null;
  function refresh() { if (!panel.hidden) draw(); }
  function updateCount() { if (countNode && data) countNode.textContent = `${filtered().length.toLocaleString()} puzzles match`; }
  const setFilter = (key, value) => { filters[key] = value; save('harb.puzzleFilters', filters); updateCount(); };

  let drawn = 0;
  async function draw() {
    const ticket = ++drawn;
    if (!data) panel.replaceChildren(head('Puzzles'), pad(el('p', { class: 'note', text: 'Loading puzzles…' })));
    try { await ensure(); }
    catch { panel.replaceChildren(head('Puzzles'), pad(el('p', { class: 'note', text: 'The puzzle file could not be loaded. Reload the page.' }))); return; }
    if (ticket !== drawn) return;
    const p = profile.puzzles();
    const counts = new Map();
    for (const z of data.list) for (const t of z.themes) if (!SKIP_THEMES.has(t)) counts.set(t, (counts.get(t) || 0) + 1);
    const themes = [...counts].sort((a, b) => themeName(a[0]).localeCompare(themeName(b[0])));
    countNode = el('p', { class: 'note' });
    const active = app.mode?.kind === 'puzzle' ? app.mode : null;
    const open = panel.querySelector('details')?.open || active?.source === 'legacy';

    panel.replaceChildren(
      head('Train', `Rating ${p.rating}${p.rated < 20 ? ' (provisional)' : ''}`),
      pad(
        el('p', { class: 'note', text: `Solved ${p.totals.solved} · Failed ${p.totals.failed} · With help ${p.totals.assisted}` }),
        actions(button('Adaptive puzzle', () => run(near(profile.puzzles().rating), 'adaptive'), 'primary'),
          button('Random puzzle', () => run(choose(data.list), 'practice'))),
      ),
      head('Practice', 'Unlimited'),
      pad(
        seg([['all', 'All'], ['beginner', '<1200'], ['intermediate', '1200+'], ['advanced', '1800+']], filters.level, v => setFilter('level', v), 'Rating'),
        el('div', { class: 'quiz-row' },
          select([['', 'Any theme'], ...themes.map(([k, n]) => [k, `${themeName(k)} (${n})`])], filters.theme, v => setFilter('theme', v), 'Tactical theme'),
          select([['', 'Any phase'], ...PHASES.map(k => [k, themeName(k)])], filters.phase, v => setFilter('phase', v), 'Game phase')),
        countNode,
        actions(button('Practice these', () => {
          const pool = filtered();
          if (!pool.length) return app.toast('No puzzles match those filters', 'error');
          run(choose(pool), 'practice');
        }, 'primary')),
      ),
      head('Timed challenge', 'Three strikes'),
      pad(actions(...[3, 5].map(m => button(`${m} min · best ${p.timed[m] || 0}`, () => startTimed(m))))),
      el('div', { class: 'list' }, group('Original collection', `${p.legacySolved.length} / ${LEGACY.length} solved`, () =>
        LEGACY.map(z => item({
          mark: p.legacySolved.includes(z.id) ? '✓' : String(z.id), done: p.legacySolved.includes(z.id),
          title: z.title, sub: `${z.theme} · ${z.type}`, right: stars(z.diff),
          active: active?.source === 'legacy' && active.puzzle.id === z.id,
          onclick: () => run(z, 'legacy'),
        })), { open })),
    );
    updateCount();
  }

  app.onPanel('puzzles', draw);
  app.onRestore('puzzle', async saved => {
    const puzzle = saved.source === 'legacy' ? LEGACY.find(p => p.id === saved.id) : (await ensure()).byId.get(saved.id);
    if (puzzle) run(puzzle, saved.source, { count: saved.count, recorded: saved.recorded, helped: saved.helped });
  });

  return {
    start: async (id) => { const p = (await ensure()).byId.get(id); if (p) run(p, 'practice'); },
    practiceTheme: async theme => {
      await ensure();
      setFilter('theme', theme);
      setFilter('level', 'all');
      setFilter('phase', '');
      const rating = profile.puzzles().rating;
      const pool = filtered().filter(p => Math.abs(p.rating - rating) < 250);
      run(choose(pool.length ? pool : filtered()), 'practice');
    },
  };
}
