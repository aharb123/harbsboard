// Builds one self-contained HTML file (for sending to a phone).
//   node tools/build-single.cjs <folder containing node_modules/esbuild>
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const esbuild = require(require.resolve('esbuild', { paths: [process.argv[2] || ROOT] }));
const read = (file, encoding = 'utf8') => fs.readFileSync(path.join(ROOT, file), encoding);
// Nothing inside an inline <script> may close it early.
const inline = code => code.replace(/<\/(script)/gi, '<\\/$1');

// Datasets the app would otherwise fetch.
const data = Object.fromEntries(['data/puzzles/lichess.csv', 'data/openings.tsv', 'data/historical.json'].map(f => [f, read(f)]));

const js = esbuild.buildSync({
  entryPoints: [path.join(ROOT, 'js/main.js')], bundle: true, format: 'iife', minify: true,
  write: false, charset: 'utf8', legalComments: 'inline', logLevel: 'error',
}).outputFiles[0].text;

const css = ['vendor/chessground/chessground.base.css', 'css/board.css', 'css/app.css'].map(file =>
  esbuild.buildSync({
    entryPoints: [path.join(ROOT, file)], bundle: true, minify: true, write: false,
    charset: 'utf8', loader: { '.svg': 'dataurl' }, logLevel: 'error',
  }).outputFiles[0].text).join('\n');

// A page opened from a file cannot fetch its own blob inside a worker, so the worker
// carries the engine binary itself and answers the engine's request for it.
const engine = `
const wasm = '${read('vendor/stockfish/stockfish-19-lite-single.wasm', 'base64')}';
const source = atob('${read('vendor/stockfish/stockfish-19-lite-single.js', 'base64')}');
const prelude = \`{
const data = Uint8Array.from(atob('\${wasm}'), c => c.charCodeAt(0));
const original = self.fetch;
self.fetch = (target, options) => String(target).includes('harb.wasm')
  ? Promise.resolve(new Response(data, { headers: { 'Content-Type': 'application/wasm' } }))
  : original(target, options);
}\`;
const code = Uint8Array.from(source, c => c.charCodeAt(0));
globalThis.HARB_ENGINE_URL = URL.createObjectURL(new Blob([prelude, '\\n;\\n', code], { type: 'text/javascript' })) + '#harb.wasm,worker';
`;

const licences = ['LICENSES.txt', 'data/openings-CC0.txt', 'vendor/chess.js/LICENSE', 'vendor/chessground/LICENSE', 'vendor/stockfish/Copying.txt']
  .map(f => read(f)).join('\n\n----\n\n').replace(/--+>/g, '—>');

let html = read('index.html')
  .replace(/<link [^>]*>\r?\n/g, '')
  .replace(/<script type="module"[^>]*><\/script>\r?\n/, '')
  .replace('<a href="LICENSES.txt">Open-source licences</a>', 'Open-source licences are included at the end of this file.');
html = html.replace('</head>', () => `<style>${css}</style>\n</head>`)
  .replace('</body>', () => `<script>globalThis.HARB_DATA = ${inline(JSON.stringify(data))};</script>\n<script>{${inline(engine)}}</script>\n<script>${inline(js)}</script>\n<!--\n${licences}\n-->\n</body>`);

fs.mkdirSync(path.join(ROOT, 'dist'), { recursive: true });
const out = path.join(ROOT, 'dist', 'Harbs-Board-2.html');
fs.writeFileSync(out, html);
console.log(out, (html.length / 1048576).toFixed(2) + ' MB');
