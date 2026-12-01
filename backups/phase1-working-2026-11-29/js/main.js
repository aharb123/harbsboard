// Composition root: connects game, board, engine, learning modes and controls.
import { Game, START_FEN, parseUci, toUci } from './core/game.js';
import { LineSession } from './core/line-session.js';
import { BoardView } from './board/board.js';
import { playMoveSound, setSoundEnabled, unlockSound } from './board/sound.js';
import { Engine, LEVELS } from './engine/engine.js';
import { LINES, lineMoves, initOpenings } from './modes/openings.js';
import { initPuzzles, stars } from './modes/puzzles.js';
import { generatePosition } from './modes/generate.js';
import { createBoardTools, TOOL_DEFINITIONS } from './ai/tools.js';
import { $, el, toast, copyText, load, save, segmented } from './ui/dom.js';
import { renderMoveList, renderPlayers } from './ui/views.js';

const settings = {
  theme: 'blue', pieces: 'staunty', sound: true, dests: true, coords: true, autoQueen: false,
  opponent: false, color: 'w', level: 3, hint: false, evaluation: false,
  ...load('harb.settings', {}),
};
settings.opponent = false; // a new visit always starts in free play
const persist = () => save('harb.settings', settings);

const game = new Game();
let orientation = 'w';
/** null = free play, otherwise {type: 'study'|'quiz'|'puzzle', ...} */
let mode = null;
let thinking = false;
let searchToken = 0;
let feedback = null;
let engineState = 'idle';
let engineArrow = false; // the arrow on the board came from the hint

const engine = new Engine(state => {
  engineState = state;
  if (state === 'error') { thinking = false; toast('Engine could not start on this device', 'error'); }
  renderStatus();
});
const board = new BoardView($('board'), $('promotion'), { onMove: userMove, onRefresh: render });

const session = () => mode?.session;
const sessionLive = () => Boolean(session() && !session().finished);
const opponentActive = () => settings.opponent && !sessionLive();

// ── Moves ────────────────────────────────────────────────────────────────────
function userMove(move) {
  if (sessionLive()) return session().attempt(move);
  return Boolean(game.move(move));
}

function movableColor() {
  if (sessionLive()) return game.atTip && !session().revealing ? session().userColor : null;
  if (game.status().over) return null;
  if (opponentActive() && game.atTip) return settings.color;
  return game.turn;
}

// ── Rendering ────────────────────────────────────────────────────────────────
function render() {
  const movable = movableColor();
  board.render({ game, orientation: orientation, movable, premove: opponentActive() && game.atTip && !game.status().over });
  renderPlayers(game, orientation);
  renderMoveList(game, goTo);
  renderStatus();
  renderContext();
  $('fen').textContent = game.fen();
  const locked = sessionLive();
  $('undo').disabled = locked || !game.ply;
  $('first').disabled = $('prev').disabled = !game.ply;
  $('next').disabled = $('last').disabled = game.atTip;
}

function renderStatus() {
  const status = game.status();
  $('turn').textContent = status.over ? 'Game over' : `${game.turn === 'w' ? 'White' : 'Black'} to move`;
  const note = $('status');
  note.textContent = engineState === 'error' && (settings.opponent || settings.evaluation || settings.hint)
    ? 'Engine unavailable'
    : thinking ? (engineState === 'loading' ? 'Starting engine…' : 'Thinking…') : status.text;
  note.className = 'status ' + (thinking ? 'busy' : status.kind);
}

function showEvaluation(info, fen) {
  if (fen !== game.fen()) return;
  const sign = fen.split(' ')[1] === 'w' ? 1 : -1;
  const value = info.value * sign;
  const mate = info.type === 'mate';
  const label = mate ? `${value < 0 ? '−' : ''}M${Math.abs(value)}` : `${value > 0 ? '+' : ''}${(value / 100).toFixed(1)}`;
  const share = mate ? (value > 0 ? 100 : 0) : 50 + 50 * Math.tanh(value / 400);
  $('evalBar').style.setProperty('--white', `${share}%`);
  // Principal variation in SAN, validated move by move.
  const probe = new game.chess.constructor(fen);
  const line = [];
  for (const uci of info.pv.slice(0, 6)) {
    try { line.push(probe.move(parseUci(uci)).san); } catch { break; }
  }
  $('evalText').textContent = `${label} · depth ${info.depth} · ${line.join(' ')}`;
}

function clearEvaluation(text = '') {
  $('evalText').textContent = text;
  $('evalBar').style.setProperty('--white', '50%');
}

// ── Engine coordination ──────────────────────────────────────────────────────
/** Decides what, if anything, the engine should be doing for the current position. */
async function updateEngine() {
  const token = ++searchToken;
  engine.stop();
  thinking = false;
  if (engineArrow) { board.setArrows([]); engineArrow = false; }
  const status = game.status();
  const evaluating = settings.evaluation && !sessionLive();
  $('evalBar').hidden = $('evalText').hidden = !evaluating;
  clearEvaluation(evaluating ? (status.over ? status.text : 'Analysing…') : '');
  if (status.over || sessionLive() || board.promoting) return renderStatus();

  const position = { fen: game.startFen, moves: game.uciHistory() };
  const fen = game.fen();

  if (opponentActive() && game.atTip && game.turn !== settings.color) {
    thinking = true;
    renderStatus();
    const level = LEVELS[settings.level - 1];
    const started = performance.now();
    const result = await engine.search({ ...position, skill: level.skill, depth: level.depth, movetime: level.movetime });
    // A short pause so the reply reads as a move rather than a flicker.
    await new Promise(r => setTimeout(r, Math.max(0, 350 - (performance.now() - started))));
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
  if (!evaluating && !settings.hint) return;
  const arrow = uci => {
    engineArrow = true;
    board.setArrows([{ from: uci.slice(0, 2), to: uci.slice(2, 4), color: 'green' }]);
  };
  const result = await engine.search({
    ...position, skill: 20, depth: 18, movetime: 4000,
    onInfo: info => {
      if (token !== searchToken) return;
      if (evaluating) showEvaluation(info, fen);
      if (settings.hint && info.depth >= 8) arrow(info.pv[0]);
    },
  });
  if (token === searchToken && result && settings.hint) arrow(result.best);
}

game.onChange(({ reason, move }) => {
  if (move && (reason === 'move' || reason === 'step')) playMoveSound(move);
  if (reason === 'load' || reason === 'seek' || reason === 'undo') board.cancelPremove();
  board.setArrows([]); // arrows belong to the position they were drawn on
  render();
  // Session callbacks run after this listener, so decide the engine's job afterwards.
  queueMicrotask(updateEngine);
});

// ── Learning modes ───────────────────────────────────────────────────────────
function leaveMode() {
  session()?.cancel();
  mode = null;
  feedback = null;
  openings.setActive(null);
  puzzles.setActive(null);
}

function startStudy(line) {
  leaveMode();
  mode = { type: 'study', line, moves: lineMoves(line) };
  orientation = line.color === 'white' ? 'w' : 'b';
  openings.setActive(line.id);
  $('pgn').value = '';
  game.loadLine(mode.moves, { ply: 0 });
  showBoard();
}

function startQuiz(line) {
  line ||= LINES[Math.floor(Math.random() * LINES.length)];
  leaveMode();
  const userColor = line.color === 'white' ? 'w' : 'b';
  orientation = userColor;
  const current = mode = { type: 'quiz', line };
  current.session = new LineSession({
    game, userColor, startFen: START_FEN, line: lineMoves(line).map(toUci),
    onEvent: event => {
      if (mode !== current) return;
      feedback = {
        correct: ['correct', '✓ Correct! Keep going…'], wrong: ['wrong', '✗ Wrong move. Try again.'],
        reply: ['info', 'Your turn.'], done: ['correct', `🎉 Perfect! You played the ${line.name} correctly.`],
        revealed: ['info', 'Solution shown. Analyse freely.'],
      }[event];
      render();
      if (event === 'done' || event === 'revealed') updateEngine();
    },
  });
  current.session.start();
  showBoard();
}

function startPuzzle(puzzle) {
  leaveMode();
  const userColor = puzzle.fen.split(' ')[1];
  orientation = userColor;
  const current = mode = { type: 'puzzle', puzzle };
  current.session = new LineSession({
    game, userColor, startFen: puzzle.fen, line: puzzle.moves, alt: puzzle.alt,
    onEvent: event => {
      if (mode !== current) return;
      feedback = {
        correct: ['correct', '✓ Correct!'], wrong: ['wrong', '✗ Try again.'], reply: ['info', 'Your turn.'],
        done: ['correct', '🎉 Puzzle solved!'], revealed: ['info', 'Solution shown.'],
      }[event];
      if (event === 'done') puzzles.markSolved(puzzle.id);
      render();
      if (event === 'done' || event === 'revealed') updateEngine();
    },
  });
  puzzles.setActive(puzzle.id);
  current.session.start();
  showBoard();
}

function renderContext() {
  const box = $('context');
  box.hidden = !mode;
  document.body.classList.toggle('in-exercise', Boolean(mode));
  if (!mode) return box.replaceChildren();
  const button = (label, onclick, primary) => el('button', { type: 'button', class: 'btn' + (primary ? ' primary' : ''), text: label, onclick });
  const heading = (kind, title) => [el('div', { class: 'ctx-kind', text: kind }), el('h2', { text: title })];
  const parts = [];
  const actions = [];

  if (mode.type === 'study') {
    const { line, moves } = mode;
    parts.push(...heading('Opening study', `${line.opening} — ${line.name}`));
    const onLine = game.moves.slice(0, game.ply).every((m, i) => m.san === moves[i]?.san) && game.startFen === START_FEN;
    if (!onLine) {
      parts.push(el('p', { text: 'You have left the book line.' }));
      actions.push(button('Back to the line', () => startStudy(line), true));
    } else if (!game.ply) {
      parts.push(el('p', { text: line.notes.length ? 'Step forward with ▶ to learn the idea behind each move.' : 'Step through the moves with ▶. This line has no move notes yet.' }));
    } else {
      const note = line.notes[game.ply - 1];
      if (note) parts.push(el('div', { class: 'ctx-move', text: note.label }), el('p', { text: note.note }));
      else parts.push(el('p', { text: `Move ${game.ply} of ${moves.length}` }));
    }
    actions.push(button('Quiz this line', () => startQuiz(line)), button('Close', () => { leaveMode(); render(); }));
  } else {
    const live = sessionLive();
    if (mode.type === 'quiz') {
      const { line } = mode;
      parts.push(...heading('Opening quiz', `${line.opening} — ${line.name}`),
        el('p', { text: `You play ${line.color === 'white' ? 'White' : 'Black'}. Make the correct opening moves.` }));
    } else {
      const p = mode.puzzle;
      parts.push(...heading(`${p.type} · ${stars(p.diff)}`, p.title), el('p', { text: `${p.desc}` }));
    }
    if (feedback) parts.push(el('div', { class: `feedback ${feedback[0]}`, role: 'status', text: feedback[1] }));
    if (live) {
      if (!game.atTip) actions.push(button('Return to current move', () => goTo(game.moves.length), true));
      else actions.push(
        button('Hint', () => {
          const next = session().expected();
          if (!next || !session().awaitingUser) return;
          board.select(next.slice(0, 2));
          feedback = ['info', 'Hint: move the highlighted piece.'];
          renderContext();
        }),
        button('Solution', () => session().reveal()));
    } else {
      actions.push(button('↺ Try again', () => (mode.type === 'quiz' ? startQuiz(mode.line) : startPuzzle(mode.puzzle))));
    }
    if (mode.type === 'quiz') {
      if (!live) actions.push(button('Next →', () => startQuiz(null), true));
      actions.push(button('Exit quiz', () => { leaveMode(); render(); updateEngine(); }));
    } else {
      actions.push(button('Next →', () => startPuzzle(puzzles.next(mode.puzzle)), !live),
        button('Exit puzzles', () => { leaveMode(); orientation = 'w'; game.reset(); }));
    }
  }
  box.replaceChildren(...parts, el('div', { class: 'actions' }, ...actions));
}

const openings = initOpenings({ onStudy: startStudy, onQuiz: startQuiz });
const puzzles = initPuzzles({ onStart: startPuzzle });

/** On phones the panels sit below the board, so bring the board back into view. */
function showBoard() {
  render();
  document.querySelector('.side').scrollTop = 0;
  if (matchMedia('(max-width: 899px) and (orientation: portrait)').matches) window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ── Controls ─────────────────────────────────────────────────────────────────
function goTo(ply) {
  if (session()?.revealing) return;
  game.goTo(ply);
}
function flip() { orientation = orientation === 'w' ? 'b' : 'w'; board.closePromotion(); render(); updateEngine(); }

function undo() {
  if (sessionLive() || !game.ply) return;
  // Against the engine, take back to the user's own turn.
  let count = 1;
  if (opponentActive() && game.ply > 1 && game.moves[game.ply - 1].color !== settings.color) count = 2;
  game.undo(count);
}

function reset() {
  if (game.moves.length && !confirm('Reset board?')) return;
  leaveMode();
  $('pgn').value = '';
  game.reset();
}

function loadText(text) {
  const probe = new Game();
  const error = probe.load(text);
  if (error) return error;
  leaveMode();
  game.load(text);
  return null;
}

$('first').onclick = () => goTo(0);
$('prev').onclick = () => goTo(game.ply - 1);
$('next').onclick = () => goTo(game.ply + 1);
$('last').onclick = () => goTo(game.moves.length);
$('flip').onclick = flip;
$('undo').onclick = undo;
$('reset').onclick = reset;

const loadFromBox = silent => {
  const error = loadText($('pgn').value);
  if (error) { if (!silent) toast(error, 'error'); return; }
  toast(game.moves.length ? `Loaded ${game.moves.length} plies` : 'Position loaded');
};
$('loadPgn').onclick = () => loadFromBox(false);
$('pgn').addEventListener('paste', () => setTimeout(() => loadFromBox(true), 0));
$('exportPgn').onclick = () => { $('pgn').value = game.pgn(); toast('Exported'); };
$('copyPgn').onclick = () => { copyText($('pgn').value || game.pgn()); toast('Copied PGN'); };
$('clearPgn').onclick = () => { $('pgn').value = ''; $('pgn').focus(); };
$('importFile').onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  $('pgn').value = await file.text();
  e.target.value = '';
  loadFromBox(false);
};
$('downloadPgn').onclick = () => {
  const url = URL.createObjectURL(new Blob([game.pgn()], { type: 'application/x-chess-pgn' }));
  el('a', { href: url, download: 'harbs-board.pgn' }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
$('copyFen').onclick = () => { copyText(game.fen()); toast('Copied FEN'); };

for (const button of document.querySelectorAll('[data-generate]')) {
  button.onclick = () => {
    const moves = generatePosition(Number(button.dataset.generate));
    if (!moves) return toast('No game found', 'error');
    leaveMode();
    $('pgn').value = '';
    game.loadLine(moves);
    showBoard();
    toast(`${button.dataset.label} generated`);
  };
}

// Tabs
const tabs = [...document.querySelectorAll('[role=tab]')];
function openTab(name) {
  for (const t of tabs) {
    const selected = t.dataset.tab === name;
    t.setAttribute('aria-selected', selected);
    $('panel-' + t.dataset.tab).hidden = !selected;
  }
}
for (const t of tabs) t.onclick = () => openTab(t.dataset.tab);
openTab('moves');

// Toggles and segmented settings
function toggle(id, key, after) {
  const box = $(id);
  box.checked = settings[key];
  box.addEventListener('change', () => { settings[key] = box.checked; persist(); after?.(); });
}
function applySettings() {
  document.body.dataset.theme = settings.theme;
  document.body.dataset.pieces = settings.pieces;
  setSoundEnabled(settings.sound);
  board.setOptions({ showDests: settings.dests, coordinates: settings.coords, autoQueen: settings.autoQueen });
}
const engineChanged = () => { render(); updateEngine(); };
toggle('opponent', 'opponent', () => {
  if (settings.opponent) { unlockSound(); if (sessionLive()) toast('The engine will join when the exercise ends'); }
  engineChanged();
});
toggle('hint', 'hint', engineChanged);
toggle('evaluation', 'evaluation', engineChanged);
toggle('sound', 'sound', applySettings);
toggle('dests', 'dests', () => { applySettings(); render(); });
toggle('coords', 'coords', () => { applySettings(); render(); });
toggle('autoQueen', 'autoQueen', applySettings);
segmented($('playColor'), settings.color, v => {
  settings.color = v; persist();
  if (settings.opponent) orientation = v;
  engineChanged();
});
const levelInput = $('level');
const showLevel = () => { $('levelValue').textContent = `Level ${settings.level} of ${LEVELS.length}`; };
levelInput.max = LEVELS.length;
levelInput.value = settings.level;
levelInput.oninput = () => { settings.level = Number(levelInput.value); persist(); showLevel(); };
levelInput.onchange = () => { if (thinking) updateEngine(); };
showLevel();
segmented($('theme'), settings.theme, v => { settings.theme = v; persist(); applySettings(); });
segmented($('pieces'), settings.pieces, v => { settings.pieces = v; persist(); applySettings(); });

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && board.promoting) { board.closePromotion(); render(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input, textarea, select')) return;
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
  if (document.hidden) { searchToken++; engine.stop(); thinking = false; }
  else updateEngine();
});

applySettings();
render();
updateEngine();

if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready)
    .then(() => { $('offline').textContent = 'Saved for offline use on this device.'; })
    .catch(() => { $('offline').textContent = 'Offline copy unavailable; keep the local server running.'; });
} else {
  $('offline').textContent = 'Offline copy needs localhost or HTTPS; keep the local server reachable.';
}

// Future AI integration point (see js/ai/tools.js); also handy from the console.
window.harb = {
  tools: createBoardTools({ game, board, engine, actions: { mode: () => (sessionLive() ? mode.type : 'free'), loadText } }),
  definitions: TOOL_DEFINITIONS,
  game, board, engine,
};
