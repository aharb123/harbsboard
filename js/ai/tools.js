// Command layer for a future AI coach. No model is connected yet.
// Every board change goes through the same rules and rendering path as the user's own
// actions, so a model can never produce an illegal position.
import { toUci, parseUci } from '../core/game.js';
import * as profile from '../profile/profile.js';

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
  { name: 'getProfile', description: 'Puzzle rating, theme performance, opening and endgame progress.', params: {} },
  { name: 'getHistory', description: 'Recent training activity.', params: { limit: 'number?' } },
  { name: 'getRepertoires', description: 'Saved repertoires with their lines and mastery.', params: {} },
  { name: 'getSavedGames', description: 'Saved games and positions.', params: {} },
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
      return { ok: true, note: profile.saveNote(String(text).trim(), game.fen()) };
    },
    listNotes() { return { ok: true, notes: profile.notes() }; },
    getProfile() { return { ok: true, profile: profile.summary() }; },
    getHistory({ limit = 50 } = {}) { return { ok: true, history: profile.history(Math.max(1, Math.min(500, limit | 0))) }; },
    getRepertoires() { return { ok: true, repertoires: profile.repertoires().map(r => ({ ...r, mastery: profile.mastery(r.id) })) }; },
    getSavedGames() { return { ok: true, games: profile.savedGames(), positions: profile.savedPositions() }; },
  };
}
