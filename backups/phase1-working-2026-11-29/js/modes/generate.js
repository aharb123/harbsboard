// Jump into a sample game at a chosen stage.
import { GAMES } from '../../data/games.js';
import { parseLine } from '../core/game.js';

export function generatePosition(moveNumber) {
  const plies = moveNumber * 2;
  // Some sample games have a typo late on; their legal opening part is still used.
  const usable = GAMES.map(text => parseLine(text).moves).filter(m => m.length >= plies);
  if (!usable.length) return null;
  return usable[Math.floor(Math.random() * usable.length)].slice(0, plies);
}
