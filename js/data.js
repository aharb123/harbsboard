// Lazy loading of the bundled datasets. The single-file build embeds them instead.
import { parseUci } from './core/game.js';

const cache = new Map();

function loadText(path) {
  if (!cache.has(path)) {
    const embedded = globalThis.HARB_DATA?.[path];
    const request = embedded != null
      ? Promise.resolve(embedded)
      : fetch(new URL('../' + path, import.meta.url)).then(r => {
        if (!r.ok) throw new Error(`${path}: ${r.status}`);
        return r.text();
      });
    cache.set(path, request.catch(error => { cache.delete(path); throw error; }));
  }
  return cache.get(path);
}

const once = fn => { let promise; return () => (promise ||= fn().catch(e => { promise = null; throw e; })); };
export const positionKey = fen => fen.split(' ').slice(0, 4).join(' ');

/** Lichess puzzles. In `moves`, the first move is the opponent's. */
export const lichessPuzzles = once(async () => {
  const text = await loadText('data/puzzles/lichess.csv');
  const list = text.trim().split('\n').map(line => {
    const [id, fen, moves, rating, themes] = line.trim().split(',');
    return { id, fen, moves: moves.split(' '), rating: Number(rating), themes: themes.split(' ') };
  });
  return { list, byId: new Map(list.map(p => [p.id, p])) };
});

/** The opening encyclopedia: entries plus a position index for recognition. */
export const openingBook = once(async () => {
  const text = await loadText('data/openings.tsv');
  const entries = text.trim().split('\n').map((line, index) => {
    const [eco, name, moves, key] = line.trim().split('\t');
    return { index, eco, name, family: name.split(':')[0], moves: moves.split(' '), key };
  });
  const byKey = new Map();
  for (const e of entries) if (!byKey.has(e.key)) byKey.set(e.key, e);
  // Positions passed through by any named line also count as book moves.
  const known = new Set(byKey.keys());
  return { entries, byKey, known, byName: new Map(entries.map(e => [`${e.eco}|${e.name}`, e])) };
});

export const historicalGames = once(async () =>
  JSON.parse(await loadText('data/historical.json')).map((g, index) => ({ ...g, id: `h${index}:${g.white}:${g.year}` })));

export { parseUci };
