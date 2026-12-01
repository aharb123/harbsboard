// Personal repertoires: saved lines per color, drills that revisit missed moves.
import { LineSession } from '../core/line-session.js';
import { parseUci, toUci, START_FEN } from '../core/game.js';
import { positionKey } from '../data.js';
import * as profile from '../profile/profile.js';
import { $, el, head, pad, actions, button, seg, item, group } from '../ui/dom.js';

export function initRepertoire(app) {
  const { game, board } = app;
  const panel = $('panel-repertoire');
  let newColor = 'w';
  let openId = null;

  /** Every position in a repertoire where its owner has to choose, with the moves saved there. */
  function decisions(rep) {
    const lines = rep.lines.map(line => {
      const probe = new game.chess.constructor();
      const points = [];
      for (const [i, uci] of line.moves.entries()) {
        const fen = probe.fen();
        if (probe.turn() === rep.color) points.push({ index: i, uci, key: `${positionKey(fen)}|${uci}`, position: positionKey(fen) });
        try { probe.move(parseUci(uci)); } catch { break; }
      }
      return { line, points };
    });
    const answers = new Map();
    for (const { points } of lines) for (const p of points) (answers.get(p.position) || answers.set(p.position, new Set()).get(p.position)).add(p.uci);
    return { lines, answers };
  }

  function progress(rep) {
    const stats = profile.mastery(rep.id);
    const keys = new Set(decisions(rep).lines.flatMap(l => l.points.map(p => p.key)));
    const known = [...keys].filter(k => stats[k]?.streak >= 2).length;
    const missed = [...keys].filter(k => stats[k]?.wrong && stats[k].streak < 2).length;
    return { total: keys.size, known, missed, percent: keys.size ? Math.round(known / keys.size * 100) : 0 };
  }

  /** Missed moves come first, then unseen ones, then the least practiced. */
  function nextLine(rep, avoid) {
    const stats = profile.mastery(rep.id);
    const scored = decisions(rep).lines.filter(l => l.points.length).map(({ line, points }) => ({
      line,
      score: points.reduce((sum, p) => {
        const s = stats[p.key];
        return sum + (!s ? 4 : s.wrong && s.streak < 2 ? 12 + Math.min(s.wrong, 5) : 1 / (1 + s.streak));
      }, 0) / Math.sqrt(points.length) + Math.random() * 0.4,
    })).sort((a, b) => b.score - a.score);
    return (scored.find(s => s.line.id !== avoid) || scored[0])?.line;
  }

  function drill(repId, lineId, saved) {
    const rep = profile.repertoires().find(r => r.id === repId);
    const line = rep && (rep.lines.find(l => l.id === lineId) || nextLine(rep));
    if (!line) return app.toast('Add a line first', 'error');
    const { lines, answers } = decisions(rep);
    const points = new Map(lines.find(l => l.line.id === line.id).points.map(p => [p.index, p]));
    const graded = new Set(saved?.graded || []);
    const state = { mistakes: saved?.mistakes || 0, feedback: null };
    const grade = (index, correct) => {
      const point = points.get(index);
      if (!point || graded.has(index)) return;
      graded.add(index);
      profile.recordDecision(rep.id, point.key, correct);
    };
    const mode = { kind: 'drill', exercise: true };
    mode.session = new LineSession({
      game, userColor: rep.color, startFen: START_FEN, line: line.moves,
      known: move => answers.get(positionKey(move.before))?.has(toUci(move)),
      onEvent: (event, info) => {
        if (app.mode !== mode) return;
        if (event === 'wrong') { grade(info.index, false); state.mistakes++; state.feedback = ['wrong', '✗ That is not your saved move. Try again.']; }
        else if (event === 'known') state.feedback = ['info', 'That move is in your repertoire too, in another line. This one goes differently.'];
        else if (event === 'correct') { grade(info.index, true); state.feedback = ['correct', '✓ Correct.']; }
        else if (event === 'reply') state.feedback = ['info', 'Your turn.'];
        else if (event === 'done') {
          if (info.index !== undefined) grade(info.index, true);
          state.feedback = ['correct', state.mistakes ? 'Line complete. The missed moves will come back sooner.' : '🎉 Clean run!'];
          profile.logActivity('drill', { name: `${rep.name} · ${line.name}`, mistakes: state.mistakes });
        } else if (event === 'revealed') state.feedback = ['info', 'Line shown.'];
        app.render();
        draw();
        if (event === 'done' || event === 'revealed') app.updateEngine();
      },
    });
    mode.card = () => {
      const live = !mode.session.finished;
      const p = progress(rep);
      const body = [el('p', { text: `${line.name} · you play ${rep.color === 'w' ? 'White' : 'Black'} · mastery ${p.percent}%` })];
      if (state.feedback) body.push(el('div', { class: `feedback ${state.feedback[0]}`, role: 'status', text: state.feedback[1] }));
      const list = [];
      if (live && !game.atTip) list.push(button('Return to current move', () => app.goTo(game.moves.length), 'primary'));
      else if (live) {
        list.push(button('Hint', () => {
          if (!mode.session.awaitingUser) return;
          grade(game.moves.length, false);
          state.mistakes++;
          board.select(mode.session.expected().slice(0, 2));
          state.feedback = ['info', 'Hint: move the highlighted piece.'];
          app.renderCard();
        }), button('Solution', () => { grade(game.moves.length, false); state.mistakes++; mode.session.reveal(); }));
      } else list.push(button('↺ Again', () => drill(rep.id, line.id)));
      list.push(button('Next line →', () => drill(rep.id, nextLine(rep, line.id).id), live ? '' : 'primary'), button('Close', () => app.exitMode()));
      return { kind: 'Repertoire drill', title: rep.name, body, actions: list };
    };
    mode.snapshot = () => ({ kind: 'drill', repId: rep.id, lineId: line.id, count: game.moves.length, mistakes: state.mistakes, graded: [...graded] });
    app.setMode(mode, { side: rep.color });
    if (saved) mode.session.resume(saved.count); else mode.session.start();
    app.showBoard();
    draw();
  }

  /** Free play whose moves can be saved as a line. */
  function builder(repId, { keep = false } = {}) {
    const rep = profile.repertoires().find(r => r.id === repId);
    if (!rep) return;
    const keepMoves = keep && game.startFen === START_FEN;
    const mode = {
      kind: 'builder',
      movable: () => game.turn,
      snapshot: () => ({ kind: 'builder', repId }),
      card: () => ({
        kind: 'Building repertoire', title: rep.name,
        body: [el('p', { text: 'Play moves for both sides. Step back and play something else to add another variation, saving each one.' })],
        actions: [button('Save line', () => saveLine(repId, game.moves.slice(0, game.ply).map(toUci)), 'primary'),
          button('Start position', () => game.reset()), button('Done', () => app.exitMode())],
      }),
    };
    if (game.startFen !== START_FEN || !keepMoves) {
      app.setMode(mode, { side: rep.color });
      game.reset();
    } else app.setMode(mode, { side: rep.color });
    app.showBoard();
  }

  function saveLine(repId, moves, name = '') {
    const error = profile.addLine(repId, moves, name);
    if (error) app.toast(error, 'error'); else app.toast('Line saved');
    draw();
  }

  /** Let the user pick where to put a line offered from elsewhere. */
  function offer(moves, name) {
    openId = null;
    app.openTab('repertoire', { scroll: true });
    draw({ pending: { moves, name } });
  }

  function draw({ pending } = {}) {
    if (panel.hidden) return;
    const all = profile.repertoires();
    const nameBox = el('input', { type: 'text', placeholder: 'Repertoire name', maxLength: 60, 'aria-label': 'Repertoire name' });
    const parts = [head('My repertoire', `${all.length} saved`)];
    if (pending) {
      parts.push(pad(el('p', { text: `Add “${pending.name}” to:` }),
        actions(...all.map(r => button(`${r.color === 'w' ? '⬜' : '⬛'} ${r.name}`, () => { saveLine(r.id, pending.moves, pending.name); })),
          ...['w', 'b'].map(c => button(`+ New ${c === 'w' ? 'White' : 'Black'}`, () => {
            const rep = profile.createRepertoire('', c);
            saveLine(rep.id, pending.moves, pending.name);
          })), button('Cancel', () => draw()))));
    }
    parts.push(pad(nameBox,
      seg([['w', 'White'], ['b', 'Black']], newColor, v => { newColor = v; }, 'Repertoire color'),
      actions(button('Create repertoire', () => { openId = profile.createRepertoire(nameBox.value, newColor).id; draw(); }, 'primary'))));

    for (const color of ['w', 'b']) {
      const mine = all.filter(r => r.color === color);
      parts.push(head(color === 'w' ? 'As White' : 'As Black'));
      if (!mine.length) { parts.push(pad(el('p', { class: 'note', text: 'Nothing saved yet.' }))); continue; }
      parts.push(el('div', { class: 'list' }, ...mine.map(rep => {
        const p = progress(rep);
        const box = group(rep.name, `${rep.lines.length} lines · ${p.percent}% mastered${p.missed ? ` · ${p.missed} to review` : ''}`, () => [
          actions(button('Drill', () => drill(rep.id), 'primary'), button('Build on board', () => builder(rep.id)),
            button('Save current moves', () => {
              if (game.startFen !== START_FEN) return app.toast('Lines must start from the normal opening position', 'error');
              if (app.mode?.exercise) return app.toast('Close the exercise first', 'error');
              saveLine(rep.id, game.moves.slice(0, game.ply).map(toUci));
            }),
            button('Rename', () => { const name = prompt('Repertoire name', rep.name); if (name) { profile.renameRepertoire(rep.id, name); draw(); } }),
            button('Delete', () => { if (confirm(`Delete “${rep.name}” and its progress?`)) { profile.deleteRepertoire(rep.id); draw(); } })),
          ...rep.lines.map(line => item({
            title: line.name, sub: preview(line.moves),
            onclick: () => open(rep, line),
            onremove: () => { if (confirm(`Delete line “${line.name}”?`)) { profile.deleteLine(rep.id, line.id); draw(); } },
          })),
        ], { open: rep.id === openId });
        box.addEventListener('toggle', () => { if (box.open) openId = rep.id; else if (openId === rep.id) openId = null; });
        return box;
      })));
    }
    panel.replaceChildren(...parts);
  }

  function preview(moves) {
    const probe = new game.chess.constructor();
    try { return moves.map((m, i) => (i % 2 ? '' : `${i / 2 + 1}. `) + probe.move(parseUci(m)).san).join(' '); }
    catch { return ''; }
  }

  /** Show a saved line on the board for review; it can be extended from there. */
  function open(rep, line) {
    builder(rep.id);
    const probe = new game.chess.constructor();
    const moves = line.moves.map(m => probe.move(parseUci(m)));
    game.loadLine(moves, { ply: 0 });
    app.showBoard();
  }

  app.onPanel('repertoire', () => draw());
  app.onRestore('drill', saved => drill(saved.repId, saved.lineId, saved));
  app.onRestore('builder', saved => builder(saved.repId, { keep: true }));
  return { offer, drill };
}
