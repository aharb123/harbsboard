// Opening study list and quiz picker data.
import { OPENINGS } from '../../data/openings.js';
import { parseLine } from '../core/game.js';
import { $, el, segmented } from '../ui/dom.js';

export const LINES = ['white', 'black'].flatMap(color => OPENINGS[color].flatMap(opening =>
  opening.variations.map(v => ({
    color, opening: opening.name, name: v.name, text: v.moves, notes: v.notes || [],
    id: `${color}:${opening.name}:${v.name}`,
  }))));

export const lineMoves = line => parseLine(line.text).moves;

export function initOpenings({ onStudy, onQuiz }) {
  const list = $('openingList');
  let color = 'white';
  let activeId = null;

  const render = () => {
    const groups = OPENINGS[color].map(opening => {
      const lines = LINES.filter(l => l.color === color && l.opening === opening.name);
      const body = el('div', { class: 'op-lines' }, ...lines.map(line => el('button', {
        type: 'button', class: 'op-line' + (line.id === activeId ? ' active' : ''), 'data-id': line.id,
        onclick: () => onStudy(line),
      }, el('b', { text: line.name }), el('small', { text: line.text.split(' ').slice(0, 6).join(' ') + '…' }))));
      const group = el('details', { class: 'op-group', open: lines.some(l => l.id === activeId) },
        el('summary', {}, el('b', { text: opening.name }), el('small', { text: `${lines.length} variations` })), body);
      group.name = 'openings'; // one open at a time where supported
      return group;
    });
    list.replaceChildren(...groups);
  };

  segmented($('openingColor'), color, value => { color = value; render(); });

  const select = $('quizSelect');
  const optgroups = new Map();
  LINES.forEach((line, index) => {
    const key = line.color + line.opening;
    if (!optgroups.has(key)) {
      const group = el('optgroup', { label: `${line.color === 'white' ? '⬜' : '⬛'} ${line.opening}` });
      optgroups.set(key, group);
      select.append(group);
    }
    optgroups.get(key).append(el('option', { value: String(index), text: line.name }));
  });
  $('startQuiz').addEventListener('click', () => onQuiz(select.value === 'random' ? null : LINES[+select.value]));

  render();
  return {
    setActive(id) {
      activeId = id;
      for (const b of list.querySelectorAll('.op-line')) b.classList.toggle('active', b.dataset.id === id);
    },
  };
}
