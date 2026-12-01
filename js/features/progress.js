// Progress dashboard and profile backup.
import * as profile from '../profile/profile.js';
import { themeName } from './themes.js';
import { $, el, head, pad, actions, button, item, download } from '../ui/dom.js';

const SVG = 'http://www.w3.org/2000/svg';
const NOT_TACTICS = new Set(['opening', 'middlegame', 'endgame', 'short', 'long', 'veryLong', 'oneMove', 'master', 'masterVsMaster', 'superGM', 'crushing', 'advantage', 'equality']);

function sparkline(values) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '0 0 300 60');
  svg.setAttribute('class', 'spark');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `Puzzle rating from ${values[0]} to ${values.at(-1)}`);
  const low = Math.min(...values) - 20, high = Math.max(...values) + 20;
  const line = document.createElementNS(SVG, 'polyline');
  line.setAttribute('points', values.map((v, i) => `${(i / Math.max(1, values.length - 1)) * 296 + 2},${58 - ((v - low) / (high - low)) * 56}`).join(' '));
  svg.append(line);
  return svg;
}

const stat = (value, label) => el('div', { class: 'stat' }, el('b', { text: String(value) }), el('small', { text: label }));
const bar = (label, share, detail) => {
  const meter = el('progress', { max: 100, value: Math.round(share * 100), 'aria-label': label });
  return el('div', { class: 'meter' }, el('span', { text: label }), meter, el('small', { text: detail }));
};

export function initProgress(app, { puzzles }) {
  const panel = $('panel-progress');

  function activity(h) {
    const text = {
      puzzle: () => `Puzzle ${h.outcome}${h.rating ? ` · ${h.rating}` : ''}`,
      timed: () => `${h.minutes}-minute challenge · score ${h.score}`,
      opening: () => `Opening quiz · ${h.name}${h.mistakes ? ` · ${h.mistakes} missed` : ''}`,
      drill: () => `Repertoire drill · ${h.name}`,
      endgame: () => `Endgame ${h.success ? 'completed' : 'attempted'} · ${h.title}`,
    }[h.type];
    return el('li', {}, el('span', { text: text ? text() : h.type }), el('small', { text: new Date(h.at).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) }));
  }

  function draw() {
    if (panel.hidden) return;
    const s = profile.summary();
    const t = s.puzzleTotals;
    const total = t.solved + t.failed + t.assisted;
    const history = profile.puzzles().ratingHistory;
    const themes = s.themes.filter(x => !NOT_TACTICS.has(x.theme));
    const strong = themes.filter(x => x.accuracy >= 0.5).slice(0, 5);
    const weak = themes.filter(x => !strong.includes(x)).slice(-5).reverse();
    const themeRow = x => item({
      title: themeName(x.theme), sub: `${x.solved} solved of ${x.attempts} · ${x.failed} failed · ${x.assisted} helped`,
      right: `${Math.round(x.accuracy * 100)}%`, onclick: () => puzzles.practiceTheme(x.theme),
    });
    const reps = profile.repertoires();
    const openingRows = s.openings.sort((a, b) => String(b.last).localeCompare(String(a.last))).slice(0, 8);
    const endgameDone = Object.values(s.endgames).filter(e => e.successes).length;

    panel.replaceChildren(
      head('Progress', `${s.days.streak}-day streak · ${s.days.total} active days`),
      pad(el('div', { class: 'stats' }, stat(s.puzzleRating, 'Puzzle rating'), stat(t.solved, 'Solved'), stat(t.failed, 'Failed'), stat(t.assisted, 'Assisted'),
        stat(total ? `${Math.round(t.solved / total * 100)}%` : '—', 'Clean rate'), stat(Math.max(0, ...Object.values(s.timedBests)), 'Best timed'),
        stat(endgameDone, 'Endgames done'), stat(s.savedGames, 'Saved games')),
      history.length > 1 ? sparkline(history) : el('p', { class: 'note', text: 'Your rating graph appears after two rated puzzles.' })),
      head('Tactical strengths', 'Tap to practice'),
      strong.length ? el('div', { class: 'list' }, ...strong.map(themeRow)) : pad(el('p', { class: 'note', text: 'Needs at least five attempts in a theme.' })),
      head('Needs work'),
      weak.length ? el('div', { class: 'list' }, ...weak.map(themeRow)) : pad(el('p', { class: 'note', text: 'Nothing to show yet.' })),
      head('Opening mastery'),
      pad(...(reps.length || openingRows.length ? [
        ...reps.map(r => {
          const stats = profile.mastery(r.id);
          const values = Object.values(stats);
          const known = values.filter(v => v.streak >= 2).length;
          return bar(r.name, values.length ? known / values.length : 0, `${known} of ${values.length} practiced moves mastered`);
        }),
        ...openingRows.map(o => bar(o.name, o.runs ? o.clean / o.runs : 0, `${o.clean} clean of ${o.runs} runs as ${o.color === 'w' ? 'White' : 'Black'}`)),
      ] : [el('p', { class: 'note', text: 'Play an opening quiz or drill a repertoire.' })])),
      head('Recent training'),
      pad(el('ul', { class: 'history' }, ...profile.history(20).map(activity))),
      head('Your data', profile.storageKind() === 'memory' ? 'Not being saved' : 'Stored on this device'),
      pad(el('p', { class: 'note', text: profile.storageKind() === 'memory'
        ? 'This browser is not allowing storage, so progress will be lost when the page closes.'
        : 'Each device and web address keeps its own progress. Use a backup file to move it.' }),
      actions(
        button('Back up', async () => { await profile.flush(); download(`harbs-board-backup-${new Date().toLocaleDateString('en-CA')}.json`, profile.exportProfile(), 'application/json'); }),
        el('label', { class: 'btn' }, 'Restore', el('input', { type: 'file', accept: '.json', class: 'offscreen', onchange: async e => {
          const file = e.target.files[0];
          e.target.value = '';
          if (!file || !confirm('Replace all progress on this device with the backup?')) return;
          const error = await profile.importProfile(await file.text());
          if (error) app.toast(error, 'error'); else { app.toast('Progress restored'); app.exitMode(); draw(); }
        } })),
        button('Erase all', async () => {
          if (!confirm('Erase all progress, repertoires and saved games on this device? This cannot be undone.')) return;
          app.exitMode();
          await profile.resetProfile();
          draw();
        }))));
  }

  app.onPanel('progress', draw);
  return { draw };
}
