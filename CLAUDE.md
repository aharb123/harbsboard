# Harb's Board (Chess Academy)

Personal offline chess academy. Plain HTML/CSS/JS, no build step, no dependencies. Details: `README.md`, `docs/`.
Code map: `js/app.js` controller; `js/core` rules/state; `js/board`, `js/engine` board + Stockfish; `js/features` puzzles, openings, repertoire, games, endgames, tools, progress; `js/profile` storage; `data/` content; `vendor/`, `pieces/` bundled libs. `backups/` and `dist/` are generated or archival, so don't edit them.

## Dev environment (LOLO Studios Dev Lab)
- This folder IS the served folder and the git working copy (`origin` = `github.com/aharb123/harbsboard`, branch `main`).
- Served by `C:\DevServer\server.js` (node, port 8080). Do not edit the Dev Lab server unless asked.
  - PC: http://localhost:8080/chess/
  - Phone: http://192.168.1.156:8080/chess/ (the LAN IP can change)
- Live reload: the server injects an SSE script and reloads open pages about 0.75 s after a change in `css/ js/ data/ icons/ pieces/ vendor/` or in `index.html`, `manifest.webmanifest`, `LICENSES.txt`.
  - Not watched: `sw.js`, `CLAUDE.md`, `README.md`, `docs/`. After editing `sw.js`, reload manually.
  - Check with `curl -sN --max-time 5 http://localhost:8080/__reload` while touching a watched file. It should print `event: reload`.
- Line endings: `core.autocrlf=true`; CRLF-only diffs are noise.

## Workflow (standing rules from the user)
1. **Start of session:** read this file, then `git status -sb` and `git fetch`. If there are local changes, show them and don't pull over them. Otherwise `git pull --ff-only`.
2. **Edit local files directly** so the user can test on PC and phone immediately. No branches or PRs unless asked.
3. **Do NOT commit or push until the user explicitly approves.** Approval of one change is not approval of later ones.
4. **If the user rejects an update, revert only that update** (undo just those edits, or `git restore <files>` for files only that update touched). Never `reset --hard` or `checkout .` across the whole tree, because other pending, unapproved changes may live there.
5. **After approval:** commit only the approved files, with a short message, then `git push` to `main`. Report the commit hash. The user then continues from their laptop.
6. Keep several pending changes separable: list which files each one touched.

## Testing and token economy
- Keep testing proportionate. For CSS/text tweaks, rely on live reload and the user's eyes. For logic changes, run a focused check (`node --check <file>`, or a small node/console assertion) and not a full suite.
- Don't screenshot or open a browser unless a visual check can't be reasoned out or the user asks.
- Read only the files needed (grep first). Don't re-read files just edited. Keep replies short: what changed, which files, what to look at.
- Chess rules come only from chess.js. Don't reimplement legality checks.
