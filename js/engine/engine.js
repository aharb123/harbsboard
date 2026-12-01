// UCI client for Stockfish (single-threaded WebAssembly) running in a Web Worker.
// One search runs at a time; a newer request stops the older one, which resolves to null.

// The single-file build supplies its own in-memory address (tools/build-single.cjs).
const ENGINE_URL = globalThis.HARB_ENGINE_URL
  ?? new URL('../../vendor/stockfish/stockfish-19-lite-single.js', import.meta.url);

export const LEVELS = [
  { skill: 0, depth: 1, random: 0.5 },
  { skill: 0, depth: 2, random: 0.25 },
  { skill: 1, depth: 3, random: 0.1 },
  { skill: 4, depth: 5 },
  { skill: 7, depth: 7 },
  { skill: 11, depth: 10 },
  { skill: 15, movetime: 700 },
  { skill: 20, movetime: 1500 },
];

export class Engine {
  constructor(onStatus = () => {}) {
    this.onStatus = onStatus;
    this.worker = null;
    this.ready = false;
    this.active = null;
    this.pending = null;
    this.failed = false;
  }

  /** The worker starts on first use so the board appears immediately. */
  start() {
    if (this.worker || this.failed) return;
    try {
      this.worker = new Worker(ENGINE_URL);
    } catch (error) {
      return this._fail(error);
    }
    this.onStatus('loading');
    this.worker.onmessage = e => this._onLine(String(e.data));
    this.worker.onerror = e => this._fail(e);
    this.bootTimer = setTimeout(() => this._fail(new Error('Engine start timed out')), 30000);
    this._send('uci');
  }

  _fail(error) {
    console.error('Stockfish failed:', error?.message || error);
    clearTimeout(this.bootTimer);
    this.failed = true;
    this.ready = false;
    this.worker?.terminate();
    this.worker = null;
    this.active?.resolve(null);
    this.pending?.resolve(null);
    this.active = this.pending = null;
    this.onStatus('error');
  }

  _send(command) { this.worker?.postMessage(command); }

  /**
   * @returns {Promise<null | {best: string, info: object|null}>}
   */
  search({ fen, moves = [], depth, movetime, skill = 20, onInfo }) {
    this.start();
    if (this.failed) return Promise.resolve(null);
    return new Promise(resolve => {
      this.pending?.resolve(null);
      this.pending = { fen, moves, depth, movetime, skill, onInfo, resolve, info: null, cancelled: false };
      if (this.active) this._cancelActive();
      else this._next();
    });
  }

  stop() {
    this.pending?.resolve(null);
    this.pending = null;
    if (this.active) this._cancelActive();
  }

  _cancelActive() {
    if (this.active.cancelled) return;
    this.active.cancelled = true;
    this._send('stop');
  }

  _next() {
    if (!this.ready || this.active || !this.pending) return;
    const job = this.active = this.pending;
    this.pending = null;
    this._send(`setoption name Skill Level value ${job.skill}`);
    this._send(`position fen ${job.fen}${job.moves.length ? ' moves ' + job.moves.join(' ') : ''}`);
    const limits = [job.depth && `depth ${job.depth}`, job.movetime && `movetime ${job.movetime}`].filter(Boolean);
    this._send(`go ${limits.join(' ') || 'depth 14'}`);
  }

  _onLine(line) {
    if (line === 'uciok') {
      this._send('setoption name Hash value 16');
      this._send('isready');
    } else if (line === 'readyok' && !this.ready) {
      clearTimeout(this.bootTimer);
      this.ready = true;
      this.onStatus('ready');
      this._next();
    } else if (line.startsWith('info ') && this.active && !this.active.cancelled) {
      const info = parseInfo(line);
      if (info) { this.active.info = info; this.active.onInfo?.(info); }
    } else if (line.startsWith('bestmove')) {
      const job = this.active;
      this.active = null;
      if (job) {
        const best = line.split(/\s+/)[1];
        job.resolve(job.cancelled || !best || best === '(none)' ? null : { best, info: job.info });
      }
      this._next();
    }
  }
}

/** Score is from the side to move. */
function parseInfo(line) {
  const m = line.match(/\bdepth (\d+)\b.*?\bscore (cp|mate) (-?\d+)(?! (?:lower|upper)bound).*?\bpv (.+)$/);
  if (!m) return null;
  return { depth: +m[1], type: m[2], value: +m[3], pv: m[4].trim().split(/\s+/) };
}
