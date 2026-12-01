// The only module that talks to Chessground. It draws what it is told and reports
// move attempts; it holds no rules of its own.
import { Chessground } from '../../vendor/chessground/chessground.min.js';

const colorName = c => (c === 'w' ? 'white' : 'black');
const PROMOTIONS = ['q', 'n', 'r', 'b'];
const ROLE = { q: 'queen', n: 'knight', r: 'rook', b: 'bishop' };

export class BoardView {
  /**
   * @param {HTMLElement} element  Chessground mount point
   * @param {HTMLElement} promoLayer  overlay for the promotion picker
   * @param {object} hooks  {onMove({from,to,promotion}) -> boolean, onRefresh()}
   */
  constructor(element, promoLayer, hooks) {
    this.promoLayer = promoLayer;
    this.hooks = hooks;
    this.autoQueen = false;
    this.game = null;
    this.lastFen = null;
    this.marks = [];
    this.element = element;
    this.editing = false;
    this.placeTool = null;
    this.veil = null;
    this.cg = Chessground(element, {
      coordinates: true,
      autoCastle: true,
      blockTouchScroll: true,
      addPieceZIndex: false,
      highlight: { lastMove: true, check: true },
      animation: { enabled: !matchMedia('(prefers-reduced-motion: reduce)').matches, duration: 200 },
      draggable: { enabled: true, showGhost: true },
      selectable: { enabled: true },
      movable: { free: false, color: undefined, showDests: true, events: { after: (from, to) => this._attempt(from, to) } },
      premovable: { enabled: true, showDests: true, castle: true },
      drawable: { enabled: true, visible: true },
      events: {
        select: key => this.hooks.onSelect?.(key),
        change: () => { if (this.editing) this.hooks.onEdit?.(this.cg.getFen()); },
      },
    });
    // Chessground moves piece elements by style, so re-apply blindfold hiding then.
    new MutationObserver(() => { this._shadeSquares(); this._applyVeil(); })
      .observe(element, { subtree: true, childList: true, attributes: true, attributeFilter: ['style'] });
    // Editor placement tools take the touch before Chessground sees it.
    for (const type of ['touchstart', 'mousedown']) {
      element.parentElement.addEventListener(type, e => this._place(e), { capture: true, passive: false });
    }
    promoLayer.addEventListener('pointerdown', e => {
      if (e.target === promoLayer) { e.preventDefault(); this.closePromotion(); this.hooks.onRefresh(); }
    });
  }

  /** Legal destinations in Chessground's format, including "king onto rook" castling. */
  _dests(moves) {
    const dests = new Map();
    const add = (from, to) => (dests.get(from) || dests.set(from, []).get(from)).push(to);
    this.castleAlias = new Map();
    for (const m of moves) {
      if (!dests.get(m.from)?.includes(m.to)) add(m.from, m.to);
      const side = m.san.startsWith('O-O-O') ? 'a' : m.san.startsWith('O-O') ? 'h' : null;
      if (side) {
        const rook = side + m.from[1];
        add(m.from, rook);
        this.castleAlias.set(m.from + rook, m.to);
      }
    }
    return dests;
  }

  /**
   * @param {object} view
   * @param {import('../core/game.js').Game} view.game
   * @param {'w'|'b'} view.orientation
   * @param {'w'|'b'|null} view.movable  colour the user may move now
   * @param {boolean} view.premove       user may queue a move while waiting
   */
  render({ game, orientation, movable, premove = false }) {
    this.game = game;
    this.editing = false;
    this.placeTool = null;
    const fen = game.fen();
    const last = game.lastMove();
    const changed = fen !== this.lastFen;
    if (changed) {
      this.closePromotion();
      this.cg.selectSquare(null);
      this.cg.setShapes([]);
      this.marks = [];
    }
    this.lastFen = fen;
    const canMoveNow = movable === game.turn;
    this.cg.set({
      fen,
      orientation: colorName(orientation),
      turnColor: colorName(game.turn),
      check: game.chess.isCheck() ? colorName(game.turn) : false,
      lastMove: last ? [last.from, last.to] : undefined,
      draggable: { deleteOnDropOff: false },
      movable: {
        free: false,
        color: movable && (canMoveNow || premove) ? colorName(movable) : undefined,
        dests: canMoveNow ? this._dests(game.legalMoves()) : new Map(),
      },
      premovable: { enabled: premove },
      highlight: { custom: new Map(this.marks.map(k => [k, 'mark'])) },
    });
    if (!movable) this.cg.cancelPremove();
  }

  /** Position editor: free placement, no rules. */
  edit({ placement, orientation }) {
    this.closePromotion();
    this.editing = false; // configuring must not report a change
    this.lastFen = null;
    this.cg.cancelPremove();
    this.cg.selectSquare(null);
    this.cg.setShapes([]);
    this.cg.setAutoShapes([]);
    this.cg.set({
      fen: placement, orientation: colorName(orientation), turnColor: 'white', check: false, lastMove: undefined,
      movable: { free: true, color: 'both', dests: new Map() }, premovable: { enabled: false },
      draggable: { deleteOnDropOff: true }, highlight: { custom: new Map() },
    });
    this.editing = true;
  }

  /** tool: null to move pieces, 'erase', or {role, color}. */
  setPlaceTool(tool) { this.placeTool = tool; this.cg.selectSquare(null); }

  _place(event) {
    if (!this.editing || !this.placeTool) return;
    event.preventDefault();
    event.stopPropagation();
    const point = event.touches?.[0] || event;
    const key = this.cg.getKeyAtDomPos([point.clientX, point.clientY]);
    if (!key) return;
    const piece = this.placeTool === 'erase' ? undefined : { ...this.placeTool };
    this.cg.setPieces(new Map([[key, piece]]));
    this.hooks.onEdit?.(this.cg.getFen());
  }

  /** hidden: (square, {color, role}) => boolean, or null to show everything. */
  setVeil(hidden) { this.veil = hidden; this._applyVeil(); }

  /** Tag square elements light/dark so the move dots can be tinted like the original board. */
  _shadeSquares() {
    for (const node of this.element.querySelectorAll('cg-board square')) {
      const key = node.cgKey;
      if (!key) continue;
      const shade = (key.charCodeAt(0) - 97 + Number(key[1])) % 2 === 0 ? 'l' : 'd';
      if (node.dataset.sh !== shade) node.dataset.sh = shade;
    }
  }

  _applyVeil() {
    for (const node of this.element.querySelectorAll('cg-board piece')) {
      const key = node.cgKey;
      const [color, role] = String(node.cgPiece || '').split(' ');
      const hide = Boolean(this.veil && color && this.veil(key, { color, role }));
      if (node.classList.contains('veiled') !== hide) node.classList.toggle('veiled', hide);
    }
  }

  playPremove() { this.cg.playPremove(); }
  cancelPremove() { this.cg.cancelPremove(); }
  select(square) { this.cg.selectSquare(null); this.cg.selectSquare(square); }

  /** arrows: [{from, to, color}] with Chessground brush names. */
  setArrows(arrows) {
    this.cg.setAutoShapes(arrows.map(a => ({ orig: a.from, dest: a.to, brush: a.color || 'green' })));
  }

  setMarks(squares) {
    this.marks = squares.slice();
    this.cg.set({ highlight: { custom: new Map(this.marks.map(k => [k, 'mark'])) } });
    this.cg.redrawAll();
  }

  setOptions({ showDests, coordinates, autoQueen }) {
    this.autoQueen = autoQueen;
    const redraw = coordinates !== this.cg.state.coordinates;
    this.cg.set({ coordinates, movable: { showDests }, premovable: { showDests } });
    if (redraw) this.cg.redrawAll();
  }

  _attempt(from, to) {
    if (this.editing) return;
    to = this.castleAlias?.get(from + to) || to;
    // Chessground may fire while a queued premove is no longer legal.
    if (!this.game.legalMoves(from).some(m => m.to === to)) return this.hooks.onRefresh();
    if (this.game.needsPromotion(from, to)) {
      if (this.autoQueen) return this._submit({ from, to, promotion: 'q' });
      return this._openPromotion(from, to);
    }
    this._submit({ from, to });
  }

  _submit(move) {
    if (!this.hooks.onMove(move)) {
      this.lastFen = null; // snap the pieces back
      this.hooks.onRefresh();
    }
  }

  _openPromotion(from, to) {
    const color = colorName(this.game.turn);
    const asWhite = this.cg.state.orientation === 'white';
    const file = to.charCodeAt(0) - 97;
    const column = asWhite ? file : 7 - file;
    const fromTop = (to[1] === '8') === asWhite;
    const box = document.createElement('div');
    box.className = `promo-column col-${column} ${fromTop ? 'from-top' : 'from-bottom'}`;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Choose promotion piece');
    for (const piece of PROMOTIONS) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `promo-choice ${ROLE[piece]} ${color}`;
      button.dataset.piece = piece;
      button.setAttribute('aria-label', ROLE[piece]);
      button.addEventListener('click', () => { this.closePromotion(); this._submit({ from, to, promotion: piece }); });
      box.append(button);
    }
    this.promoLayer.replaceChildren(box);
    this.promoLayer.hidden = false;
    box.firstChild.focus();
  }

  get promoting() { return !this.promoLayer.hidden; }

  closePromotion() {
    if (this.promoLayer.hidden) return;
    this.promoLayer.hidden = true;
    this.promoLayer.replaceChildren();
    this.lastFen = null;
  }
}
