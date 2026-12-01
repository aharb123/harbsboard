// Application controller: owns the game, board and engine, runs one "mode" at a time
// and offers the services that feature modules build on.
//
// A mode is a plain object:
//   kind          'study' | 'quiz' | 'puzzle' | ...
//   exercise      true while engine help and the practice opponent must stay out
//   session       optional LineSession (controls who may move)
//   movable()     colour the user may move ('w' | 'b' | null); omit for normal rules
//   opponentTurn(), reply()   an opponent supplied by the mode
//   card()        {kind, title, body: Node[], actions: Node[]}
//   changed(info) called after every game change
//   snapshot()    serialisable state for resuming a session
//   cancel()      release timers
//   editor        true when the board is being edited rather than played
import { Game, parseUci, toUci, START_FEN } from './core/game.js';
import { BoardView } from './board/board.js';
import { playMoveSound, setSoundEnabled, unlockSound } from './board/sound.js';
import { Engine, LEVELS } from './engine/engine.js';
import { openingBook, positionKey } from './data.js';
import { $, el, toast, load, save } from './ui/dom.js';
import { renderMoveList, renderPlayers } from './ui/views.js';

export function createApp() {
  const settings = {
    theme: 'blue', pieces: 'staunty', sound: true, dests: true, coords: true, autoQueen: false,
    opponent: false, color: 'w', level: 3, hint: false, evaluation: false,
    ...load('harb.settings', {}),
  };
  const game = new Game();
  const restorers = new Map();
  const listeners = new Set();
  let orientation = 'w';
  let mode = null;
  let thinking = false;
  let searchToken = 0;
  let engineState = 'idle';
  let engineArrow = false;
  let book = null;
  let restoring = false;

  const engine = new Engine(state => {
    engineState = state;
    if (state === 'error') { thinking = false; toast('Engine could not start on this device', 'error'); }
    renderStatus();
  });
  const board = new BoardView($('board'), $('promotion'), {
    onMove: userMove,
    onRefresh: () => render(),
    onSelect: key => app.boardSelect?.(key),
    onEdit: placement => mode?.edited?.(placement),
  });

  const app = {
    game, board, engine, settings, el, toast,
    get mode() { return mode; },
    get orientation() { return orientation; },
    set orientation(value) { orientation = value; },
    boardSelect: null,
  };

  const persist = () => save('harb.settings', settings);
  const sessionLive = () => Boolean(mode?.session && !mode.session.finished);
  const exerciseActive = () => Boolean(mode?.exercise && (!mode.session || !mode.session.finished));
  const opponentActive = () => settings.opponent && !mode?.exercise && !mode?.editor;

  // ── Moves ──────────────────────────────────────────────────────────────────
  function userMove(move) {
    if (mode?.session && !mode.session.finished) return mode.session.attempt(move);
    return Boolean(game.move(move));
  }

  function movableColor() {
    if (mode?.movable) return mode.movable();
    if (mode?.session && !mode.session.finished) {
      return game.atTip && !mode.session.revealing ? mode.session.userColor : null;
    }
    if (game.status().over) return null;
    if (opponentActive() && game.atTip) return settings.color;
    return game.turn;
  }

  // ── Rendering ──────────────────────────────────────────────────────────────
  function render() {
    if (restoring) return;
    if (!mode?.editor) {
      board.render({ game, orientation, movable: movableColor(), premove: opponentActive() && game.atTip && !game.status().over });
    }
    renderPlayers(game, orientation);
    renderMoveList(game, goTo);
    renderStatus();
    renderOpening();
    renderCard();
    $('fen').textContent = game.fen();
    const locked = sessionLive() || exerciseActive() || Boolean(mode?.editor);
    $('undo').disabled = locked || !game.ply;
    $('first').disabled = $('prev').disabled = Boolean(mode?.editor) || !game.ply;
    $('next').disabled = $('last').disabled = Boolean(mode?.editor) || game.atTip;
    for (const fn of listeners) fn();
  }

  function renderStatus() {
    if (mode?.editor) { $('turn').textContent = 'Editing position'; $('status').textContent = ''; return; }
    const status = game.status();
    $('turn').textContent = status.over ? 'Game over' : `${game.turn === 'w' ? 'White' : 'Black'} to move`;
    const note = $('status');
    note.textContent = engineState === 'error' && (settings.opponent || settings.evaluation || settings.hint)
      ? 'Engine unavailable'
      : thinking ? (engineState === 'loading' ? 'Starting engine…' : 'Thinking…') : status.text;
    note.className = 'status ' + (thinking ? 'busy' : status.kind);
  }

  /** Name of the latest book position reached. Hidden during exercises (it gives answers away). */
  function renderOpening() {
    const box = $('opening');
    let found = null;
    if (book && !exerciseActive() && !mode?.editor) {
      for (let i = game.ply - 1; i >= 0 && !found; i--) found = book.byKey.get(positionKey(game.moves[i].after));
    }
    box.textContent = found ? `${found.eco} · ${found.name}` : '';
    box.title = box.textContent;
  }

  function renderCard() {
    const box = $('context');
    const card = mode?.card?.();
    box.hidden = !card;
    document.body.classList.toggle('in-exercise', Boolean(card));
    document.body.classList.toggle('editing', Boolean(mode?.editor));
    if (!card) return box.replaceChildren();
    const parts = [el('div', { class: 'ctx-kind', text: card.kind }), el('h2', { text: card.title }), ...(card.body || []).filter(Boolean)];
    if (card.actions?.length) parts.push(el('div', { class: 'actions' }, ...card.actions.filter(Boolean)));
    // Redrawing must not steal focus or typing from fields inside the card.
    const active = box.contains(document.activeElement) ? document.activeElement.id : '';
    box.replaceChildren(...parts);
    if (active) $(active)?.focus();
  }

  // ── Engine ─────────────────────────────────────────────────────────────────
  function showEvaluation(info, fen) {
    if (fen !== game.fen()) return;
    const sign = fen.split(' ')[1] === 'w' ? 1 : -1;
    const value = info.value * sign;
    const mate = info.type === 'mate';
    const label = mate ? `${value < 0 ? '−' : ''}M${Math.abs(value)}` : `${value > 0 ? '+' : ''}${(value / 100).toFixed(1)}`;
    const share = mate ? (value > 0 ? 100 : 0) : 50 + 50 * Math.tanh(value / 400);
    $('evalBar').style.setProperty('--white', `${share}%`);
    const probe = new game.chess.constructor(fen);
    const line = [];
    for (const uci of info.pv.slice(0, 6)) {
      try { line.push(probe.move(parseUci(uci)).san); } catch { break; }
    }
    $('evalText').textContent = `${label} · depth ${info.depth} · ${line.join(' ')}`;
  }

  function stopEngine() {
    searchToken++;
    engine.stop();
    thinking = false;
  }

  /** Decides what, if anything, should be calculating for the current position. */
  async function updateEngine() {
    stopEngine();
    const token = searchToken;
    if (engineArrow) { board.setArrows([]); engineArrow = false; }
    const status = game.status();
    const evaluating = settings.evaluation && !exerciseActive() && !mode?.editor;
    $('evalBar').hidden = $('evalText').hidden = !evaluating;
    $('evalText').textContent = evaluating ? (status.over ? status.text : 'Analysing…') : '';
    $('evalBar').style.setProperty('--white', '50%');
    if (restoring || mode?.editor || status.over || board.promoting) return renderStatus();

    const fen = game.fen();
    const position = { fen: game.startFen, moves: game.uciHistory() };
    const pause = started => new Promise(r => setTimeout(r, Math.max(0, 350 - (performance.now() - started))));

    if (mode?.opponentTurn?.()) {
      thinking = true;
      renderStatus();
      const started = performance.now();
      const uci = await mode.reply({ ...position, current: fen });
      await pause(started);
      if (token !== searchToken) return;
      thinking = false;
      if (uci) game.move(parseUci(uci)); else renderStatus();
      return;
    }
    if (opponentActive() && game.atTip && game.turn !== settings.color) {
      thinking = true;
      renderStatus();
      const level = LEVELS[settings.level - 1];
      const started = performance.now();
      const result = await engine.search({ ...position, skill: level.skill, depth: level.depth, movetime: level.movetime });
      await pause(started);
      if (token !== searchToken) return;
      thinking = false;
      if (!result) return renderStatus();
      let move = parseUci(result.best);
      if (level.random && Math.random() < level.random) {
        const options = game.legalMoves();
        move = parseUci(toUci(options[Math.floor(Math.random() * options.length)]));
      }
      game.move(move);
      board.playPremove();
      return;
    }

    renderStatus();
    const hinting = settings.hint && !exerciseActive();
    if (!evaluating && !hinting) return;
    const arrow = uci => {
      engineArrow = true;
      board.setArrows([{ from: uci.slice(0, 2), to: uci.slice(2, 4), color: 'green' }]);
    };
    const result = await engine.search({
      ...position, skill: 20, depth: 18, movetime: 4000,
      onInfo: info => {
        if (token !== searchToken) return;
        if (evaluating) showEvaluation(info, fen);
        if (hinting && info.depth >= 8) arrow(info.pv[0]);
      },
    });
    if (token === searchToken && result && hinting) arrow(result.best);
  }

  game.onChange(change => {
    const { reason, move } = change;
    if (restoring) return;
    if (move && (reason === 'move' || reason === 'step')) playMoveSound(move);
    if (reason === 'load' || reason === 'seek' || reason === 'undo') board.cancelPremove();
    board.setArrows([]);
    mode?.changed?.(change);
    render();
    saveSession();
    // Mode callbacks run after this listener, so decide the engine's job afterwards.
    queueMicrotask(updateEngine);
  });

  // ── Modes ──────────────────────────────────────────────────────────────────
  function leaveMode() {
    const old = mode;
    mode = null;
    old?.session?.cancel();
    old?.cancel?.();
    app.boardSelect = null;
  }

  /** Switch to a new mode. Call before loading its position. */
  function setMode(next, { side } = {}) {
    leaveMode();
    mode = next;
    if (side) orientation = side;
    $('pgn').value = '';
  }

  function exitMode({ reset = false } = {}) {
    leaveMode();
    if (reset) { orientation = 'w'; game.reset(); }
    else { render(); updateEngine(); saveSession(); }
  }

  /** Bring the board into view (on phones the panels sit below it). */
  function showBoard() {
    render();
    updateEngine();
    saveSession();
    document.querySelector('.side').scrollTop = 0;
    window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  // ── Navigation ─────────────────────────────────────────────────────────────
  const tabs = [...document.querySelectorAll('[role=tab]')];
  let currentTab = 'moves';
  function openTab(name, { scroll = false } = {}) {
    if (!tabs.some(t => t.dataset.tab === name)) name = 'moves';
    currentTab = name;
    for (const t of tabs) {
      const selected = t.dataset.tab === name;
      t.setAttribute('aria-selected', selected);
      $('panel-' + t.dataset.tab).hidden = !selected;
      if (selected) {
        const nav = t.parentElement;
        nav.scrollTo({ left: t.offsetLeft - (nav.clientWidth - t.offsetWidth) / 2, behavior: 'smooth' });
      }
    }
    panelListeners.get(name)?.();
    saveSession();
    if (!scroll) return;
    const side = document.querySelector('.side');
    side.scrollTop = 0;
    // On stacked layouts, bring the chosen panel up under the navigation. "Moves" shows the board.
    if (!matchMedia('(max-width: 899px) and (orientation: portrait)').matches) return;
    const panel = $('panel-' + name);
    const top = name === 'moves' ? 0 : panel.getBoundingClientRect().top + window.scrollY - $('nav').offsetHeight - 8
      - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--safe-top')) || 0);
    window.scrollTo({ top, behavior: 'smooth' });
  }
  const panelListeners = new Map();
  for (const t of tabs) t.onclick = () => openTab(t.dataset.tab, { scroll: true });

  // ── Session persistence ────────────────────────────────────────────────────
  let saveTimer = 0;
  let sessionReady = false;
  function snapshot() {
    return {
      game: { startFen: game.startFen, moves: game.moves.map(toUci), ply: game.ply, headers: game.headers, comments: [...game.comments] },
      orientation, tab: currentTab, mode: mode?.snapshot?.() ?? null,
      opponent: settings.opponent,
    };
  }
  function writeSession() {
    clearTimeout(saveTimer);
    if (sessionReady) save('harb.session', snapshot());
  }
  function saveSession() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(writeSession, 200);
  }
  addEventListener('pagehide', writeSession);

  async function restoreSession() {
    const saved = load('harb.session', null);
    settings.opponent = false;
    if (saved?.game) {
      restoring = true;
      try {
        const moves = [];
        const probe = new Game();
        probe.reset(saved.game.startFen);
        for (const uci of saved.game.moves) { const m = probe.move(parseUci(uci)); if (!m) break; moves.push(m); }
        game.loadLine(moves, { startFen: saved.game.startFen, ply: saved.game.ply, headers: saved.game.headers });
        game.comments = new Map(saved.game.comments || []);
        orientation = saved.orientation === 'b' ? 'b' : 'w';
        settings.opponent = Boolean(saved.opponent);
      } catch (error) { console.warn('Saved game ignored:', error.message); }
      restoring = false;
      if (saved.mode) {
        try { await restorers.get(saved.mode.kind)?.(saved.mode); }
        catch (error) { console.warn('Saved exercise ignored:', error.message); }
      }
      openTab(saved.tab);
    } else openTab('moves');
    $('opponent').checked = settings.opponent;
    sessionReady = true;
    render();
    updateEngine();
  }

  // ── Controls ───────────────────────────────────────────────────────────────
  function goTo(ply) {
    if (mode?.session?.revealing || mode?.editor) return;
    game.goTo(ply);
  }
  function flip() {
    orientation = orientation === 'w' ? 'b' : 'w';
    board.closePromotion();
    if (mode?.editor) mode.flipped?.();
    render();
    updateEngine();
    saveSession();
  }
  function undo() {
    if (sessionLive() || exerciseActive() || mode?.editor || !game.ply) return;
    // Against the engine, take back to the user's own turn.
    const both = opponentActive() && game.ply > 1 && game.moves[game.ply - 1].color !== settings.color;
    game.undo(both ? 2 : 1);
  }
  function reset() {
    if (game.moves.length && !confirm('Reset board?')) return;
    leaveMode();
    $('pgn').value = '';
    orientation = settings.opponent ? settings.color : 'w';
    game.reset();
    showBoard();
  }
  /** Load a PGN or FEN into free play. Returns an error message or null. */
  function loadText(text) {
    const error = new Game().load(text);
    if (error) return error;
    leaveMode();
    game.load(text);
    return null;
  }
  /** Free play from a position against Stockfish, the user taking `side`. */
  function practiceFrom(fen, side) {
    leaveMode();
    $('pgn').value = '';
    settings.opponent = true;
    settings.color = side;
    persist();
    $('opponent').checked = true;
    for (const b of $('playColor').querySelectorAll('button')) b.classList.toggle('active', b.dataset.value === side);
    orientation = side;
    game.reset(fen);
    showBoard();
    toast('Playing against Stockfish from here');
  }
  function analyse() {
    settings.evaluation = true;
    $('evaluation').checked = true;
    persist();
    showBoard();
  }

  function applySettings() {
    document.body.dataset.theme = settings.theme;
    document.body.dataset.pieces = settings.pieces;
    setSoundEnabled(settings.sound);
    board.setOptions({ showDests: settings.dests, coordinates: settings.coords, autoQueen: settings.autoQueen });
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && board.promoting) { board.closePromotion(); render(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, select')) return;
    const action = {
      ArrowLeft: () => goTo(game.ply - 1), ArrowRight: () => goTo(game.ply + 1),
      ArrowUp: () => goTo(0), ArrowDown: () => goTo(game.moves.length), f: flip, F: flip,
    }[e.key];
    if (action) { e.preventDefault(); action(); }
  });
  document.addEventListener('pointerdown', unlockSound, { capture: true });
  document.addEventListener('keydown', unlockSound, { capture: true });
  // Phones suspend workers in the background; resume analysis on return.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { stopEngine(); writeSession(); }
    else updateEngine();
  });

  $('first').onclick = () => goTo(0);
  $('prev').onclick = () => goTo(game.ply - 1);
  $('next').onclick = () => goTo(game.ply + 1);
  $('last').onclick = () => goTo(game.moves.length);
  $('flip').onclick = flip;
  $('undo').onclick = undo;
  $('reset').onclick = reset;

  openingBook().then(b => { book = b; renderOpening(); }).catch(error => console.error(error));

  return Object.assign(app, {
    render, renderCard, updateEngine, stopEngine, setMode, exitMode, leaveMode, showBoard, openTab,
    goTo, reset, loadText, practiceFrom, analyse, applySettings, persist, saveSession, restoreSession,
    sessionLive, exerciseActive,
    START_FEN,
    onRender: fn => listeners.add(fn),
    onPanel: (name, fn) => panelListeners.set(name, fn),
    onRestore: (kind, fn) => restorers.set(kind, fn),
    /** A standard button for cards and panels. */
    button: (label, onclick, kind = '') => el('button', { type: 'button', class: 'btn ' + kind, text: label, onclick }),
  });
}
