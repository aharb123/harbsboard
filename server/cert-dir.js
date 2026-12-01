// Certificates live outside the project so private keys are never synced or served.
const path = require('node:path');
const os = require('node:os');

exports.CERT_DIR = path.join(process.env.LOCALAPPDATA || path.join(os.homedir(), '.local', 'share'), 'harbs-board', 'certs');
