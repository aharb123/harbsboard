// Puzzle list, filter and saved progress.
import { PUZZLES } from '../../data/puzzles.js';
import { $, el, segmented, load, save } from '../ui/dom.js';

const KEY = 'harb.solved';
export const stars = d => '★'.repeat(d) + '☆'.repeat(3 - d);

export function initPuzzles({ onStart }) {
  const solved = new Set(load(KEY, []));
  let filter = 'all';
  let activeId = null;
  const visible = () => PUZZLES.filter(p => filter === 'all' || p.theme === filter);

  const render = () => {
    const list = visible();
    const done = list.filter(p => solved.has(p.id)).length;
    $('puzzleSolved').textContent = `${solved.size} solved`;
    $('puzzleProgress').textContent = `${done} / ${list.length}`;
    $('puzzleBar').max = list.length;
    $('puzzleBar').value = done;
    $('puzzleList').replaceChildren(...list.map((p, i) => el('button', {
      type: 'button',
      class: 'puzzle-item' + (solved.has(p.id) ? ' solved' : '') + (p.id === activeId ? ' active' : ''),
      onclick: () => onStart(p),
    },
      el('span', { class: 'num', text: solved.has(p.id) ? '✓' : String(i + 1) }),
      el('span', { class: 'info' }, el('b', { text: p.title }), el('small', { text: `${p.theme} · ${p.type}` })),
      el('span', { class: 'stars', text: stars(p.diff) }))));
  };

  segmented($('puzzleFilter'), filter, value => { filter = value; render(); });
  render();

  return {
    markSolved(id) { solved.add(id); save(KEY, [...solved]); render(); },
    setActive(id) { activeId = id; render(); },
    next(current) {
      const list = visible();
      return list[(list.findIndex(p => p.id === current?.id) + 1) % list.length];
    },
  };
}
