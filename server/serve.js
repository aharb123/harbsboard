// Minimal static server for Harb's Board. No dependencies.
//   node server/serve.js            this computer only: http://localhost:8123
//   node server/serve.js --lan      also reachable from phones on the same Wi-Fi
//   --open   open the browser       PORT=9000 to change the port
// With --lan, HTTPS is added on PORT+1 if certificates exist (see server/make-cert.js).
const http = require('node:http');
const https = require('node:https');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const { exec } = require('node:child_process');
const { CERT_DIR } = require('./cert-dir');

const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT) || 8123;
const lan = process.argv.includes('--lan');
// Only these are served; backups, certificates and tools stay private.
const PUBLIC_DIRS = ['css', 'js', 'data', 'vendor', 'pieces', 'icons'];
const PUBLIC_FILES = ['index.html', 'manifest.webmanifest', 'LICENSES.txt'];
const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.webmanifest': 'application/manifest+json', '.wasm': 'application/wasm', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.txt': 'text/plain', '.md': 'text/plain', '.csv': 'text/csv', '.tsv': 'text/tab-separated-values',
};
const HEADERS = {
  // The browser itself blocks any request that would leave this server.
  'Content-Security-Policy': "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; worker-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Cache-Control': 'no-cache',
};

function walk(dir) {
  return fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap(entry =>
    entry.isDirectory() ? walk(`${dir}/${entry.name}`) : [`${dir}/${entry.name}`]);
}

/** The service worker gets the current file list and a version derived from file contents. */
function serviceWorker() {
  const files = [...PUBLIC_FILES, ...PUBLIC_DIRS.flatMap(walk)].filter(f => !f.endsWith('.md') && !f.endsWith('package.json'));
  const hash = crypto.createHash('sha1');
  for (const file of files) hash.update(file).update(fs.readFileSync(path.join(ROOT, file)));
  const template = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  return template
    .replace("'__VERSION__'", JSON.stringify(hash.digest('hex').slice(0, 12)))
    .replace("['__FILES__']", JSON.stringify(['./', ...files]));
}

function handle(request, response) {
  const send = (status, type, body) => {
    response.writeHead(status, { ...HEADERS, 'Content-Type': type });
    response.end(request.method === 'HEAD' ? undefined : body);
  };
  if (!['GET', 'HEAD'].includes(request.method)) return send(405, 'text/plain', 'Method not allowed');
  let name;
  try { name = decodeURIComponent(new URL(request.url, 'http://x').pathname).slice(1) || 'index.html'; }
  catch { return send(400, 'text/plain', 'Bad request'); }
  try {
    if (name === 'sw.js') return send(200, 'text/javascript', serviceWorker());
    // The public certificate only (never the private keys), for installing on a phone.
    if (name === 'harbs-board-ca.crt') return send(200, 'application/x-x509-ca-cert', fs.readFileSync(path.join(CERT_DIR, 'ca.crt')));
    const normal = path.posix.normalize(name);
    const allowed = normal === name && !name.includes('\\') && !name.includes('\0') &&
      (PUBLIC_FILES.includes(name) || PUBLIC_DIRS.includes(name.split('/')[0]));
    if (!allowed) return send(404, 'text/plain', 'Not found');
    const body = fs.readFileSync(path.join(ROOT, name));
    send(200, TYPES[path.extname(name)] || 'application/octet-stream', body);
  } catch {
    send(404, 'text/plain', 'Not found');
  }
}

const host = lan ? '0.0.0.0' : '127.0.0.1';
const addresses = Object.values(os.networkInterfaces()).flat()
  .filter(a => a && a.family === 'IPv4' && !a.internal).map(a => a.address);

http.createServer(handle).on('error', error => {
  console.error(error.code === 'EADDRINUSE' ? `Port ${PORT} is in use. Set PORT to another number.` : error.message);
  process.exit(1);
}).listen(PORT, host, () => {
  console.log(`Harb's Board:  http://localhost:${PORT}`);
  if (lan) for (const a of addresses) console.log(`On your Wi-Fi: http://${a}:${PORT}`);
  if (process.argv.includes('--open')) {
    const command = process.platform === 'win32' ? 'start ""' : process.platform === 'darwin' ? 'open' : 'xdg-open';
    exec(`${command} http://localhost:${PORT}`);
  }
});

const key = path.join(CERT_DIR, 'server.key');
const cert = path.join(CERT_DIR, 'server.crt');
if (lan && fs.existsSync(key) && fs.existsSync(cert)) {
  https.createServer({ key: fs.readFileSync(key), cert: fs.readFileSync(cert) }, handle)
    .on('error', error => console.error('HTTPS not started:', error.message))
    .listen(PORT + 1, host, () => {
      for (const a of addresses) console.log(`Phone offline: https://${a}:${PORT + 1}`);
    });
}
