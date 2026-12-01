// The Moves, Play and Settings panels: PGN/FEN, engine practice, position generator.
import { LEVELS } from '../engine/engine.js';
import { GAMES } from '../../data/games.js';
import { parseLine } from '../core/game.js';
import { unlockSound } from '../board/sound.js';
import { $, toast, copyText, download, segmented } from '../ui/dom.js';

/** Jump into a sample game at a chosen stage. */
function generatePosition(moveNumber) {
  const plies = moveNumber * 2;
  // Some sample games have a typo late on; their legal opening part is still used.
  const usable = GAMES.map(text => parseLine(text).moves).filter(m => m.length >= plies);
  return usable.length ? usable[Math.floor(Math.random() * usable.length)].slice(0, plies) : null;
}

export function initPractice(app) {
  const { game, settings } = app;

  const loadFromBox = silent => {
    const error = app.loadText($('pgn').value);
    if (error) { if (!silent) toast(error, 'error'); return; }
    app.render();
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
  $('downloadPgn').onclick = () => download('harbs-board.pgn', game.pgn(), 'application/x-chess-pgn');
  $('copyFen').onclick = () => { copyText(game.fen()); toast('Copied FEN'); };

  for (const control of document.querySelectorAll('[data-generate]')) {
    control.onclick = () => {
      const moves = generatePosition(Number(control.dataset.generate));
      if (!moves) return toast('No game found', 'error');
      app.leaveMode();
      $('pgn').value = '';
      game.loadLine(moves);
      app.showBoard();
      toast(`${control.dataset.label} generated`);
    };
  }

  const toggle = (id, key, after) => {
    const box = $(id);
    box.checked = settings[key];
    box.addEventListener('change', () => { settings[key] = box.checked; app.persist(); after?.(); });
  };
  const engineChanged = () => { app.render(); app.updateEngine(); app.saveSession(); };
  toggle('opponent', 'opponent', () => {
    if (settings.opponent) {
      unlockSound();
      if (app.mode?.exercise) toast('The engine will join when the exercise is closed');
    }
    engineChanged();
  });
  toggle('hint', 'hint', engineChanged);
  toggle('evaluation', 'evaluation', engineChanged);
  toggle('sound', 'sound', app.applySettings);
  toggle('dests', 'dests', () => { app.applySettings(); app.render(); });
  toggle('coords', 'coords', () => { app.applySettings(); app.render(); });
  toggle('autoQueen', 'autoQueen', app.applySettings);
  segmented($('playColor'), settings.color, v => {
    settings.color = v;
    app.persist();
    if (settings.opponent) app.orientation = v;
    engineChanged();
  });
  const level = $('level');
  const showLevel = () => { $('levelValue').textContent = `Level ${settings.level} of ${LEVELS.length}`; };
  level.max = LEVELS.length;
  level.value = settings.level;
  level.oninput = () => { settings.level = Number(level.value); app.persist(); showLevel(); };
  level.onchange = () => app.updateEngine();
  showLevel();
  segmented($('theme'), settings.theme, v => { settings.theme = v; app.persist(); app.applySettings(); });
  segmented($('pieces'), settings.pieces, v => { settings.pieces = v; app.persist(); app.applySettings(); });
}
