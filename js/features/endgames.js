// Endgame academy: play an exercise against exact defence (three pieces) or Stockfish.
import { ENDGAMES } from '../../data/endgames.js';
import { Game, parseUci, toUci } from '../core/game.js';
import { probe, bestMove } from '../core/tablebase.js';
import * as profile from '../profile/profile.js';
import { $, el, head, pad, button, item, group } from '../ui/dom.js';

const ALL = ENDGAMES.flatMap(c => c.items.map(x => ({ ...x, cat: c.cat })));
const VERDICT = {
  win: ['Winning for you', 'win'], mate: ['Winning for you', 'win'],
  draw: ['Drawn with best play', 'draw'], survive: ['Losing for you', 'loss'],
};
const GOAL = x => ({
  win: x.promote ? 'Win: promote safely or give checkmate.' : 'Win the game.',
  draw: `Hold the draw for ${x.hold} moves.`,
  survive: `Survive ${x.hold} moves.`,
  mate: `Checkmate in ${x.limit} move${x.limit > 1 ? 's' : ''}.`,
})[x.goal];

export function initEndgames(app) {
  const { game, board, engine } = app;
  const panel = $('panel-endgames');

  function start(x, saved) {
    const state = { done: saved?.done || '', ok: saved?.ok || false, helped: saved?.helped || false, live: null, show: false, recorded: Boolean(saved?.done) };
    const mode = { kind: 'endgame', exercise: true, id: x.id };
    const mine = () => game.moves.slice(0, game.ply).filter(m => m.color === x.side).length;

    function finish(ok, message) {
      if (state.done) return;
      state.done = message;
      state.ok = ok;
      if (!state.recorded) { state.recorded = true; profile.recordEndgame(x.id, x.title, ok && !state.helped); }
      app.render();
      app.updateEngine(); // drops any reply still being prepared
      draw();
    }

    /** Judge the position after a move. Exact where possible, otherwise by Stockfish. */
    async function judge() {
      const ply = game.ply;
      const stale = () => app.mode !== mode || game.ply !== ply;
      const status = game.status();
      const last = game.lastMove();
      if (!last || state.done) return;
      if (status.kind === 'mate') {
        const won = last.color === x.side;
        return finish(won && x.goal !== 'draw' ? true : won, won ? '🎉 Checkmate!' : 'You were checkmated.');
      }
      if (status.kind === 'draw') return finish(x.goal === 'draw', x.goal === 'draw' ? `Draw held: ${status.text.toLowerCase()}.` : `${status.text}. The win is gone.`);
      if (x.goal === 'mate') {
        if (last.color === x.side && mine() >= x.limit) return finish(false, `No mate within ${x.limit}. Try again.`);
        return;
      }
      const exact = await probe(game.chess);
      if (stale()) return;
      if (exact) {
        state.live = exact.result === 'draw' ? 'draw' : exact.result === x.side ? 'win' : 'loss';
        if (x.goal === 'win') {
          if (state.live !== 'win') return finish(false, 'That move lets the win slip. Take it back and look again.');
          if (x.promote && last.color === x.side && last.promotion) return finish(true, '🎉 Promoted with a winning position.');
        } else if (x.goal === 'draw' && state.live === 'loss') return finish(false, 'That move loses. Take it back and look again.');
        if (x.goal !== 'win' && mine() >= x.hold) return finish(true, x.goal === 'draw' ? '🎉 Draw held.' : '🎉 You lasted the distance.');
        app.renderCard();
        return;
      }
      // Engine-judged endings: look only when it is your turn again (the engine is free then).
      if (game.turn !== x.side) return;
      await new Promise(r => setTimeout(r));
      const result = await engine.search({ fen: game.startFen, moves: game.uciHistory(), depth: 16, movetime: 1500 });
      if (!result?.info || stale()) return;
      const value = result.info.type === 'mate' ? Math.sign(result.info.value) * 10000 : result.info.value;
      state.live = value > 250 ? 'win' : value < -250 ? 'loss' : 'draw';
      if (x.goal === 'draw') {
        if (value <= -350) return finish(false, 'Stockfish now sees this as lost. Take it back and try again.');
        if (mine() >= x.hold) return finish(true, '🎉 Draw held.');
      } else {
        if (value < 120) return finish(false, 'Stockfish no longer sees a win. Take it back and try again.');
        const material = game.captured().lead * (x.side === 'w' ? 1 : -1);
        if (value >= 700 && material >= 5) return finish(true, '🎉 Decisive advantage reached.');
      }
      app.renderCard();
    }

    mode.movable = () => (state.done ? (game.status().over ? null : game.turn) : game.atTip ? x.side : null);
    mode.opponentTurn = () => !state.done && game.atTip && game.turn !== x.side && !game.status().over;
    mode.reply = async position => {
      const exact = await bestMove(new game.chess.constructor(position.current));
      if (exact) return toUci(exact);
      const result = await engine.search({ fen: position.fen, moves: position.moves, skill: 20, movetime: 800 });
      return result?.best;
    };
    mode.changed = ({ reason }) => {
      if (reason === 'move') queueMicrotask(judge);
    };
    const retry = () => start(x);
    const takeBack = () => {
      // Back to your turn before the move that went wrong.
      const count = game.lastMove()?.color === x.side ? 1 : 2;
      state.done = ''; state.ok = false; state.helped = true;
      game.undo(Math.min(count, game.ply));
    };
    mode.card = () => {
      const [label, kind] = VERDICT[x.goal];
      const body = [
        el('div', { class: `verdict ${kind}`, text: `Starting position: ${label}` }),
        el('p', { text: `${GOAL(x)} You play ${x.side === 'w' ? 'White' : 'Black'}.` }),
        el('p', { class: 'note', text: x.tip }),
        state.show && state.live ? el('div', { class: `verdict ${state.live}`, text: `Now: ${{ win: 'winning for you', draw: 'drawn', loss: 'losing for you' }[state.live]}` }) : null,
        state.done ? el('div', { class: `feedback ${state.ok ? 'correct' : 'wrong'}`, role: 'status', text: state.done }) : null,
      ];
      const list = [];
      if (!state.done) {
        if (!game.atTip) list.push(button('Return to current move', () => app.goTo(game.moves.length), 'primary'));
        else list.push(button('Hint', async () => {
          if (game.turn !== x.side) return;
          state.helped = true;
          const fen = game.fen();
          const exact = await bestMove(new game.chess.constructor(fen));
          const found = exact ? toUci(exact) : (await engine.search({ fen: game.startFen, moves: game.uciHistory(), movetime: 1200 }))?.best;
          if (found && app.mode === mode && game.fen() === fen) board.setArrows([{ from: found.slice(0, 2), to: found.slice(2, 4) }]);
        }));
        if (x.goal !== 'mate') list.push(button(state.show ? 'Hide verdict' : 'Show verdict', () => {
          state.show = !state.show;
          if (state.show && !state.live) state.live = x.goal === 'draw' ? 'draw' : x.goal === 'survive' ? 'loss' : 'win';
          app.renderCard();
        }));
      } else if (!state.ok && game.ply && !game.status().over) list.push(button('Take back', takeBack, 'primary'));
      const next = ALL[(ALL.findIndex(e => e.id === x.id) + 1) % ALL.length];
      list.push(button('↺ Restart', retry), button('Next →', () => start(next), state.ok ? 'primary' : ''), button('Close', () => app.exitMode()));
      return { kind: `Endgame · ${x.cat}`, title: x.title, body, actions: list };
    };
    mode.snapshot = () => ({ kind: 'endgame', id: x.id, done: state.done, ok: state.ok, helped: state.helped });

    app.setMode(mode, { side: x.side });
    if (!saved) game.reset(x.fen);
    app.showBoard();
    draw();
  }

  function draw() {
    if (panel.hidden) return;
    const done = profile.endgames();
    const active = app.mode?.kind === 'endgame' ? app.mode.id : null;
    panel.replaceChildren(
      head('Endgame academy', `${ALL.filter(x => done[x.id]?.successes).length} / ${ALL.length} completed`),
      el('div', { class: 'list' }, ...ENDGAMES.map(c => group(c.cat, `${c.items.filter(x => done[x.id]?.successes).length} / ${c.items.length}`, () =>
        c.items.map(x => item({
          mark: done[x.id]?.successes ? '✓' : '', done: Boolean(done[x.id]?.successes), title: x.title,
          sub: done[x.id] ? `${done[x.id].successes} of ${done[x.id].attempts} attempts` : GOAL(x),
          right: el('span', { class: `verdict small ${VERDICT[x.goal][1]}`, text: { win: 'Win', draw: 'Draw', loss: 'Loss' }[VERDICT[x.goal][1]] }),
          active: x.id === active, onclick: () => start(ALL.find(e => e.id === x.id)),
        })), { open: c.items.some(x => x.id === active) }))),
      pad(el('p', { class: 'note', text: 'Three-piece endings are judged exactly by a solver built on this device. Others are judged by Stockfish, which is very strong but not a proof.' })));
  }

  app.onPanel('endgames', draw);
  app.onRestore('endgame', saved => {
    const x = ALL.find(e => e.id === saved.id);
    // The saved board must belong to this exercise.
    if (x && game.startFen === x.fen) start(x, saved);
  });
  return { start: id => start(ALL.find(e => e.id === id)), Game, parseUci };
}
