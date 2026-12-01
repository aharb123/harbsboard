// Blindfold play (hide pieces, peek) and short visualization drills.
import { lichessPuzzles } from '../data.js';
import { parseUci } from '../core/game.js';
import * as profile from '../profile/profile.js';
import { $, el, head, pad, actions, button, seg } from '../ui/dom.js';

const ROLES = ['pawn', 'knight', 'bishop', 'rook', 'queen', 'king'];
const NAMES = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
const FILES = 'abcdefgh';
const pick = list => list[Math.floor(Math.random() * list.length)];
const randomSquare = () => pick([...FILES]) + (1 + Math.floor(Math.random() * 8));

export function initBlindfold(app, redraw) {
  const { game, board, settings } = app;
  const blind = settings.blind = { side: 'off', roles: [], ...settings.blind };
  const squares = new Set(); // individually hidden pieces, followed as they move
  let picking = false;
  let peekUntil = 0;
  let allHidden = false; // used by the memory drill
  let drill = null;

  const active = () => allHidden || blind.side !== 'off' || blind.roles.length > 0 || squares.size > 0;
  function apply() {
    const peeking = Date.now() < peekUntil;
    board.setVeil(!active() || peeking ? null : (key, piece) =>
      allHidden || blind.side === 'all' || blind.side === piece.color || blind.roles.includes(piece.role) || squares.has(key));
    $('peek').hidden = !active();
    $('peek').textContent = peeking ? 'Revealed…' : 'Peek';
  }
  function peek(ms = 3000) {
    peekUntil = Date.now() + ms;
    apply();
    setTimeout(apply, ms + 30);
  }
  $('peek').onclick = () => peek();

  game.onChange(({ reason, move }) => {
    if (!squares.size) return;
    if (move && (reason === 'move' || reason === 'step')) {
      const wasHidden = squares.delete(move.from);
      squares.delete(move.to);
      if (wasHidden) squares.add(move.to);
      const castle = move.san.startsWith('O-O-O') ? ['a', 'd'] : move.san.startsWith('O-O') ? ['h', 'f'] : null;
      if (castle && squares.delete(castle[0] + move.from[1])) squares.add(castle[1] + move.from[1]);
    } else squares.clear();
    apply();
  });

  function setPicking(value) {
    picking = value;
    app.boardSelect = picking ? key => {
      if (!game.chess.get(key)) return;
      if (!squares.delete(key)) squares.add(key);
      apply();
      app.board.cg.selectSquare(null);
    } : null;
    redraw();
  }

  // ── Drills ─────────────────────────────────────────────────────────────────
  function answer(name, correct, explain) {
    const stats = profile.recordDrill(name, correct);
    drill = { ...drill, answered: true, correct, explain, stats };
    redraw();
  }
  function colorDrill() {
    const square = randomSquare();
    const light = (square.charCodeAt(0) - 97 + Number(square[1])) % 2 === 0;
    drill = {
      name: 'Square color', question: `What color is ${square}?`,
      options: ['Light', 'Dark'].map(o => [o, () => answer('Square color', (o === 'Light') === light, `${square} is ${light ? 'light' : 'dark'}.`)]),
      next: colorDrill,
    };
    redraw();
  }
  function knightDrill() {
    const from = randomSquare();
    const jumps = [];
    for (const [df, dr] of [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]]) {
      const f = from.charCodeAt(0) - 97 + df, r = Number(from[1]) + dr;
      if (f >= 0 && f < 8 && r >= 1 && r <= 8) jumps.push(FILES[f] + r);
    }
    let to;
    if (Math.random() < 0.5) to = pick(jumps);
    else do {
      const f = Math.max(0, Math.min(7, from.charCodeAt(0) - 97 + pick([-2, -1, 0, 1, 2])));
      const r = Math.max(1, Math.min(8, Number(from[1]) + pick([-2, -1, 0, 1, 2])));
      to = FILES[f] + r;
    } while (to === from);
    const yes = jumps.includes(to);
    drill = {
      name: 'Knight jumps', question: `Can a knight on ${from} reach ${to} in one move?`,
      options: ['Yes', 'No'].map(o => [o, () => answer('Knight jumps', (o === 'Yes') === yes, `From ${from}: ${jumps.join(', ')}.`)]),
      next: knightDrill,
    };
    redraw();
  }

  /** Study a real position, then answer where things stood with the pieces hidden. */
  async function memoryDrill() {
    const { list } = await lichessPuzzles();
    const puzzle = pick(list);
    const state = { phase: 'study', left: 10, questions: 0, right: 0, question: null, timer: 0 };
    const mode = { kind: 'memory', exercise: true, movable: () => null };
    const ask = () => {
      const pieces = game.chess.board().flat().filter(Boolean);
      const target = Math.random() < 0.75 ? pick(pieces).square : randomSquare();
      const found = game.chess.get(target);
      const label = p => (p ? `${p.color === 'w' ? 'White' : 'Black'} ${NAMES[p.type]}` : 'Empty');
      const correct = label(found);
      const choices = new Set([correct, 'Empty']);
      while (choices.size < 4) choices.add(label(pick(pieces)) === correct ? label({ color: pick(['w', 'b']), type: pick([...'pnbrqk']) }) : label(pick(pieces)));
      state.question = { target, correct, choices: [...choices].sort(), chosen: null };
      app.renderCard();
    };
    const hideNow = () => {
      clearInterval(state.timer);
      state.phase = 'ask';
      allHidden = true;
      apply();
      ask();
    };
    mode.card = () => {
      const body = [];
      const list = [];
      if (state.phase === 'study') {
        body.push(el('p', { text: `Memorize the position. Hiding in ${state.left}…` }));
        list.push(button('Hide now', hideNow, 'primary'));
      } else if (state.phase === 'ask') {
        const q = state.question;
        body.push(el('p', { text: `Question ${state.questions + (q.chosen ? 0 : 1)} of 4: what stands on ${q.target}?` }));
        if (q.chosen) {
          body.push(el('div', { class: `feedback ${q.chosen === q.correct ? 'correct' : 'wrong'}`, role: 'status', text: q.chosen === q.correct ? '✓ Correct.' : `✗ It was: ${q.correct}.` }));
          list.push(button(state.questions >= 4 ? 'Show result' : 'Next question', () => {
            if (state.questions >= 4) { state.phase = 'done'; allHidden = false; apply(); app.renderCard(); } else ask();
          }, 'primary'));
        } else {
          list.push(...q.choices.map(c => button(c, () => {
            q.chosen = c;
            state.questions++;
            state.right += c === q.correct ? 1 : 0;
            profile.recordDrill('Position memory', c === q.correct);
            app.renderCard();
          })));
        }
      } else {
        body.push(el('div', { class: 'feedback info', text: `You answered ${state.right} of 4 correctly.` }));
        list.push(button('New position', memoryDrill, 'primary'));
      }
      list.push(button('Close', () => app.exitMode({ reset: true })));
      return { kind: 'Visualization', title: 'Position memory', body, actions: list };
    };
    mode.cancel = () => { clearInterval(state.timer); allHidden = false; apply(); };
    app.setMode(mode, { side: puzzle.fen.split(' ')[1] === 'w' ? 'b' : 'w' });
    game.reset(puzzle.fen);
    game.move(parseUci(puzzle.moves[0]));
    state.timer = setInterval(() => {
      state.left--;
      if (state.left <= 0) hideNow(); else app.renderCard();
    }, 1000);
    app.showBoard();
    apply();
  }

  function nodes() {
    const stats = profile.drills();
    const change = () => { app.persist(); apply(); redraw(); };
    const parts = [
      head('Blindfold', active() ? 'On' : 'Off'),
      pad(
        el('p', { class: 'note', text: 'Hidden pieces still move normally. Use Peek under the board for a three-second look.' }),
        seg([['off', 'None'], ['all', 'All'], ['white', 'White'], ['black', 'Black']], blind.side, v => { blind.side = v; change(); }, 'Hide side'),
        actions(...ROLES.map(role => button(`${blind.roles.includes(role) ? '✓ ' : ''}${role}s`, () => {
          blind.roles = blind.roles.includes(role) ? blind.roles.filter(r => r !== role) : [...blind.roles, role];
          change();
        }, blind.roles.includes(role) ? 'primary' : ''))),
        actions(button(picking ? 'Done choosing' : 'Choose single pieces', () => {
          setPicking(!picking);
          if (picking) app.toast('Tap pieces on the board to hide or show them');
        }, picking ? 'primary' : ''),
        button('Show everything', () => { blind.side = 'off'; blind.roles = []; squares.clear(); setPicking(false); change(); })),
      ),
      head('Visualization drills'),
      pad(actions(button('Square color', colorDrill), button('Knight jumps', knightDrill), button('Position memory', memoryDrill))),
    ];
    if (drill) {
      parts.push(pad(
        el('p', { class: 'drill-question', text: drill.question }),
        drill.answered
          ? el('div', { class: `feedback ${drill.correct ? 'correct' : 'wrong'}`, role: 'status', text: `${drill.correct ? '✓ Correct.' : '✗ Not quite.'} ${drill.explain} Streak ${drill.stats.streak}, best ${drill.stats.best}.` })
          : null,
        actions(...(drill.answered ? [button('Next', drill.next, 'primary')] : drill.options.map(([label, fn]) => button(label, fn))))));
    }
    const rows = Object.entries(stats).map(([name, s]) => `${name}: ${s.right}/${s.total}, best streak ${s.best}`);
    if (rows.length) parts.push(pad(el('p', { class: 'note', text: rows.join(' · ') })));
    return parts;
  }

  apply();
  return { nodes, apply, peek };
}
