// The learning profile. These functions are the only way features (and later an AI
// coach) read or change what is known about the player.
import * as store from './store.js';

export const SCHEMA = 1;
const HISTORY_LIMIT = 2000;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const today = () => new Date().toLocaleDateString('en-CA');

const EMPTY_PUZZLES = {
  rating: 1200, rated: 0, ratingHistory: [], seen: {}, themes: {},
  totals: { solved: 0, failed: 0, assisted: 0 }, timed: {}, legacySolved: [],
};

export async function initProfile() {
  await store.initStore();
  if (!store.get('meta', null)) {
    // Carry over what Phase 1 kept in localStorage.
    const old = key => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; } };
    const puzzles = structuredClone(EMPTY_PUZZLES);
    puzzles.legacySolved = old('harb.solved');
    store.set('puzzles', puzzles);
    store.set('notes', old('harb.notes'));
    store.set('meta', { schema: SCHEMA, created: new Date().toISOString() });
  }
}

export const storageKind = () => store.storageKind;
export const flush = store.flush;

// ── Training history ─────────────────────────────────────────────────────────
export function logActivity(type, detail) {
  const history = store.get('history', []);
  history.push({ at: new Date().toISOString(), day: today(), type, ...detail });
  store.set('history', history.slice(-HISTORY_LIMIT));
}
export const history = (limit = 50) => store.get('history', []).slice(-limit).reverse();

export function activityDays() {
  const days = new Set(store.get('history', []).map(h => h.day));
  let streak = 0;
  const cursor = new Date();
  if (!days.has(today())) cursor.setDate(cursor.getDate() - 1);
  while (days.has(cursor.toLocaleDateString('en-CA'))) { streak++; cursor.setDate(cursor.getDate() - 1); }
  return { total: days.size, streak };
}

// ── Puzzles ──────────────────────────────────────────────────────────────────
export const puzzles = () => ({ ...structuredClone(EMPTY_PUZZLES), ...store.get('puzzles', {}) });

/**
 * One outcome per puzzle run: 'solved' (no mistakes, no help), 'failed' or 'assisted'.
 * The rating moves only the first time a puzzle is ever attempted.
 */
export function recordPuzzle(puzzle, outcome, { source = 'practice' } = {}) {
  const data = puzzles();
  const first = !data.seen[puzzle.id];
  data.seen[puzzle.id] = outcome;
  data.totals[outcome]++;
  for (const theme of puzzle.themes || []) {
    const t = data.themes[theme] ||= { solved: 0, failed: 0, assisted: 0 };
    t[outcome]++;
  }
  const before = data.rating;
  if (first && puzzle.rating) {
    const expected = 1 / (1 + 10 ** ((puzzle.rating - data.rating) / 400));
    const k = (data.rated < 20 ? 64 : 32) * (outcome === 'assisted' ? 0.5 : 1);
    data.rating = Math.round(Math.max(400, Math.min(3200, data.rating + k * ((outcome === 'solved' ? 1 : 0) - expected))));
    data.rated++;
    data.ratingHistory = [...data.ratingHistory, data.rating].slice(-200);
  }
  store.set('puzzles', data);
  logActivity('puzzle', { id: puzzle.id, outcome, rating: puzzle.rating, source });
  return data.rating - before;
}

export function recordLegacySolved(id) {
  const data = puzzles();
  if (!data.legacySolved.includes(id)) data.legacySolved.push(id);
  store.set('puzzles', data);
}

export function recordTimed(minutes, score) {
  const data = puzzles();
  const best = data.timed[minutes] || 0;
  data.timed[minutes] = Math.max(best, score);
  store.set('puzzles', data);
  logActivity('timed', { minutes, score });
  return score > best;
}

/** Themes ranked by clean-solve rate; only themes with enough attempts are judged. */
export function themePerformance(minimum = 5) {
  return Object.entries(puzzles().themes)
    .map(([theme, t]) => {
      const attempts = t.solved + t.failed + t.assisted;
      return { theme, attempts, ...t, accuracy: t.solved / attempts };
    })
    .filter(t => t.attempts >= minimum)
    .sort((a, b) => b.accuracy - a.accuracy || b.attempts - a.attempts);
}

// ── Opening practice ─────────────────────────────────────────────────────────
export const openingStats = () => store.get('openings', {});
export function recordOpening(id, name, { mistakes, assisted, color }) {
  const data = openingStats();
  const key = `${id}|${color}`;
  const s = data[key] ||= { name, color, runs: 0, clean: 0, mistakes: 0, streak: 0 };
  const clean = !mistakes && !assisted;
  s.runs++; s.mistakes += mistakes; s.clean += clean ? 1 : 0; s.streak = clean ? s.streak + 1 : 0;
  s.last = new Date().toISOString();
  store.set('openings', data);
  logActivity('opening', { name, color, mistakes, assisted });
}

// ── Repertoires ──────────────────────────────────────────────────────────────
export const repertoires = () => store.get('repertoires', []);
const saveRepertoires = list => store.set('repertoires', list);

export function createRepertoire(name, color) {
  const item = { id: uid(), name: name.trim() || (color === 'w' ? 'White repertoire' : 'Black repertoire'), color, lines: [] };
  saveRepertoires([...repertoires(), item]);
  return item;
}
export function renameRepertoire(id, name) {
  saveRepertoires(repertoires().map(r => (r.id === id && name.trim() ? { ...r, name: name.trim() } : r)));
}
export function deleteRepertoire(id) {
  saveRepertoires(repertoires().filter(r => r.id !== id));
  const mastery = store.get('mastery', {});
  delete mastery[id];
  store.set('mastery', mastery);
}

/** Adds a line of UCI moves. Extending a saved line replaces it; a prefix is ignored. */
export function addLine(id, moves, name = '') {
  const list = repertoires();
  const rep = list.find(r => r.id === id);
  if (!rep || !moves.length) return 'Nothing to save';
  if (rep.color === 'b' && moves.length < 2) return 'Add at least one Black move';
  const text = moves.join(' ');
  if (rep.lines.some(l => (l.moves.join(' ') + ' ').startsWith(text + ' '))) return 'That line is already saved';
  const shorter = rep.lines.find(l => (text + ' ').startsWith(l.moves.join(' ') + ' '));
  if (shorter) { shorter.moves = moves.slice(); if (name) shorter.name = name; }
  else rep.lines.push({ id: uid(), name: name || `Line ${rep.lines.length + 1}`, moves: moves.slice() });
  saveRepertoires(list);
  return null;
}
export function deleteLine(repId, lineId) {
  saveRepertoires(repertoires().map(r => (r.id === repId ? { ...r, lines: r.lines.filter(l => l.id !== lineId) } : r)));
}

export const mastery = repId => store.get('mastery', {})[repId] || {};
/** `key` identifies one decision: position plus the expected move. */
export function recordDecision(repId, key, correct) {
  const all = store.get('mastery', {});
  const s = (all[repId] ||= {})[key] ||= { right: 0, wrong: 0, streak: 0 };
  if (correct) { s.right++; s.streak++; } else { s.wrong++; s.streak = 0; }
  s.last = new Date().toISOString();
  store.set('mastery', all);
}

// ── Endgames, blindfold ──────────────────────────────────────────────────────
export const endgames = () => store.get('endgames', {});
export function recordEndgame(id, title, success) {
  const data = endgames();
  const e = data[id] ||= { attempts: 0, successes: 0 };
  e.attempts++; e.successes += success ? 1 : 0;
  store.set('endgames', data);
  logActivity('endgame', { id, title, success });
}

export const drills = () => store.get('drills', {});
export function recordDrill(name, correct) {
  const data = drills();
  const d = data[name] ||= { right: 0, total: 0, streak: 0, best: 0 };
  d.total++; d.right += correct ? 1 : 0; d.streak = correct ? d.streak + 1 : 0; d.best = Math.max(d.best, d.streak);
  store.set('drills', data);
  return d;
}

// ── Saved games, positions and notes ─────────────────────────────────────────
export const savedGames = () => store.get('games', []);
export function saveGames(items) {
  const added = items.map(item => ({ ...item, id: uid(), saved: new Date().toISOString() }));
  store.set('games', [...savedGames(), ...added]);
  return added.length;
}
export function deleteGame(id) { store.set('games', savedGames().filter(g => g.id !== id)); }

export const savedPositions = () => store.get('positions', []);
export function savePosition(fen, name) {
  store.set('positions', [...savedPositions(), { id: uid(), fen, name: name || 'Position', saved: new Date().toISOString() }]);
}
export function deletePosition(id) { store.set('positions', savedPositions().filter(p => p.id !== id)); }

export const notes = () => store.get('notes', []);
export function saveNote(text, fen) {
  const note = { text, fen, created: new Date().toISOString() };
  store.set('notes', [...notes(), note]);
  return note;
}

// ── Whole profile ────────────────────────────────────────────────────────────
export function summary() {
  const p = puzzles();
  return {
    puzzleRating: p.rating, ratedPuzzles: p.rated, puzzleTotals: p.totals, timedBests: p.timed,
    themes: themePerformance(), days: activityDays(), openings: Object.values(openingStats()),
    repertoires: repertoires().map(r => ({ id: r.id, name: r.name, color: r.color, lines: r.lines.length })),
    endgames: endgames(), savedGames: savedGames().length, savedPositions: savedPositions().length,
    notes: notes().length,
  };
}

export function exportProfile() {
  const data = {};
  for (const key of store.keys()) data[key] = store.get(key, null);
  return JSON.stringify({ app: 'harbs-board', schema: SCHEMA, exported: new Date().toISOString(), data });
}

/** Replaces the whole profile. Returns an error message, or null. */
export async function importProfile(text) {
  let file;
  try { file = JSON.parse(text); } catch { return 'Not a valid backup file'; }
  if (file?.app !== 'harbs-board' || file.schema !== SCHEMA || typeof file.data !== 'object') return 'Not a Harb\'s Board backup';
  const objects = ['puzzles', 'openings', 'mastery', 'endgames', 'drills', 'meta'];
  const lists = ['history', 'repertoires', 'games', 'positions', 'notes'];
  for (const [key, value] of Object.entries(file.data)) {
    const fine = lists.includes(key) ? Array.isArray(value) : objects.includes(key) ? value && typeof value === 'object' && !Array.isArray(value) : false;
    if (!fine) return `Backup has unexpected data: ${key}`;
  }
  await resetProfile(false);
  for (const [key, value] of Object.entries(file.data)) store.set(key, value);
  await store.flush();
  return null;
}

export async function resetProfile(reseed = true) {
  for (const key of store.keys()) await store.remove(key);
  if (reseed) store.set('meta', { schema: SCHEMA, created: new Date().toISOString() });
  await store.flush();
}
