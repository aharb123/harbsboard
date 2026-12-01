// Authoritative game state. chess.js is the only judge of legality.
// A game is: a starting FEN, a list of moves, and the ply currently being viewed.
import { Chess, DEFAULT_POSITION, validateFen } from '../../vendor/chess.js/chess.js';

export const START_FEN = DEFAULT_POSITION;

/** "e2e4" / "a7a8q" -> {from, to, promotion} */
export function parseUci(uci) {
  return { from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] };
}
export const toUci = m => m.from + m.to + (m.promotion || '');

/** Moves of a numbered move string ("1. e4 e5 2. Nf3") up to the first illegal one. */
export function parseLine(text, startFen = START_FEN) {
  const chess = new Chess(startFen);
  const tokens = text.replace(/\d+\.(\.\.)?/g, ' ').trim().split(/\s+/);
  let complete = true;
  for (const token of tokens) {
    try { chess.move(token); } catch { complete = false; break; }
  }
  return { moves: chess.history({ verbose: true }), complete };
}

export class Game {
  constructor() {
    this.listeners = new Set();
    this._init(START_FEN, [], 0);
  }

  onChange(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  _emit(reason, move) { for (const fn of this.listeners) fn({ reason, move }); }

  _init(startFen, moves, ply, headers = {}, comments = new Map()) {
    this.startFen = startFen;
    this.moves = moves;
    this.headers = headers;
    this.comments = comments; // FEN -> comment, kept from loaded PGN
    this._seek(ply);
  }

  _seek(ply) {
    this.ply = Math.max(0, Math.min(ply, this.moves.length));
    // Replaying from the start keeps repetition and fifty-move detection correct.
    const chess = new Chess(this.startFen);
    for (let i = 0; i < this.ply; i++) chess.move(this.moves[i].san);
    this.chess = chess;
  }

  get atTip() { return this.ply === this.moves.length; }
  get turn() { return this.chess.turn(); }
  fen() { return this.chess.fen(); }
  lastMove() { return this.ply ? this.moves[this.ply - 1] : null; }
  uciHistory() { return this.moves.slice(0, this.ply).map(toUci); }

  /** Legal moves in the viewed position, verbose. */
  legalMoves(square) {
    return this.chess.moves(square ? { square, verbose: true } : { verbose: true });
  }

  /** Test a move without changing anything. Accepts {from,to,promotion} or SAN. */
  preview(input) {
    const probe = new Chess(this.fen());
    try { return probe.move(input); } catch { return null; }
  }

  needsPromotion(from, to) {
    return this.legalMoves(from).some(m => m.to === to && m.promotion);
  }

  /** Play from the viewed position. An earlier position starts a new branch. */
  move(input) {
    let move;
    try { move = this.chess.move(input); } catch { return null; }
    this.moves = this.moves.slice(0, this.ply);
    this.moves.push(move);
    this.ply++;
    this._emit('move', move);
    return move;
  }

  goTo(ply) {
    const target = Math.max(0, Math.min(ply, this.moves.length));
    if (target === this.ply) return;
    const forwardOne = target === this.ply + 1;
    this._seek(target);
    this._emit(forwardOne ? 'step' : 'seek', forwardOne ? this.lastMove() : null);
  }

  /** Remove the last move before the viewed position, along with anything after it. */
  undo(count = 1) {
    if (!this.ply) return;
    const ply = Math.max(0, this.ply - count);
    this.moves = this.moves.slice(0, ply);
    this._seek(ply);
    this._emit('undo');
  }

  reset(fen = START_FEN) {
    new Chess(fen); // throws on an invalid FEN before anything changes
    this._init(fen, [], 0);
    this._emit('load');
  }

  /** Load a prepared line; `ply` chooses the position shown first. */
  loadLine(moves, { startFen = START_FEN, ply = moves.length, headers = {} } = {}) {
    this._init(startFen, moves.slice(), ply, headers);
    this._emit('load');
  }

  /** Accepts PGN or a FEN string. Returns an error message, or null on success. */
  load(text) {
    const input = text.trim();
    if (!input) return 'Nothing to load';
    if (/^([pnbrqkPNBRQK1-8]+\/){7}[pnbrqkPNBRQK1-8]+(\s|$)/.test(input)) {
      const parts = input.split(/\s+/);
      const fen = parts.concat(['w', '-', '-', '0', '1'].slice(parts.length - 1)).join(' ');
      const check = validateFen(fen);
      if (!check.ok) return 'Invalid FEN: ' + check.error;
      this.reset(fen);
      return null;
    }
    const chess = new Chess();
    try { chess.loadPgn(input); } catch { return 'Invalid PGN'; }
    const moves = chess.history({ verbose: true });
    const headers = chess.getHeaders();
    const startFen = moves.length ? moves[0].before : chess.fen();
    if (!moves.length && startFen === START_FEN) return 'No moves found in PGN';
    const comments = new Map(chess.getComments().map(c => [c.fen, c.comment]));
    this._init(startFen, moves, moves.length, headers, comments);
    this._emit('load');
    return null;
  }

  pgn() {
    const chess = new Chess(this.startFen);
    for (const [key, value] of Object.entries(this.headers)) {
      if (value != null && key !== 'FEN' && key !== 'SetUp') chess.setHeader(key, value);
    }
    const addComment = () => {
      const c = this.comments.get(chess.fen());
      if (c) chess.setComment(c);
    };
    addComment();
    for (const move of this.moves) { chess.move(move.san); addComment(); }
    return chess.pgn({ maxWidth: 72, newline: '\n' });
  }

  status() {
    const c = this.chess;
    const side = c.turn() === 'w' ? 'Black' : 'White';
    if (c.isCheckmate()) return { over: true, kind: 'mate', text: `Checkmate · ${side} wins` };
    if (c.isStalemate()) return { over: true, kind: 'draw', text: 'Stalemate' };
    if (c.isThreefoldRepetition()) return { over: true, kind: 'draw', text: 'Threefold repetition' };
    if (c.isInsufficientMaterial()) return { over: true, kind: 'draw', text: 'Insufficient material' };
    if (c.isDrawByFiftyMoves()) return { over: true, kind: 'draw', text: 'Fifty-move draw' };
    if (c.isCheck()) return { over: false, kind: 'check', text: 'Check' };
    return { over: false, kind: '', text: '' };
  }

  /** Captured pieces up to the viewed ply, and White's material lead. */
  captured() {
    const value = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
    const taken = { w: [], b: [] }; // keyed by the capturing side
    for (const m of this.moves.slice(0, this.ply)) if (m.captured) taken[m.color].push(m.captured);
    for (const list of Object.values(taken)) list.sort((a, b) => value[b] - value[a]);
    let lead = 0;
    for (const row of this.chess.board()) for (const p of row) if (p) lead += (p.color === 'w' ? 1 : -1) * value[p.type];
    return { taken, lead };
  }
}
