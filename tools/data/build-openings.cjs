// Builds data/openings.tsv from lichess-org/chess-openings (CC0):
//   eco <tab> name <tab> UCI moves <tab> position key after the last move
//   node tools/data/build-openings.cjs <scratch folder with node_modules/chess.js> <folder with a.tsv … e.tsv>
const fs = require('node:fs');
const path = require('node:path');
const { Chess } = require(require.resolve('chess.js', { paths: [process.argv[2]] }));

const rows = [];
let rejected = 0;
for (const letter of 'abcde') {
  const lines = fs.readFileSync(path.join(process.argv[3], `${letter}.tsv`), 'utf8').split(/\r?\n/).slice(1);
  for (const line of lines) {
    if (!line) continue;
    const [eco, name, pgn] = line.split('\t');
    const chess = new Chess();
    try {
      for (const san of pgn.replace(/\d+\.(\.\.)?/g, ' ').trim().split(/\s+/)) chess.move(san);
    } catch { rejected++; console.log('illegal:', eco, name, pgn); continue; }
    const uci = chess.history({ verbose: true }).map(m => m.lan).join(' ');
    // Piece placement, side, castling and en passant identify a position.
    rows.push([eco, name, uci, chess.fen().split(' ').slice(0, 4).join(' ')].join('\t'));
  }
}
const out = path.resolve(__dirname, '../../data/openings.tsv');
fs.writeFileSync(out, rows.join('\n') + '\n');
console.log({ openings: rows.length, rejected, bytes: fs.statSync(out).size });
