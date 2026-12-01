// Builds data/historical.json from Wikipedia articles about notable games (CC BY-SA 4.0).
// Only the move scores and basic facts are kept, never the commentary. A game is accepted
// only if every move replays legally and the article states the result.
//   node tools/data/build-games.cjs <scratch folder with node_modules/chess.js>
const fs = require('node:fs');
const path = require('node:path');
const { Chess } = require(require.resolve('chess.js', { paths: [process.argv[2] || process.cwd()] }));
const OUT = path.resolve(__dirname, '../../data/historical.json');
const AGENT = { 'User-Agent': 'harbs-board-data-import/1.0 (offline study tool)' };
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function wikitext(title, depth = 0) {
  const response = await fetch('https://en.wikipedia.org/w/index.php?action=raw&title=' + encodeURIComponent(title), { headers: AGENT });
  await sleep(1200);
  if (response.status === 429) { await sleep(8000); return depth < 3 ? wikitext(title, depth + 1) : ''; }
  if (!response.ok) return '';
  const text = await response.text();
  const redirect = text.match(/^#REDIRECT\s*\[\[([^\]#|]+)(#[^\]|]+)?/i);
  return redirect && depth < 3 ? wikitext(redirect[1], depth + 1) : text;
}

function section(text, name) {
  if (!name) return text;
  const lines = text.split('\n');
  const heading = /^(=+)\s*(.*?)\s*\1\s*$/;
  const start = lines.findIndex(l => heading.test(l) && l.match(heading)[2].replace(/<[^>]*>|[[\]']/g, '').trim().startsWith(name));
  if (start < 0) return '';
  const level = lines[start].match(heading)[1].length;
  let end = lines.findIndex((l, i) => i > start && heading.test(l) && l.match(heading)[1].length <= level);
  return lines.slice(start + 1, end < 0 ? undefined : end).join('\n');
}

/** Main-line moves are the bold runs ('''12. Nf3 Nc6''') in the article. */
function parse(text, players = [], knownPlies = 0) {
  const chess = new Chess();
  const clean = text
    .replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>|<!--[\s\S]*?-->/g, ' ')
    .replace(/\{\{\s*chess ?(?:AN|punc)\s*\|([^{}]*)\}\}/gi, ' $1 ')
    .replace(/&nbsp;/g, ' ').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/\{\{nowrap\|([^{}]*)\}\}/gi, '$1');
  const score = /^(1[-–]0|0[-–]1|½[-–]½|1\/2-1\/2)$/;
  const normal = s => s.replace(/–/g, '-').replace('½-½', '1/2-1/2');
  let result = null, highest = 0, end = 0;
  for (const found of clean.matchAll(/'''(.+?)'''/g)) {
    const run = found[1];
    if (result) break; // anything bold after the result belongs to the commentary
    // Usually "12. Nf3 Nc6"; sometimes Black's reply stands alone, without a number.
    const numbered = /^\s*\d+\s*\./.test(run);
    const reply = !numbered && chess.turn() === 'b' &&
      /^\s*([KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](=[QRBN])?|O-O(-O)?|0-0(-0)?)[+#!?\s]*(\{\{[^{}]*\}\}\s*)*$/.test(run);
    if (!numbered && !reply) continue;
    const before = chess.history().length;
    for (const m of run.matchAll(/(\d+)\s*\./g)) highest = Math.max(highest, +m[1]);
    const tokens = run.replace(/\{\{[^{}]*\}\}/g, ' ')
      .replace(/\d+\s*\.(\s*\.\s*\.|\s*…)?|…/g, m => ' #' + m.replace(/\s/g, '') + ' ').trim().split(/\s+/);
    let expected = true;
    for (const token of tokens) {
      if (token.startsWith('#')) {
        const number = parseInt(token.slice(1), 10);
        if (!Number.isNaN(number)) expected = number === chess.moveNumber() && (/\.\.\.|…/.test(token) ? chess.turn() === 'b' : true);
        continue;
      }
      if (score.test(token)) { result = normal(token); continue; }
      if (!expected) continue;
      const san = token.replace(/0-0-0/g, 'O-O-O').replace(/0-0/g, 'O-O').replace(/[!?]+/g, '').replace(/[.,;:]+$/, '').replace(/e\.p\.$/, '');
      if (!san) continue;
      try { chess.move(san); } catch { /* commentary move or text */ }
    }
    if (chess.history().length > before) end = found.index + found[0].length;
  }
  if (!result) {
    const stated = clean.match(/(?:^|[\s(|])(1[-–]0|0[-–]1|½[-–]½)(?=[\s)|.<}']|$)/m);
    const white = /\bWhite resign(s|ed)\b/.test(clean), black = /\bBlack resign(s|ed)\b/.test(clean);
    if (stated) result = normal(stated[1]);
    else if (white !== black) result = white ? '0-1' : '1-0';
    else {
      // "Levitsky resigned": match the surname against the two players.
      const quit = players.map(name => new RegExp(`${name.split(' ').pop()} resign(s|ed)`).test(clean));
      if (quit.length === 2 && quit[0] !== quit[1]) result = quit[0] ? '0-1' : '1-0';
    }
  }
  if (chess.isCheckmate()) {
    const mated = chess.turn() === 'w' ? '0-1' : '1-0';
    if (result && result !== mated) return null;
    result = mated;
  }
  // The highest main-line move number must have been reached, otherwise the replay broke off.
  if (!result || chess.history().length < 12 || chess.moveNumber() < highest) return null;
  if (chess.moveNumber() === highest && chess.turn() === 'w') return null;
  // Guard against a score that merely stops early: unless it ends in mate, the article must
  // report the outcome right where the last main-line move is.
  const after = clean.slice(Math.max(0, end - 150), end + 350);
  if (!chess.isCheckmate() && chess.history().length !== knownPlies && !/1[-–]0|0[-–]1|½[-–]½|resign|agreed to a draw|drawn?\b/i.test(after)) return null;
  return { moves: chess.history(), result, mate: chess.isCheckmate() };
}

const plain = s => s.replace(/\{\{[^{}]*\|([^{}|]*)\}\}/g, '$1').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/'{2,}/g, '').replace(/<ref[\s\S]*$/, '').trim();

// Hand-checked exceptions to the automatic ending test (full length in half-moves).
const KNOWN_LENGTH = { 'Levitsky versus Marshall': 46 };
// Their articles give only part of the score in bold.
const INCOMPLETE = new Set(['World Chess Championship 1972#Game 11', 'World Chess Championship 1972#Game 13']);

// Provenance the reader should know about.
const NOTES = {
  'Albert Einstein': 'Attribution to these players is unverified.',
};

async function main() {
  const list = await wikitext('List of chess games');
  const entries = [];
  for (const line of list.split('\n')) {
    const m = line.match(/^\*\s*'''(.*?):?'''\s*(.*)$/);
    if (!m) continue;
    const year = +(m[1].match(/\d{4}/) || [0])[0];
    // The leading part, up to the first sentence break outside a link, names players and venue.
    let depth = 0, cut = m[2].length;
    for (let i = 0; i < m[2].length; i++) {
      const two = m[2].slice(i, i + 2);
      if (two === '[[') depth++; else if (two === ']]') depth--;
      else if (!depth && m[2][i] === '.' && !/\b(St|[A-Z])$/.test(m[2].slice(0, i))) { cut = i; break; }
    }
    const head = m[2].slice(0, cut);
    const links = [...m[2].matchAll(/\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g)].map(x => x[1]);
    const article = links.find(t => /\bversus\b|\bvs\.?\b|Immortal|Game of the Century|, Game \d|#Game \d|McDonnell–|Opera/i.test(t));
    if (article && year) entries.push({ year, head: plain(head), article, nickname: (m[2].match(/[Kk]nown as (?:the )?"(?:\[\[(?:[^\]|]*\|)?)?([^"\]]+)/) || [])[1] });
  }
  const games = [];
  for (const entry of entries) {
    if (INCOMPLETE.has(entry.article)) continue;
    const [title, anchor] = entry.article.split('#');
    const text = section(await wikitext(title), anchor);
    const who = entry.head.match(/^(.*?)\s+(?:vs\.?|versus)\s+(.*)$/);
    const game = text && who && parse(text, [who[1].trim(), who[2].split(',')[0].trim()], KNOWN_LENGTH[entry.article]);
    if (!game || !who) { console.log('skipped:', entry.year, entry.head, '|', entry.article); continue; }
    const parts = who[2].split(',').map(s => s.trim()).filter(Boolean);
    games.push({
      white: who[1].trim(), black: parts[0], year: entry.year, event: parts.slice(1).join(', '),
      result: game.result, name: entry.nickname || '', note: NOTES[who[1].trim()] || '', source: entry.article, moves: game.moves.join(' '),
    });
    console.log('ok:', entry.year, who[1], '-', parts[0], game.result, game.moves.length);
  }
  games.sort((a, b) => a.year - b.year);
  fs.writeFileSync(OUT, '[\n' + games.map(g => JSON.stringify(g)).join(',\n') + '\n]\n');
  console.log(`${games.length} of ${entries.length} games`);
}
main().catch(e => { console.error(e); process.exit(1); });
