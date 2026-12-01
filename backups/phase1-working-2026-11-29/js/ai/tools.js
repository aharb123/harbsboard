// Command layer for a future AI coach. No model is connected in Phase 1.
// Every board change goes through the same rules and rendering path as the user's own
// actions, so a model can never produce an illegal position.
import { toUci, parseUci } from '../core/game.js';
import { load, save } from '../ui/dom.js';

const NOTES_KEY = 'harb.notes';
const SQUARE = /^[a-h][1-8]$/;

export const TOOL_DEFINITIONS = [
  { name: 'readBoard', description: 'Current position, moves and status.', params: {} },
  { name: 'playMove', description: 'Play a legal move (SAN or UCI).', params: { move: 'string' } },
  { name: 'drawArrows', description: 'Draw arrows.', params: { arrows: '[{from, to, color?}]' } },
  { name: 'highlightSquares', description: 'Highlight squares.', params: { squares: 'string[]' } },
  { name: 'clearAnnotations', description: 'Remove arrows and highlights.', params: {} },
  { name: 'loadPosition', description: 'Load a FEN or PGN.', params: { text: 'string' } },
  { name: 'analyzeGame', description: 'Engine evaluation of each position in the game.', params: { depth: 'number?' } },
  { name: 'saveNote', description: 'Save a learning note for the current position.', params: { text: 'string' } },
  { name: 'listNotes', description: 'Saved learning notes.', params: {} },
];

export function createBoardTools({ game, board, engine, actions }) {
  const fail = error => ({ ok: false, error });
  return {
    readBoard() {
      return {
        ok: true, fen: game.fen(), turn: game.turn, ply: game.ply, status: game.status().text,
        mode: actions.mode(), moves: game.moves.map(m => m.san), legalMoves: game.chess.moves(),
      };
    },
    playMove({ move }) {
      if (actions.mode() !== 'free') return fail('Unavailable during a quiz or puzzle');
      const text = String(move);
      const input = game.preview(text) || (/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(text) && game.preview(parseUci(text)));
      if (!input) return fail('Illegal move');
      const played = game.move({ from: input.from, to: input.to, promotion: input.promotion });
      return { ok: true, san: played.san, fen: game.fen() };
    },
    drawArrows({ arrows }) {
      if (!Array.isArray(arrows) || !arrows.every(a => SQUARE.test(a.from) && SQUARE.test(a.to))) return fail('Invalid arrows');
      board.setArrows(arrows);
      return { ok: true };
    },
    highlightSquares({ squares }) {
      if (!Array.isArray(squares) || !squares.every(s => SQUARE.test(s))) return fail('Invalid squares');
      board.setMarks(squares);
      return { ok: true };
    },
    clearAnnotations() { board.setArrows([]); board.setMarks([]); return { ok: true }; },
    loadPosition({ text }) {
      const error = actions.loadText(String(text));
      return error ? fail(error) : { ok: true, fen: game.fen() };
    },
    async analyzeGame({ depth = 10 } = {}) {
      const { startFen } = game;
      const history = game.moves.map(toUci);
      const positions = [];
      for (let ply = 0; ply <= history.length; ply++) {
        const result = await engine.search({ fen: startFen, moves: history.slice(0, ply), depth });
        if (!result) { positions.push({ ply, evaluation: null }); continue; }
        positions.push({ ply, bestMove: result.best, evaluation: result.info && { type: result.info.type, value: result.info.value, perspective: 'side to move' } });
      }
      return { ok: true, positions };
    },
    saveNote({ text }) {
      if (!String(text || '').trim()) return fail('Empty note');
      const notes = load(NOTES_KEY, []);
      const note = { text: String(text).trim(), fen: game.fen(), created: new Date().toISOString() };
      save(NOTES_KEY, [...notes, note]);
      return { ok: true, note };
    },
    listNotes() { return { ok: true, notes: load(NOTES_KEY, []) }; },
  };
}
