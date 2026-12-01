// Checks every exercise: legal position, and a verdict matching its goal.
//   node tools/data/verify-endgames.mjs <scratch folder with node_modules/stockfish>
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { Chess, validateFen } from '../../vendor/chess.js/chess.js';
import { probe } from '../../js/core/tablebase.js';
import { ENDGAMES } from '../../data/endgames.js';

const require = createRequire(path.resolve(process.argv[2], 'x.js'));
const engine = spawn(process.execPath, [require('stockfish').findEngine('lite-single')]);
let buffer = '', waiter = null, last = '';
engine.stdout.on('data', data => {
  buffer += data;
  let i;
  while ((i = buffer.indexOf('\n')) >= 0) {
    const line = buffer.slice(0, i).trim();
    buffer = buffer.slice(i + 1);
    if (/ score /.test(line) && !/bound/.test(line)) last = line;
    if (line.startsWith('bestmove') && waiter) { const done = waiter; waiter = null; done(line.split(' ')[1]); }
  }
});
const send = s => engine.stdin.write(s + '\n');
send('uci');
const analyse = fen => new Promise(resolve => {
  waiter = best => { const m = last.match(/score (cp|mate) (-?\d+)/); resolve({ best, type: m[1], value: Number(m[2]) }); };
  send('ucinewgame'); send('position fen ' + fen); send('go depth 30 movetime 8000');
});

let problems = 0;
for (const { items } of ENDGAMES) {
  for (const x of items) {
    const valid = validateFen(x.fen);
    let chess;
    try { chess = new Chess(x.fen); } catch (e) { console.log(x.id, 'ILLEGAL', e.message); problems++; continue; }
    const other = chess.turn() === 'w' ? 'b' : 'w';
    if (!valid.ok || chess.isAttacked(chess.findPiece({ type: 'k', color: other })[0], chess.turn()) || chess.isGameOver()) {
      console.log(x.id, 'ILLEGAL or finished position'); problems++; continue;
    }
    const exact = await probe(chess);
    const sf = await analyse(x.fen);
    const sign = chess.turn() === x.side ? 1 : -1;
    const mine = sf.value * sign;
    let verdict;
    if (exact) verdict = exact.result === 'draw' ? 'draw' : exact.result === x.side ? 'win' : 'loss';
    else verdict = sf.type === 'mate' ? (mine > 0 ? 'win' : 'loss') : mine > 250 ? 'win' : mine < -250 ? 'loss' : 'draw';
    let ok = { win: verdict === 'win', draw: verdict === 'draw', survive: verdict === 'loss', mate: verdict === 'win' }[x.goal];
    if (x.goal === 'mate') ok = sf.type === 'mate' && mine > 0 && mine <= x.limit && chess.turn() === x.side;
    if (!ok) problems++;
    console.log(ok ? 'ok  ' : 'FAIL', x.id, x.goal, '→', verdict, exact ? `exact ${exact.plies}` : 'engine', sf.type, sf.value, sf.best, x.limit ? `limit ${x.limit}` : '');
  }
}
send('quit');
console.log(problems ? `${problems} problem(s)` : 'all exercises verified');
process.exit(problems ? 1 : 0);
