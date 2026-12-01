// Builds data/puzzles/lichess.csv: a varied, validated selection from the official
// Lichess puzzle database (CC0).  https://database.lichess.org/#puzzles
//   node tools/data/build-puzzles.cjs <scratch folder with node_modules/chess.js> [MB to read]
// The export is ordered by random puzzle id, so its first part is a random sample;
// only that part is downloaded.
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const { Chess } = require(require.resolve('chess.js', { paths: [process.argv[2] || process.cwd()] }));

const URL_ = 'https://database.lichess.org/lichess_db_puzzle.csv.zst';
const LIMIT = Number(process.argv[3] || 70) * 1048576;
const OUT = path.resolve(__dirname, '../../data/puzzles/lichess.csv');
const TOTAL = 10000;
// Rating bands [from, to, share]: beginner < 1200 <= intermediate < 1800 <= advanced.
const BANDS = [
  [400, 800, 700], [800, 1000, 1100], [1000, 1200, 1500],
  [1200, 1400, 1500], [1400, 1600, 1400], [1600, 1800, 1300],
  [1800, 2000, 1000], [2000, 2300, 900], [2300, 3200, 600],
];
const PHASES = ['opening', 'middlegame', 'endgame'];
// Themes that describe length or source rather than tactics.
const GENERIC = new Set([...PHASES, 'short', 'long', 'veryLong', 'oneMove', 'master', 'masterVsMaster', 'superGM', 'crushing', 'advantage', 'equality', 'mate']);

function valid(fen, moves, themes) {
  if (moves.length < 2 || moves.length % 2) return false;
  let chess;
  try {
    chess = new Chess(fen);
    for (const m of moves) chess.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] });
  } catch { return false; }
  const mate = themes.some(t => t === 'mate' || /^mateIn/.test(t));
  return !mate || chess.isCheckmate();
}

// The file is a series of independent zstd frames, each preceded by a 12-byte header
// that gives the frame's size (the "pzstd" layout).
async function* lines(body, stats) {
  let buffer = Buffer.alloc(0), carry = '';
  for await (const chunk of body) {
    stats.received += chunk.length;
    buffer = Buffer.concat([buffer, chunk]);
    while (buffer.length >= 12) {
      if (buffer.readUInt32LE(0) !== 0x184d2a50) throw new Error('Unexpected file layout');
      const size = buffer.readUInt32LE(8);
      if (buffer.length < 12 + size) break;
      const text = carry + zlib.zstdDecompressSync(buffer.subarray(12, 12 + size)).toString('utf8');
      buffer = buffer.subarray(12 + size);
      const parts = text.split(String.fromCharCode(10));
      carry = parts.pop();
      yield* parts;
    }
  }
}

async function main() {
  const response = await fetch(URL_, { headers: { Range: `bytes=0-${LIMIT - 1}`, 'User-Agent': 'puzzle-import' } });
  if (!response.ok) throw new Error('Download failed: ' + response.status);
  // buckets[band][primary theme] = candidates, best first after sorting
  const buckets = BANDS.map(() => new Map());
  let read = 0, eligible = 0;
  const stats = { received: 0 };
  for await (const line of lines(response.body, stats)) {
    const f = line.trimEnd().split(',');
    if (f.length < 8 || f[0] === 'PuzzleId') continue;
    read++;
    const [id, fen, moveText, rating, deviation, popularity, plays, themeText] = f;
    const r = Number(rating);
    if (Number(deviation) > 90 || Number(popularity) < 85 || Number(plays) < 300) continue;
    const band = BANDS.findIndex(([a, b]) => r >= a && r < b);
    if (band < 0) continue;
    const themes = themeText.split(' ').filter(Boolean);
    const phase = themes.find(t => PHASES.includes(t)) || '';
    const tactical = themes.filter(t => !GENERIC.has(t));
    if (!tactical.length) continue;
    eligible++;
    const score = Number(popularity) + Math.log10(Number(plays)) * 5;
    for (const theme of tactical) {
      const key = `${theme}|${phase}`;
      let list = buckets[band].get(key);
      if (!list) buckets[band].set(key, list = []);
      list.push({ id, fen, moveText, r, themes, score });
      if (list.length > 600) { list.sort((a, b) => b.score - a.score); list.length = 300; }
    }
  }

  // Round-robin over theme/phase groups inside each band so rare themes are represented.
  const chosen = new Map();
  let rejected = 0;
  BANDS.forEach(([, , quota], band) => {
    const lists = [...buckets[band].entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, l]) => l.sort((a, b) => b.score - a.score));
    let added = 0;
    for (let i = 0; added < quota && lists.some(l => i < l.length); i++) {
      for (const list of lists) {
        const p = list[i];
        if (!p || added >= quota || chosen.has(p.id)) continue;
        if (!valid(p.fen, p.moveText.split(' '), p.themes)) { rejected++; continue; }
        chosen.set(p.id, p);
        added++;
      }
    }
    console.log(`band ${BANDS[band][0]}-${BANDS[band][1]}: ${added}/${quota}`);
  });
  if (chosen.size < TOTAL) console.warn(`Only ${chosen.size} puzzles; read more of the file.`);
  const rows = [...chosen.values()].sort((a, b) => a.r - b.r || a.id.localeCompare(b.id));
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  // id,FEN,moves (the first move is the opponent's),rating,themes
  fs.writeFileSync(OUT, rows.map(p => [p.id, p.fen, p.moveText, p.r, p.themes.join(' ')].join(',')).join('\n') + '\n');
  console.log({ downloadedMB: +(stats.received / 1048576).toFixed(1), read, eligible, selected: rows.length, rejected, bytes: fs.statSync(OUT).size, sourceDate: response.headers.get('last-modified') });
}
main().catch(e => { console.error(e); process.exit(1); });
