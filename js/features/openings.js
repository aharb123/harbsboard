// Opening lessons (Harb's annotated lines), the encyclopedia, study and quizzes.
import { OPENINGS } from '../../data/openings.js';
import { LineSession } from '../core/line-session.js';
import { parseLine, toUci, START_FEN } from '../core/game.js';
import { openingBook, positionKey } from '../data.js';
import * as profile from '../profile/profile.js';
import { $, el, head, pad, actions, button, seg, select, item, group } from '../ui/dom.js';

export const LESSONS = ['white', 'black'].flatMap(color => OPENINGS[color].flatMap(opening =>
  opening.variations.map(v => ({
    type: 'lesson', id: `${color}:${opening.name}:${v.name}`, color, opening: opening.name,
    title: `${opening.name} — ${v.name}`, short: v.name, text: v.moves, notes: v.notes || [],
  }))));
const lessonById = new Map(LESSONS.map(l => [l.id, l]));
for (const lesson of LESSONS) {
  const parsed = parseLine(lesson.text).moves;
  lesson.moves = parsed.map(toUci);
  lesson.keys = parsed.map(m => positionKey(m.after));
}
/** Explanations keyed by the position they lead to, so transpositions find them too. */
const NOTES = new Map();
for (const lesson of LESSONS) lesson.notes.forEach((note, i) => { if (!NOTES.has(lesson.keys[i])) NOTES.set(lesson.keys[i], note); });

const entryLine = entry => ({
  type: 'eco', id: `eco:${entry.eco}|${entry.name}`, title: `${entry.eco} · ${entry.name}`, short: entry.name,
  color: 'white', moves: entry.moves, notes: [],
});

export function initOpenings(app, repertoire) {
  const { game, board } = app;
  const panel = $('panel-openings');
  let view = 'lessons';
  let color = 'white';
  let query = '';
  let book = null;

  // ── Study ──────────────────────────────────────────────────────────────────
  function study(line, { ply = 0, resume = false } = {}) {
    const mode = {
      kind: 'study', line,
      snapshot: () => ({ kind: 'study', id: line.id }),
      card() {
        const body = [];
        const list = [];
        const played = game.uciHistory();
        const onLine = game.startFen === START_FEN && played.every((m, i) => m === line.moves[i]);
        const last = game.lastMove();
        const key = last && positionKey(last.after);
        if (!onLine) {
          const known = key && book?.byKey.get(key);
          body.push(el('p', { text: known ? `A different book line: ${known.eco} · ${known.name}.` : 'You have stepped away from this line.' }));
          list.push(button('Back to the line', () => study(line), 'primary'));
        }
        const note = onLine ? line.notes[game.ply - 1] || (key && NOTES.get(key)) : key && NOTES.get(key);
        if (note) {
          body.push(el('div', { class: 'ctx-move', text: note.label }), el('p', { text: note.note }));
          if (!line.notes.length || !onLine) body.push(el('p', { class: 'note', text: "Note from Harb's lessons." }));
        } else if (onLine && !game.ply) {
          body.push(el('p', { text: 'Step forward with ▶ to follow the line.' }));
        } else if (onLine) {
          body.push(el('p', { text: `Move ${game.ply} of ${line.moves.length}. No written explanation for this move.` }));
        }
        list.push(button('Practice as White', () => quiz(line, 'w')), button('Practice as Black', () => quiz(line, 'b')),
          button('Add to repertoire', () => repertoire().offer(line.moves, line.short)), button('Close', () => app.exitMode()));
        return { kind: 'Opening study', title: line.title, body, actions: list };
      },
    };
    app.setMode(mode, { side: line.color === 'black' ? 'b' : 'w' });
    if (!resume) game.loadLine(parseLine(line.moves.length ? sanText(line.moves) : '').moves, { ply });
    app.showBoard();
    draw();
  }

  /** UCI list to the move text parseLine understands. */
  function sanText(uci) {
    const probe = new game.chess.constructor();
    return uci.map(m => probe.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] }).san).join(' ');
  }

  // ── Quiz ───────────────────────────────────────────────────────────────────
  function quiz(line, userColor, saved) {
    const own = line.moves.filter((_, i) => (i % 2 === 0) === (userColor === 'w')).length;
    if (!own) return app.toast(`This line has no ${userColor === 'w' ? 'White' : 'Black'} move to practice`, 'error');
    const state = { mistakes: saved?.mistakes || 0, assisted: saved?.assisted || false, recorded: false, feedback: null };
    const mode = { kind: 'quiz', exercise: true, line };
    const record = () => {
      if (state.recorded) return;
      state.recorded = true;
      profile.recordOpening(line.id, line.title, { mistakes: state.mistakes, assisted: state.assisted, color: userColor });
    };
    mode.session = new LineSession({
      game, userColor, startFen: START_FEN, line: line.moves,
      known: move => {
        const key = positionKey(move.after);
        return book?.byKey.get(key) || NOTES.has(key) || null;
      },
      onEvent: (event, info) => {
        if (app.mode !== mode) return;
        if (event === 'wrong') { state.mistakes++; state.feedback = ['wrong', '✗ Not the move in this line. Try again.']; }
        else if (event === 'known') {
          state.feedback = ['info', `That is also a book move${info.found.name ? ` (${info.found.name})` : ''}, but this exercise follows another line.`];
        } else if (event === 'correct') state.feedback = ['correct', '✓ Correct. Keep going.'];
        else if (event === 'reply') state.feedback = ['info', 'Your turn.'];
        else if (event === 'done') { record(); state.feedback = ['correct', state.mistakes || state.assisted ? 'Line complete.' : `🎉 Perfect! ${line.short} played without a mistake.`]; }
        else if (event === 'revealed') { state.assisted = true; record(); state.feedback = ['info', 'Solution shown. Analyze freely.']; }
        app.render();
        if (event === 'done' || event === 'revealed') app.updateEngine();
      },
    });
    mode.card = () => {
      const live = !mode.session.finished;
      const body = [el('p', { text: `You play ${userColor === 'w' ? 'White' : 'Black'}. Play the line from memory.` })];
      if (state.feedback) body.push(el('div', { class: `feedback ${state.feedback[0]}`, role: 'status', text: state.feedback[1] }));
      const list = [];
      if (live && !game.atTip) list.push(button('Return to current move', () => app.goTo(game.moves.length), 'primary'));
      else if (live) {
        list.push(button('Hint', () => {
          const next = mode.session.expected();
          if (!next || !mode.session.awaitingUser) return;
          state.assisted = true;
          board.select(next.slice(0, 2));
          state.feedback = ['info', 'Hint: move the highlighted piece.'];
          app.renderCard();
        }), button('Solution', () => { state.assisted = true; mode.session.reveal(); }));
      } else {
        list.push(button('↺ Try again', () => quiz(line, userColor)), button('Study line', () => study(line)),
          button('Next →', () => randomQuiz(), 'primary'));
      }
      list.push(button('Exit quiz', () => app.exitMode()));
      return { kind: 'Opening quiz', title: line.title, body, actions: list };
    };
    mode.snapshot = () => ({ kind: 'quiz', id: line.id, color: userColor, count: game.moves.length, mistakes: state.mistakes, assisted: state.assisted });
    app.setMode(mode, { side: userColor });
    if (saved) mode.session.resume(saved.count); else mode.session.start();
    app.showBoard();
    draw();
  }
  const randomQuiz = () => {
    const line = LESSONS[Math.floor(Math.random() * LESSONS.length)];
    quiz(line, line.color === 'white' ? 'w' : 'b');
  };

  // ── Panel ──────────────────────────────────────────────────────────────────
  const preview = line => line.text.split(' ').slice(0, 6).join(' ') + '…';
  const movePreview = entry => { try { return sanText(entry.moves); } catch { return ''; } };

  function lessonsView() {
    const stats = profile.openingStats();
    const done = id => Object.entries(stats).some(([k, s]) => k.startsWith(id + '|') && s.clean);
    const choice = select([['random', '🎲 Random']], 'random', () => {}, 'Quiz on a specific opening');
    let last = '';
    let box = choice;
    LESSONS.forEach(line => {
      const key = `${line.color === 'white' ? '⬜' : '⬛'} ${line.opening}`;
      if (key !== last) { box = el('optgroup', { label: key }); choice.append(box); last = key; }
      box.append(el('option', { value: line.id, text: line.short }));
    });
    const activeId = app.mode?.line?.id;
    const groups = OPENINGS[color].map(opening => {
      const lines = LESSONS.filter(l => l.color === color && l.opening === opening.name);
      return group(opening.name, `${lines.length} variations`, () => lines.map(line => item({
        title: line.short, sub: preview(line), mark: done(line.id) ? '✓' : '', done: done(line.id),
        active: line.id === activeId, onclick: () => study(line),
      })), { open: lines.some(l => l.id === activeId) });
    });
    return [
      pad(el('p', { class: 'note', text: 'Quiz on a specific opening' }), el('div', { class: 'quiz-row' }, choice,
        button('Start quiz', () => {
          const line = lessonById.get(choice.value);
          if (line) quiz(line, line.color === 'white' ? 'w' : 'b'); else randomQuiz();
        }, 'primary')),
      seg([['white', 'White'], ['black', 'Black']], color, v => { color = v; draw(); }, 'Lesson color')),
      el('div', { class: 'list' }, ...groups),
    ];
  }

  function encyclopediaView() {
    if (!book) return [pad(el('p', { class: 'note', text: 'Loading the opening database…' }))];
    const results = el('div', { class: 'list' });
    const entryItem = entry => item({ mark: entry.eco, title: entry.name, sub: movePreview(entry), onclick: () => study(entryLine(entry)) });
    const show = () => {
      const words = query.toLowerCase().split(/\s+/).filter(Boolean);
      if (words.length) {
        const found = book.entries.filter(e => { const text = `${e.eco} ${e.name}`.toLowerCase(); return words.every(w => text.includes(w)); });
        results.replaceChildren(el('p', { class: 'note', text: `${found.length} matches${found.length > 60 ? ', showing 60. Add words to narrow.' : ''}` }),
          ...found.slice(0, 60).map(entryItem));
        return;
      }
      const volumes = { A: 'Flank openings', B: 'Semi-open games', C: 'Open games and French', D: 'Closed and semi-closed', E: 'Indian defences' };
      results.replaceChildren(...Object.entries(volumes).map(([letter, label]) => {
        const entries = book.entries.filter(e => e.eco[0] === letter);
        return group(`${letter} · ${label}`, `${entries.length} lines`, () => {
          const families = new Map();
          for (const e of entries) (families.get(e.family) || families.set(e.family, []).get(e.family)).push(e);
          return [...families].sort((a, b) => a[0].localeCompare(b[0])).map(([family, list]) =>
            group(family, `${list.length} ${list.length === 1 ? 'line' : 'lines'}`, () => list.map(entryItem)));
        });
      }));
    };
    const search = el('input', { type: 'search', id: 'openingSearch', placeholder: 'Search name or ECO code…', value: query, 'aria-label': 'Search openings' });
    search.addEventListener('input', () => { query = search.value; show(); });
    show();
    return [pad(search), results,
      pad(el('p', { class: 'note', text: `${book.entries.length.toLocaleString()} named lines from lichess-org/chess-openings (CC0).` }))];
  }

  async function draw() {
    if (panel.hidden) return;
    panel.replaceChildren(head('Openings', 'Study & practice'),
      pad(seg([['lessons', 'Lessons & quizzes'], ['book', 'Encyclopedia']], view, v => { view = v; draw(); }, 'Opening source')),
      ...(view === 'lessons' ? lessonsView() : encyclopediaView()));
  }

  const lineById = async id => {
    if (!id.startsWith('eco:')) return lessonById.get(id);
    const entry = (await openingBook()).byName.get(id.slice(4));
    return entry && entryLine(entry);
  };
  openingBook().then(b => { book = b; draw(); }).catch(() => {});
  app.onPanel('openings', draw);
  app.onRestore('study', async saved => { const line = await lineById(saved.id); if (line) study(line, { resume: true }); });
  app.onRestore('quiz', async saved => {
    book = await openingBook().catch(() => null);
    const line = await lineById(saved.id);
    if (line) quiz(line, saved.color, saved);
  });

  return { study, quiz, lineById, actions };
}
