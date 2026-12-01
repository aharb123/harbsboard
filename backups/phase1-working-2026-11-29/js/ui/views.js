// Read-only views of game state.
import { $, el } from './dom.js';

export function renderMoveList(game, goTo) {
  const list = $('moves');
  const plies = game.moves.length;
  $('moveCount').textContent = `${plies} ${plies === 1 ? 'ply' : 'plies'}`;
  if (!plies) {
    list.replaceChildren(el('p', { class: 'empty', text: 'No moves yet.' }));
    return;
  }
  const button = (ply, label, extra = '') => el('button', {
    type: 'button', class: `move ${extra}${game.ply === ply ? ' current' : ''}`, text: label, onclick: () => goTo(ply),
  });
  const rows = [button(0, '(starting position)', 'start')];
  const [, turn, , , , number] = game.startFen.split(' ');
  const offset = turn === 'b' ? 1 : 0;
  const first = Number(number) || 1;
  for (let slot = 0; slot < plies + offset; slot += 2) {
    const cells = [el('span', { class: 'num', text: `${first + slot / 2}.` })];
    for (const index of [slot - offset, slot + 1 - offset]) {
      if (index < 0) cells.push(el('span', { class: 'move blank', text: '…' }));
      else if (index < plies) cells.push(button(index + 1, game.moves[index].san));
      else cells.push(el('span'));
    }
    rows.push(el('div', { class: 'move-row' }, ...cells));
  }
  list.replaceChildren(...rows);
  const current = list.querySelector('.current');
  if (current) {
    // Scroll the list only; never the page.
    const c = current.getBoundingClientRect(), l = list.getBoundingClientRect();
    if (c.top < l.top) list.scrollTop -= l.top - c.top + 4;
    else if (c.bottom > l.bottom) list.scrollTop += c.bottom - l.bottom + 4;
  }
}

export function renderPlayers(game, orientation) {
  const { taken, lead } = game.captured();
  const sides = orientation === 'w' ? { Top: 'b', Bottom: 'w' } : { Top: 'w', Bottom: 'b' };
  for (const [slot, color] of Object.entries(sides)) {
    const strip = $('player' + slot);
    const other = color === 'w' ? 'b' : 'w';
    const advantage = color === 'w' ? lead : -lead;
    strip.querySelector('.player-name').textContent = color === 'w' ? 'White' : 'Black';
    strip.querySelector('.captured').replaceChildren(...taken[color].map(type =>
      el('i', { class: `mini ${({ p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen' })[type]} ${other === 'w' ? 'white' : 'black'}` })));
    strip.querySelector('.advantage').textContent = advantage > 0 ? `+${advantage}` : '';
    strip.classList.toggle('to-move', game.turn === color);
  }
}
