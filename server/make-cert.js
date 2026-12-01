// Optional: creates a private certificate so phones can keep an offline copy (needs HTTPS).
// Re-run it if this computer's Wi-Fi address changes; the installed certificate stays valid.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { CERT_DIR } = require('./cert-dir');

const openssl = [
  'openssl',
  'C:/Program Files/Git/usr/bin/openssl.exe',
  'C:/Program Files/Git/mingw64/bin/openssl.exe',
].find(candidate => {
  try { execFileSync(candidate, ['version'], { stdio: 'ignore' }); return true; } catch { return false; }
});
if (!openssl) { console.error('OpenSSL was not found. Install Git for Windows, then run this again.'); process.exit(1); }

const addresses = Object.values(os.networkInterfaces()).flat()
  .filter(a => a && a.family === 'IPv4' && !a.internal && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address))
  .map(a => a.address);

fs.mkdirSync(CERT_DIR, { recursive: true });
const file = name => path.join(CERT_DIR, name);
const run = args => execFileSync(openssl, args, { stdio: 'pipe' });

if (!fs.existsSync(file('ca.crt'))) {
  // The authority is restricted to private network addresses: it cannot vouch for public sites.
  fs.writeFileSync(file('ca.cnf'), `[req]
distinguished_name = dn
x509_extensions = ext
prompt = no
[dn]
CN = Harbs Board local authority
[ext]
basicConstraints = critical, CA:TRUE, pathlen:0
keyUsage = critical, keyCertSign, cRLSign
subjectKeyIdentifier = hash
nameConstraints = critical, permitted;IP:10.0.0.0/255.0.0.0, permitted;IP:172.16.0.0/255.240.0.0, permitted;IP:192.168.0.0/255.255.0.0, permitted;IP:127.0.0.0/255.0.0.0, permitted;DNS:localhost
`);
  run(['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '3650', '-config', file('ca.cnf'), '-keyout', file('ca.key'), '-out', file('ca.crt')]);
}

fs.writeFileSync(file('server.cnf'), `basicConstraints = CA:FALSE
keyUsage = critical, digitalSignature, keyEncipherment
extendedKeyUsage = serverAuth
subjectAltName = DNS:localhost, IP:127.0.0.1${addresses.map(a => `, IP:${a}`).join('')}
`);
run(['req', '-newkey', 'rsa:2048', '-nodes', '-subj', '/CN=localhost', '-keyout', file('server.key'), '-out', file('server.csr')]);
run(['x509', '-req', '-in', file('server.csr'), '-CA', file('ca.crt'), '-CAkey', file('ca.key'), '-CAcreateserial', '-days', '390', '-extfile', file('server.cnf'), '-out', file('server.crt')]);

console.log(`Certificates written to ${CERT_DIR}`);
console.log(`Addresses covered: ${addresses.join(', ') || 'none found'}`);
console.log('Next: node server/serve.js --lan   (phone steps are in README.md)');
