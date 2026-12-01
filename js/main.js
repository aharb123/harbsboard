// Composition root: opens the profile, builds the app and connects the features.
import { createApp } from './app.js';
import { initProfile } from './profile/profile.js';
import { initPractice } from './features/practice.js';
import { initPuzzles } from './features/puzzles.js';
import { initOpenings } from './features/openings.js';
import { initRepertoire } from './features/repertoire.js';
import { initGames } from './features/games.js';
import { initEndgames } from './features/endgames.js';
import { initBlindfold } from './features/blindfold.js';
import { initEditor } from './features/editor.js';
import { initProgress } from './features/progress.js';
import { createBoardTools, TOOL_DEFINITIONS } from './ai/tools.js';
import { $ } from './ui/dom.js';

async function main() {
  await initProfile();
  const app = createApp();
  initPractice(app);
  const puzzles = initPuzzles(app);
  let repertoire = null;
  const openings = initOpenings(app, () => repertoire);
  repertoire = initRepertoire(app);
  const games = initGames(app);
  const endgames = initEndgames(app);

  const tools = $('panel-tools');
  let blindfold = null, editor = null;
  const drawTools = () => { if (blindfold && !tools.hidden) tools.replaceChildren(...editor.nodes(), ...blindfold.nodes()); };
  blindfold = initBlindfold(app, drawTools);
  editor = initEditor(app, drawTools);
  app.onPanel('tools', drawTools);

  initProgress(app, { puzzles });
  app.applySettings();
  await app.restoreSession();

  if ('serviceWorker' in navigator && window.isSecureContext && !globalThis.HARB_DATA) {
    // A new worker installs while the old one still serves this page, so without this the
    // first load after an update shows the previous version (the session is saved on pagehide).
    if (navigator.serviceWorker.controller) {
      let reloading = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (reloading) return;
        reloading = true;
        location.reload();
      });
    }
    navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready)
      .then(() => { $('offline').textContent = 'Saved for offline use on this device.'; })
      .catch(() => { $('offline').textContent = 'Offline copy unavailable; keep the local server running.'; });
  } else {
    $('offline').textContent = globalThis.HARB_DATA
      ? 'Single-file copy: everything is inside this file.'
      : 'Offline copy needs localhost or HTTPS; keep the local server reachable.';
  }

  // Future AI integration point (see js/ai/tools.js); also handy from the console.
  const { game, board, engine } = app;
  window.harb = {
    tools: createBoardTools({
      game, board, engine,
      actions: { mode: () => (app.exerciseActive() || app.mode?.editor ? app.mode.kind : 'free'), loadText: app.loadText },
    }),
    definitions: TOOL_DEFINITIONS,
    app, game, board, engine, features: { puzzles, openings, repertoire, games, endgames, editor, blindfold },
  };
}

main().catch(error => {
  console.error(error);
  $('status').textContent = 'The app could not start. Reload the page.';
});
