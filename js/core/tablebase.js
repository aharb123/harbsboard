// Exact results for king + one piece against a lone king (queen, rook or pawn), computed
// on the device by retrograde analysis. The side with the extra piece is "strong" and
// is stored as White; positions where Black is strong are mirrored.
// Values: 0 = draw or illegal, otherwise plies-to-goal + 1, where the goal is mate (or,
// for pawn endings, a promotion that keeps the win).

const SIZE = 64 * 64 * 64 * 2;
const index = (wk, bk, p, side) => ((((wk << 6) | bk) << 6 | p) << 1) | side; // side 0 = strong to move
const file = s => s & 7;
const rank = s => s >> 3;
const adjacent = (a, b) => Math.max(Math.abs(file(a) - file(b)), Math.abs(rank(a) - rank(b))) === 1;
const KING = Array.from({ length: 64 }, (_, s) => Array.from({ length: 64 }, (_, t) => t).filter(t => adjacent(s, t)));
const DIRS = { r: [[1, 0], [-1, 0], [0, 1], [0, -1]] };
DIRS.q = [...DIRS.r, [1, 1], [1, -1], [-1, 1], [-1, -1]];

function attacks(piece, from, target, blocker) {
  if (piece === 'p') return rank(target) === rank(from) + 1 && Math.abs(file(target) - file(from)) === 1;
  for (const [df, dr] of DIRS[piece]) {
    let f = file(from) + df, r = rank(from) + dr;
    while (f >= 0 && f < 8 && r >= 0 && r < 8) {
      const s = r * 8 + f;
      if (s === target) return true;
      if (s === blocker) break;
      f += df; r += dr;
    }
  }
  return false;
}

function pieceMoves(piece, from, wk, bk) {
  const out = [];
  for (const [df, dr] of DIRS[piece]) {
    let f = file(from) + df, r = rank(from) + dr;
    while (f >= 0 && f < 8 && r >= 0 && r < 8) {
      const s = r * 8 + f;
      if (s === wk || s === bk) break;
      out.push(s);
      f += df; r += dr;
    }
  }
  return out;
}

function legal(piece, wk, bk, p, side) {
  if (wk === bk || wk === p || bk === p || adjacent(wk, bk)) return false;
  if (piece === 'p' && (rank(p) === 0 || rank(p) === 7)) return false;
  // With the strong side to move, the lone king cannot already be in check.
  return !(side === 0 && attacks(piece, p, bk, wk));
}

/** Weak king moves: returns successor squares, or -1 for capturing the piece. */
function weakMoves(piece, wk, bk, p) {
  const out = [];
  for (const to of KING[bk]) {
    if (to === wk || adjacent(to, wk)) continue;
    if (to === p) out.push(-1);
    else if (!attacks(piece, p, to, wk)) out.push(to);
  }
  return out;
}

const tables = {};
const pause = () => new Promise(r => setTimeout(r));

async function build(piece) {
  const ILLEGAL = 255;
  const value = new Uint8Array(SIZE);
  const promotions = piece === 'p' ? [await table('q'), await table('r')] : null;
  // First mark impossible positions and the checkmates.
  for (let wk = 0; wk < 64; wk++) {
    for (let bk = 0; bk < 64; bk++) {
      for (let p = 0; p < 64; p++) {
        for (let side = 0; side < 2; side++) {
          const i = index(wk, bk, p, side);
          if (!legal(piece, wk, bk, p, side)) value[i] = ILLEGAL;
          else if (side === 1 && attacks(piece, p, bk, wk) && !weakMoves(piece, wk, bk, p).length) value[i] = 1;
        }
      }
    }
    if (wk % 16 === 15) await pause();
  }
  for (let ply = 1; ply < 250; ply++) {
    let changed = false;
    const strongTurn = ply % 2 === 1; // odd: strong side wins in `ply`; even: lone king loses
    for (let wk = 0; wk < 64; wk++) {
      for (let bk = 0; bk < 64; bk++) {
        for (let p = 0; p < 64; p++) {
          const i = index(wk, bk, p, strongTurn ? 0 : 1);
          if (value[i]) continue;
          if (strongTurn) {
            // Wins in `ply` if some move reaches a loss in ply-1 (stored as `ply`).
            let win = false;
            for (const to of KING[wk]) {
              if (to === p || to === bk || adjacent(to, bk)) continue;
              if (value[index(to, bk, p, 1)] === ply) { win = true; break; }
            }
            if (!win && piece !== 'p') {
              for (const to of pieceMoves(piece, p, wk, bk)) {
                if (value[index(wk, bk, to, 1)] === ply) { win = true; break; }
              }
            }
            if (!win && piece === 'p') {
              const one = p + 8;
              if (one !== wk && one !== bk) {
                if (rank(one) === 7) {
                  // A promotion ends this table when a queen or rook still wins.
                  if (ply === 1 && promotions.some(t => t[index(wk, bk, one, 1)])) win = true;
                } else {
                  if (value[index(wk, bk, one, 1)] === ply) win = true;
                  const two = p + 16;
                  if (!win && rank(p) === 1 && two !== wk && two !== bk && value[index(wk, bk, two, 1)] === ply) win = true;
                }
              }
            }
            if (win) { value[i] = ply + 1; changed = true; }
          } else {
            // Lost if every move reaches a known win for the strong side.
            const moves = weakMoves(piece, wk, bk, p);
            if (!moves.length) continue; // stalemate (mates were marked above)
            let worst = 0;
            for (const to of moves) {
              const v = to < 0 ? 0 : value[index(wk, to, p, 0)];
              if (!v || v > ply) { worst = 0; break; }
              if (v > worst) worst = v;
            }
            if (worst) { value[i] = worst + 1; changed = true; }
          }
        }
      }
      if (wk % 16 === 15) await pause();
    }
    // Pawn wins can start late, so do not stop at the first quiet ply.
    if (!changed && ply > (piece === 'p' ? 60 : 4)) break;
  }
  for (let i = 0; i < SIZE; i++) if (value[i] === ILLEGAL) value[i] = 0;
  return value;
}

function table(piece) {
  tables[piece] ||= build(piece);
  return tables[piece];
}

const square = name => (Number(name[1]) - 1) * 8 + name.charCodeAt(0) - 97;

/** Describes a chess.js position if it is covered, else null. */
function describe(chess) {
  const pieces = [];
  for (const row of chess.board()) for (const x of row) if (x) pieces.push(x);
  if (pieces.length !== 3) return null;
  const extra = pieces.find(x => x.type !== 'k');
  if (!extra || !'qrp'.includes(extra.type)) return null;
  const strong = extra.color;
  const flip = s => (strong === 'w' ? s : s ^ 56);
  const king = color => flip(square(pieces.find(x => x.type === 'k' && x.color === color).square));
  return {
    piece: extra.type, strong,
    i: index(king(strong), king(strong === 'w' ? 'b' : 'w'), flip(square(extra.square)), chess.turn() === strong ? 0 : 1),
  };
}

/**
 * @returns {Promise<null | {result: 'w'|'b'|'draw', plies: number}>}
 * null when the position is not covered. `plies` counts to mate, or to promotion.
 */
export async function probe(chess) {
  if (chess.isCheckmate()) return { result: chess.turn() === 'w' ? 'b' : 'w', plies: 0 };
  const info = describe(chess);
  if (!info) {
    return chess.isStalemate() || chess.isInsufficientMaterial() ? { result: 'draw', plies: 0 } : null;
  }
  const value = (await table(info.piece))[info.i];
  return value ? { result: info.strong, plies: value - 1 } : { result: 'draw', plies: 0 };
}

/**
 * Perfect move for the side to move: fastest win, otherwise draw, otherwise the
 * longest resistance. Returns a chess.js verbose move, or null if not covered.
 */
export async function bestMove(chess) {
  if (!describe(chess)) return null;
  const me = chess.turn();
  let best = null, bestScore = -Infinity;
  for (const move of chess.moves({ verbose: true })) {
    chess.move(move.san);
    const after = await probe(chess);
    chess.undo();
    if (!after) continue;
    // Promoting is progress in its own right: prefer it among equal wins.
    let score = after.result === 'draw' ? 0
      : after.result === me ? 10000 - after.plies + (move.promotion === 'q' ? 600 : move.promotion ? 500 : 0)
        : -10000 + after.plies;
    if (move.captured && after.result === 'draw') score += 1;
    if (score > bestScore) { bestScore = score; best = move; }
  }
  return best;
}
