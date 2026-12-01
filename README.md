# Harb's Board 2.0

A personal, offline chess academy. Plain HTML, CSS and JavaScript; every library, piece and
engine file is in this folder. Needs [Node.js](https://nodejs.org) to serve it. Nothing to install.

## Start on this laptop

Double-click **start.bat**, or run:

```powershell
node server/serve.js --open
```

Then use http://localhost:8123. Keep the window open. (Opening `index.html` directly does not work.)

After the first visit, Chrome and Edge keep an offline copy, so http://localhost:8123 still opens
when the server is not running. You can also install it from the address bar.

## Phones, over your Wi-Fi

Double-click **start-phone.bat** and open the `http://192.168.…:8123` address it prints.
If Windows asks, allow Node.js on **private** networks only. While this runs, anyone on that
Wi-Fi can open the app (only the app files are served).

In this mode the phone needs the laptop to be on and reachable.

## Phones, fully offline (optional, one-time setup)

Browsers keep an offline copy only from a secure (HTTPS) address, so the phone must trust a
certificate made on your laptop.

1. On the laptop run `node server/make-cert.js` (uses the OpenSSL that comes with Git).
2. Run **start-phone.bat**.
3. On the phone open `http://<laptop address>:8123/harbs-board-ca.crt` and install it:
   - **iPhone:** use Safari. Settings → Profile Downloaded → Install, then Settings → General →
     About → Certificate Trust Settings → switch on *Harbs Board local authority*.
   - **Android:** Settings → Security → Encryption & credentials → Install a certificate →
     CA certificate. Menu names vary by phone.
4. Open the `https://<laptop address>:8124` address it prints. Wait until **More** shows
   “Saved for offline use”, then use the browser's **Add to Home Screen**.

Trusting a certificate is a security decision. This one can only vouch for private network
addresses and `localhost`, and its private key stays in
`%LOCALAPPDATA%\harbs-board\certs`, outside this folder. Remove it from the phone if you stop
using the app. If the laptop's address changes, run step 1 again and repeat step 4.

## Using it

The navigation under the title stays on screen as you scroll.

- **Board:** move list, PGN and FEN. **Play:** engine games, hints, evaluation, random positions.
- **Puzzles:** adaptive, filtered practice, 3 and 5 minute challenges, and your original 40.
- **Openings:** your lessons and quizzes, plus a searchable encyclopedia.
- **Repertoire:** create one, choose **Build on board**, play the moves, **Save line**, then **Drill**.
- **Games:** historical games, your saved games and PGN import.
- **Endgames:** exercises with win, draw or loss labels.
- **Tools:** position editor, blindfold mode and visualization drills.
- **Progress:** statistics, and **Back up / Restore** for your data.

Move by dragging, or tap a piece and then its destination. Keys: ← → step, ↑ ↓ start or end,
F flips. Right-drag draws arrows.

## Single-file copy (optional)

`dist/Harbs-Board-2.html` is everything in one file, for moving to a phone. Rebuild it after
changes with `node tools/build-single.cjs <folder that has node_modules/esbuild>`. Whether a
phone can run a local HTML file depends on the app used to open it.

## Layout of the code

| Folder | Role |
|---|---|
| `js/app.js` | Controller: board, engine, current exercise, navigation, session saving |
| `js/core` | Game state (chess.js is the only rules authority), scripted lines, endgame solver |
| `js/board`, `js/engine` | Chessground adapter and sounds; Stockfish worker client |
| `js/features` | Puzzles, openings, repertoire, games, endgames, blindfold, editor, progress |
| `js/profile` | Local storage and the learning-profile functions |
| `js/ai/tools.js` | Command layer for a future AI coach (no model connected) |
| `data` | Puzzles, openings, games and exercises |
| `vendor`, `pieces` | Bundled libraries, engine and piece images |
| `backups` | The original app and the Phase 1 version |

For the future coach, `harb.tools` offers board control (`readBoard`, `playMove`, `drawArrows`,
`highlightSquares`, `loadPosition`, `analyzeGame`) and read access to learning data
(`getProfile`, `getHistory`, `getRepertoires`, `getSavedGames`, `listNotes`, `saveNote`).

Data sources and limitations: [docs/DATA.md](docs/DATA.md). Content corrections made to your
original material: [docs/CONTENT-FIXES.md](docs/CONTENT-FIXES.md). Licences: [LICENSES.txt](LICENSES.txt).
