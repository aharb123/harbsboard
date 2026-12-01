// Position editor on the main board: place pieces, set rights, import/export FEN.
import { Chess, validateFen } from '../../vendor/chess.js/chess.js';
import { START_FEN } from '../core/game.js';
import * as profile from '../profile/profile.js';
import { $, el, head, pad, actions, button, seg, item, copyText } from '../ui/dom.js';

const PIECES = ['K', 'Q', 'R', 'B', 'N', 'P', 'k', 'q', 'r', 'b', 'n', 'p'];
const ROLE = { k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' };
const CASTLES = [
  ['K', 'White O-O', 'e1', 'K', 'h1', 'R'], ['Q', 'White O-O-O', 'e1', 'K', 'a1', 'R'],
  ['k', 'Black O-O', 'e8', 'k', 'h8', 'r'], ['q', 'Black O-O-O', 'e8', 'k', 'a8', 'r'],
];
const FILES = 'abcdefgh';

/** FEN board field -> Map square -> piece letter */
function squaresOf(placement) {
  const map = new Map();
  placement.split('/').forEach((row, r) => {
    let f = 0;
    for (const c of row) {
      if (/\d/.test(c)) f += Number(c);
      else map.set(FILES[f++] + (8 - r), c);
    }
  });
  return map;
}

/** Castling rights that the pieces allow, and en passant squares that make sense. */
export function options(placement, turn) {
  const at = squaresOf(placement);
  const castles = CASTLES.filter(([, , k, king, r, rook]) => at.get(k) === king && at.get(r) === rook).map(c => c[0]);
  const [pawn, rank, behind, origin] = turn === 'w' ? ['p', '5', '6', '7'] : ['P', '4', '3', '2'];
  const passant = [...FILES].filter((f, i) => at.get(f + rank) === pawn && !at.get(f + behind) && !at.get(f + origin) &&
    [i - 1, i + 1].some(j => j >= 0 && j < 8 && at.get(FILES[j] + rank) === (pawn === 'p' ? 'P' : 'p'))).map(f => f + behind);
  return { castles, passant };
}

export function buildFen(s) {
  const allowed = options(s.placement, s.turn);
  const castling = ['K', 'Q', 'k', 'q'].filter(c => s.castling.has(c) && allowed.castles.includes(c)).join('') || '-';
  const passant = allowed.passant.includes(s.passant) ? s.passant : '-';
  return `${s.placement} ${s.turn} ${castling} ${passant} ${Math.max(0, s.half | 0)} ${Math.max(1, s.full | 0)}`;
}

/** Why a position cannot be played, or null. */
export function problem(fen) {
  const check = validateFen(fen);
  if (!check.ok) return check.error.replace('Invalid FEN: ', '');
  const chess = new Chess(fen);
  const waiting = chess.turn() === 'w' ? 'b' : 'w';
  const kings = chess.findPiece({ type: 'k', color: waiting });
  if (chess.isAttacked(kings[0], chess.turn())) return 'The side not to move is in check';
  for (const color of ['w', 'b']) {
    const own = chess.board().flat().filter(p => p?.color === color);
    if (own.length > 16 || own.filter(p => p.type === 'p').length > 8) return 'Too many pieces for one side';
  }
  return null;
}

export function initEditor(app, redraw) {
  const { game, board } = app;

  function open(fen = game.fen()) {
    const read = text => {
      const [placement, turn = 'w', castling = '-', passant = '-', half = '0', full = '1'] = text.trim().split(/\s+/);
      return { placement, turn, castling: new Set(castling.replace('-', '')), passant, half: Number(half), full: Number(full) };
    };
    let state = read(fen);
    let tool = null;
    const mode = { kind: 'editor', editor: true, movable: () => null };
    const show = () => { board.edit({ placement: state.placement, orientation: app.orientation }); board.setPlaceTool(tool); };
    const update = () => app.renderCard();
    const setTool = value => { tool = value; board.setPlaceTool(value); update(); };
    const importFen = text => {
      const input = text.trim();
      const parts = input.split(/\s+/);
      const full = parts.concat(['w', '-', '-', '0', '1'].slice(parts.length - 1)).join(' ');
      const check = validateFen(full);
      if (!check.ok) return app.toast(check.error, 'error');
      state = read(full);
      show();
      update();
    };
    const ready = fn => () => {
      const current = buildFen(state);
      const error = problem(current);
      if (error) return app.toast(error, 'error');
      fn(current);
    };

    mode.edited = placement => {
      if (placement === state.placement) return;
      // Newly valid castling is offered ticked, as in the standard start position.
      const before = options(state.placement, state.turn).castles;
      for (const c of options(placement, state.turn).castles) if (!before.includes(c)) state.castling.add(c);
      state.placement = placement;
      update();
    };
    mode.flipped = show;
    mode.snapshot = () => ({ kind: 'editor', fen: buildFen(state) });
    mode.card = () => {
      const fenNow = buildFen(state);
      const error = problem(fenNow);
      const allowed = options(state.placement, state.turn);
      const tools = (value, label) => el('button', { type: 'button', class: 'tool' + (tool === value ? ' active' : ''), text: label, onclick: () => setTool(value) });
      const pieceTool = letter => {
        const color = letter === letter.toUpperCase() ? 'white' : 'black';
        const role = ROLE[letter.toLowerCase()];
        const on = tool?.role === role && tool.color === color;
        return el('button', { type: 'button', class: 'tool' + (on ? ' active' : ''), 'aria-label': `Place ${color} ${role}`, onclick: () => setTool({ role, color }) },
          el('i', { class: `mini ${role} ${color}` }));
      };
      // Two rows: Move and the white pieces, Erase and the black pieces.
      const palette = el('div', { class: 'palette', role: 'group', 'aria-label': 'Pieces' },
        tools(null, 'Move'), ...PIECES.slice(0, 6).map(pieceTool), tools('erase', 'Erase'), ...PIECES.slice(6).map(pieceTool));
      const fenBox = el('input', { type: 'text', id: 'editorFen', value: fenNow, spellcheck: false, 'aria-label': 'FEN' });
      const passant = el('select', { 'aria-label': 'En passant square', onchange: e => { state.passant = e.target.value; update(); } },
        el('option', { value: '-', text: 'En passant: none' }), ...allowed.passant.map(s => el('option', { value: s, text: `En passant: ${s}` })));
      passant.value = allowed.passant.includes(state.passant) ? state.passant : '-';
      const number = (label, key, min) => el('label', { class: 'numfield' }, label,
        el('input', { type: 'number', id: 'editor-' + key, min, max: 999, value: state[key], onchange: e => { state[key] = Number(e.target.value); update(); } }));
      const body = [
        el('p', { text: tool === null ? 'Drag pieces to move them; drag off the board to remove.' : 'Tap squares to apply the selected tool.' }),
        palette,
        seg([['w', 'White to move'], ['b', 'Black to move']], state.turn, v => { state.turn = v; update(); }, 'Side to move'),
        el('div', { class: 'checks' }, ...CASTLES.map(([c, label]) => el('label', {},
          el('input', { type: 'checkbox', checked: state.castling.has(c) && allowed.castles.includes(c), disabled: !allowed.castles.includes(c),
            onchange: e => { if (e.target.checked) state.castling.add(c); else state.castling.delete(c); update(); } }), label))),
        el('div', { class: 'quiz-row' }, passant, number('Halfmove', 'half', 0), number('Move', 'full', 1)),
        el('div', { class: 'quiz-row' }, fenBox, button('Load FEN', () => importFen(fenBox.value))),
        error ? el('div', { class: 'feedback wrong', role: 'status', text: error }) : el('div', { class: 'feedback correct', text: 'Legal position' }),
      ];
      return {
        kind: 'Position editor', title: 'Set up a position', body,
        actions: [
          button('Analyze', ready(f => { app.loadText(f); app.analyse(); }), 'primary'),
          button('Play vs Stockfish', ready(f => app.practiceFrom(f, state.turn))),
          button('Save', ready(f => { const name = prompt('Name this position', 'My position'); if (name !== null) { profile.savePosition(f, name); app.toast('Position saved'); redraw(); } })),
          button('Copy FEN', () => { copyText(fenNow); app.toast('Copied FEN'); }),
          button('Start position', () => importFen(START_FEN)),
          button('Clear', () => { state = read('8/8/8/8/8/8/8/8'); show(); update(); }),
          button('Cancel', () => app.exitMode()),
        ],
      };
    };
    app.setMode(mode);
    app.render();
    show();
    app.showBoard();
  }

  function nodes() {
    const saved = profile.savedPositions().reverse();
    return [
      head('Position editor'),
      pad(actions(button('Edit the current position', () => {
        if (app.exerciseActive()) return app.toast('Close the exercise first', 'error');
        open();
      }, 'primary'), button('Set up from empty', () => open('4k3/8/8/8/8/8/8/4K3 w - - 0 1')))),
      head('Saved positions', `${saved.length}`),
      saved.length ? el('div', { class: 'list' }, ...saved.map(p => item({
        title: p.name, sub: p.fen,
        onclick: () => { const error = app.loadText(p.fen); if (error) app.toast(error, 'error'); else app.showBoard(); },
        onremove: () => { if (confirm('Delete this position?')) { profile.deletePosition(p.id); redraw(); } },
      }))) : pad(el('p', { class: 'note', text: 'Nothing saved yet.' })),
    ];
  }

  app.onRestore('editor', saved => open(saved.fen));
  return { open, nodes };
}
