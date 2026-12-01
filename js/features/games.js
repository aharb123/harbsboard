// Historical games and the user's own saved or imported games.
import { Game, parseUci, toUci, START_FEN } from '../core/game.js';
import { historicalGames, openingBook, positionKey } from '../data.js';
import * as profile from '../profile/profile.js';
import { $, el, head, pad, actions, button, seg, select, item } from '../ui/dom.js';

const MAX_FILE = 5 * 1048576;
const MAX_GAMES = 1000;

export function initGames(app) {
  const { game } = app;
  const panel = $('panel-games');
  let source = 'historical';
  let query = '';
  let result = '';
  let historical = null;
  let book = null;

  /** Turn a record into a loaded line. Returns false if it cannot be read. */
  function parse(record) {
    if (record.pgn) {
      const g = new Game();
      return g.load(record.pgn) ? null : g;
    }
    const probe = new game.chess.constructor();
    try { for (const san of record.moves.split(' ')) probe.move(san); } catch { return null; }
    const g = new Game();
    g.loadLine(probe.history({ verbose: true }));
    return g;
  }

  function openingOf(moves) {
    if (!book) return '';
    for (let i = Math.min(moves.length, 40) - 1; i >= 0; i--) {
      const found = book.byKey.get(positionKey(moves[i].after));
      if (found) return `${found.eco} · ${found.name}`;
    }
    return '';
  }

  const title = r => `${r.white || '?'} – ${r.black || '?'}`;
  const detail = r => [r.year, r.event, r.result].filter(Boolean).join(' · ');

  function view(record, { resume = false } = {}) {
    const loaded = parse(record);
    if (!loaded) return app.toast('That game could not be read', 'error');
    const opening = openingOf(loaded.moves);
    const mode = {
      kind: 'history',
      snapshot: () => ({ kind: 'history', id: record.id, source: record.pgn ? 'mine' : 'historical' }),
      card() {
        const onGame = game.startFen === loaded.startFen && game.moves.length === loaded.moves.length &&
          game.moves.every((m, i) => m.san === loaded.moves[i].san);
        const body = [el('p', { text: detail(record) }), opening ? el('p', { text: opening }) : null,
          record.note ? el('p', { class: 'note', text: record.note }) : null,
          record.source ? el('p', { class: 'note', text: `Score: Wikipedia, “${record.source}” (CC BY-SA 4.0).` }) : null];
        const list = [];
        if (!onGame) {
          body.push(el('p', { text: 'You are exploring your own variation.' }));
          list.push(button('Back to the game', () => view(record), 'primary'));
        }
        list.push(
          button('Play from here', () => app.practiceFrom(game.fen(), game.turn)),
          button('Analyze', () => app.analyse()),
          button('Save position', () => { profile.savePosition(game.fen(), `${title(record)}, move ${Math.floor(game.ply / 2) + 1}`); app.toast('Position saved'); }),
          button('Close', () => app.exitMode()));
        return { kind: record.name || 'Game replay', title: title(record), body, actions: list };
      },
    };
    app.setMode(mode, { side: 'w' });
    if (!resume) {
      game.loadLine(loaded.moves, {
        startFen: loaded.startFen, ply: 0,
        headers: { ...loaded.headers, White: record.white || '?', Black: record.black || '?', Result: record.result || '*', ...(record.event && { Event: record.event }) },
      });
    }
    app.showBoard();
    draw();
  }

  /** Split a PGN file into games and keep the readable ones. */
  async function importFiles(files) {
    let added = 0, skipped = 0;
    for (const file of files) {
      if (file.size > MAX_FILE) { app.toast(`${file.name} is larger than 5 MB`, 'error'); continue; }
      const text = (await file.text()).replace(/^﻿/, '').replace(/\r\n?/g, '\n');
      const chunks = text.split(/\n(?=\[Event )/).filter(c => c.trim());
      const records = [];
      for (const chunk of chunks) {
        if (added + records.length >= MAX_GAMES) { skipped++; continue; }
        const g = new Game();
        if (g.load(chunk) || !g.moves.length) { skipped++; continue; }
        const h = g.headers;
        const known = v => (v && !/^\?+(\.\?+)*$/.test(v) ? v : '');
        records.push({
          white: known(h.White) || 'White', black: known(h.Black) || 'Black', event: known(h.Event),
          year: Number(String(h.Date || '').slice(0, 4)) || '', result: h.Result || '*', pgn: g.pgn(),
        });
      }
      added += profile.saveGames(records);
    }
    app.toast(added ? `Imported ${added} game${added === 1 ? '' : 's'}${skipped ? `, skipped ${skipped}` : ''}` : 'No readable games found', added ? '' : 'error');
    source = 'mine';
    draw();
  }

  function saveCurrent() {
    if (!game.moves.length) return app.toast('There are no moves to save', 'error');
    if (app.exerciseActive()) return app.toast('Finish or close the exercise first', 'error');
    const white = prompt('White player', game.headers.White && game.headers.White !== '?' ? game.headers.White : 'Me');
    if (white === null) return;
    const black = prompt('Black player', game.headers.Black && game.headers.Black !== '?' ? game.headers.Black : 'Opponent');
    if (black === null) return;
    const status = game.status();
    profile.saveGames([{
      white, black, event: '', year: new Date().getFullYear(),
      result: status.kind === 'mate' ? (game.turn === 'w' ? '0-1' : '1-0') : status.kind === 'draw' ? '1/2-1/2' : game.headers.Result || '*',
      pgn: game.pgn(),
    }]);
    app.toast('Game saved');
    source = 'mine';
    draw();
  }

  function draw() {
    if (panel.hidden) return;
    const records = source === 'mine' ? profile.savedGames().reverse() : historical || [];
    const results = el('div', { class: 'list' });
    const show = () => {
      const words = query.toLowerCase().split(/\s+/).filter(Boolean);
      const found = records.filter(r => (!result || r.result === result) &&
        words.every(w => `${r.white} ${r.black} ${r.year} ${r.event} ${r.name || ''} ${r.opening || ''}`.toLowerCase().includes(w)));
      results.replaceChildren(...found.slice(0, 200).map(r => item({
        title: r.name || title(r), sub: `${r.name ? title(r) + ' · ' : ''}${detail(r)}${r.opening ? ' · ' + r.opening : ''}`,
        active: app.mode?.kind === 'history' && app.mode.snapshot().id === r.id,
        onclick: () => view(r),
        onremove: source === 'mine' ? () => { if (confirm('Delete this game?')) { profile.deleteGame(r.id); draw(); } } : null,
      })));
      if (!found.length) results.append(el('p', { class: 'empty', text: source === 'mine' && !records.length ? 'No saved games yet.' : 'Nothing matches.' }));
    };
    const search = el('input', { type: 'search', id: 'gameSearch', placeholder: 'Player, year, event, opening…', value: query, 'aria-label': 'Search games' });
    search.addEventListener('input', () => { query = search.value; show(); });
    const file = el('input', { type: 'file', accept: '.pgn,.txt', multiple: true, class: 'offscreen', onchange: e => { importFiles([...e.target.files]); e.target.value = ''; } });
    panel.replaceChildren(
      head('Games', source === 'historical' ? 'Historical collection' : 'Saved & imported'),
      pad(seg([['historical', 'Historical'], ['mine', 'My games']], source, v => { source = v; draw(); }, 'Collection'),
        el('div', { class: 'quiz-row' }, search,
          select([['', 'Any result'], ['1-0', 'White won'], ['0-1', 'Black won'], ['1/2-1/2', 'Draw']], result, v => { result = v; show(); }, 'Result')),
        actions(el('label', { class: 'btn' }, 'Import PGN files', file), button('Save current game', saveCurrent))),
      results);
    show();
  }

  Promise.all([historicalGames(), openingBook()]).then(([list, b]) => {
    book = b;
    historical = list.map(r => {
      const loaded = parse(r);
      return { ...r, opening: loaded ? openingOf(loaded.moves) : '' };
    });
    draw();
  }).catch(error => console.error(error));

  app.onPanel('games', draw);
  app.onRestore('history', async saved => {
    book = await openingBook().catch(() => null);
    const list = saved.source === 'mine' ? profile.savedGames() : await historicalGames();
    const record = list.find(r => r.id === saved.id);
    if (record) view(record, { resume: true });
  });
  return { view, saveCurrent, START_FEN, parseUci, toUci };
}
