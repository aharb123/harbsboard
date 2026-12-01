// A scripted line the user has to reproduce: opening quizzes, repertoire drills and
// puzzles. Progress is always game.moves.length, so it cannot drift from the board.
import { parseUci, toUci } from './game.js';

export class LineSession {
  /**
   * @param {object} o
   * @param {import('./game.js').Game} o.game
   * @param {string} o.startFen
   * @param {string[]} o.line        UCI moves
   * @param {'w'|'b'} o.userColor
   * @param {string[]} [o.alt]       other first moves that also solve it
   * @param {(move, index) => any} [o.known]  truthy if a different move is acceptable
   *                                  knowledge (book/repertoire) but not this line
   * @param {(event: string, info: object) => void} o.onEvent
   *        'correct' | 'wrong' | 'known' | 'reply' | 'done' | 'revealed'
   */
  constructor({ game, startFen, line, userColor, alt = [], known, onEvent }) {
    Object.assign(this, { game, startFen, line, userColor, alt, known, onEvent });
    this.finished = false;
    this.revealing = false;
    this.timer = 0;
  }

  start() {
    this.game.reset(this.startFen);
    this._scheduleReply(450);
  }

  /** Continue a saved run from the moves already made. */
  resume(count) {
    this.game.reset(this.startFen);
    for (const uci of this.line.slice(0, count)) this.game.move(parseUci(uci));
    if (this.game.moves.length >= this.line.length) this.finished = true;
    else this._scheduleReply(450);
  }

  /** The user may move only at the live position, on their turn. */
  get awaitingUser() {
    return !this.finished && !this.revealing && this.game.atTip && this.game.turn === this.userColor;
  }

  expected() { return this.line[this.game.moves.length]; }

  attempt(input) {
    if (!this.awaitingUser) return false;
    const move = this.game.preview(input);
    if (!move) return false;
    const index = this.game.moves.length;
    const uci = toUci(move);
    const info = { index, uci, expected: this.expected(), fen: this.game.fen() };
    const exact = uci === info.expected;
    // Any move that mates is as good as the listed mate; listed alternatives also count.
    const expectedMates = !exact && this.game.preview(parseUci(info.expected))?.san.endsWith('#');
    const accepted = !exact && ((expectedMates && move.san.endsWith('#')) || (index === 0 && this.alt.includes(uci)));
    if (!exact && !accepted) {
      const found = this.known?.(move, index);
      this.onEvent(found ? 'known' : 'wrong', { ...info, found });
      return false;
    }
    this.game.move(input);
    if (accepted || this.game.moves.length >= this.line.length) this._finish('done', info);
    else { this.onEvent('correct', info); this._scheduleReply(500); }
    return true;
  }

  _scheduleReply(delay) {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      if (this.finished || this.revealing) return;
      this.game.goTo(this.game.moves.length);
      const next = this.expected();
      if (!next || this.game.turn === this.userColor) return;
      this.game.move(parseUci(next));
      if (this.game.moves.length >= this.line.length) this._finish('done', {});
      else this.onEvent('reply', {});
    }, delay);
  }

  /** Play out the rest of the line one move at a time. */
  reveal() {
    if (this.finished || this.revealing) return;
    clearTimeout(this.timer);
    this.revealing = true;
    this.game.goTo(this.game.moves.length);
    const step = () => {
      const next = this.expected();
      if (next) this.game.move(parseUci(next));
      if (this.expected()) this.timer = setTimeout(step, 420);
      else { this.revealing = false; this._finish('revealed', {}); }
    };
    step();
  }

  _finish(event, info) {
    this.finished = true;
    clearTimeout(this.timer);
    this.onEvent(event, info);
  }

  cancel() {
    this.finished = true;
    this.revealing = false;
    clearTimeout(this.timer);
  }
}
