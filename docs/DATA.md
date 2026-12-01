# Datasets, licences and limitations

## Bundled data

| File | Contents | Source and licence |
|---|---|---|
| `data/puzzles/lichess.csv` (1.4 MB) | 10,000 puzzles: 3,300 below 1200, 4,200 from 1200–1799, 2,500 at 1800+ | [Lichess puzzle database](https://database.lichess.org/#puzzles), export dated 2026-11-01, **CC0** |
| `data/openings.tsv` (0.6 MB) | 3,865 named opening lines with ECO codes | [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings), **CC0** (`data/openings-CC0.txt`) |
| `data/historical.json` (10 KB) | 20 notable games, 1834–2021: moves and basic facts only | English Wikipedia articles (each game names its article), **CC BY-SA 4.0** |
| `data/openings.js`, `data/puzzles.js`, `data/games.js` | The original lessons, 40 puzzles and sample games | Your original app, with the corrections in `CONTENT-FIXES.md` |
| `data/endgames.js` | 26 endgame and mating exercises | Written for this app; positions include well-known theoretical ones (Lucena, Philidor, Saavedra, Réti) |

Software and piece licences are in `LICENSES.txt`.

## How the data was checked

- **Puzzles:** selected from the first 70 MB of the export (about 1.4 million rows; the file is
  ordered by random id). Kept only puzzles with rating deviation ≤ 90, popularity ≥ 85 and
  300 or more plays, spread across rating bands, themes and game phases. All 10,000 replay
  legally; every puzzle labelled as mate ends in mate. Solutions are Lichess's own and were
  not re-analysed with an engine here.
- **Openings:** all lines replay legally.
- **Games:** all moves replay legally, and each game either ends in mate or has its outcome
  stated beside the last move. Names, years and venues are as Wikipedia's list gives them;
  they were not checked against a second source. Seven candidates were left out because the
  score could not be extracted completely.
- **Endgames:** positions are legal; verdicts were confirmed with the exact solver (three
  pieces) or Stockfish (the rest).

Rebuild scripts are in `tools/data/`.

## Limitations

- **Devices:** tested only in desktop Chrome, including simulated iPhone and Android screens
  and touch. Not tested on physical phones or in Safari.
- **Storage:** progress is stored per browser and per address. `localhost`, a Wi-Fi address and
  the single-file copy each have their own. Use **Progress → Back up / Restore** to move it.
  Phones may clear stored data for sites that are rarely opened, so keep a backup.
- **Rating:** the adaptive puzzle rating is a simple Elo estimate. It is not a Lichess rating.
  It changes only on a puzzle's first attempt.
- **Opening explanations:** written notes exist only for the original White lessons. Encyclopedia
  lines show them where a position matches; otherwise there is no explanation.
- **Book moves:** "also a book move" means the position appears in the opening database; it says
  nothing about how good the move is.
- **Endgames:** positions with more than three pieces are judged by Stockfish with a short search,
  which can occasionally misjudge. The exact solver takes a few seconds the first time. It
  ignores the fifty-move rule.
- **Games:** the historical collection is small; import PGN files to add more (5 MB per file,
  1,000 games per import; side variations are not kept).
- **Timed challenges** are not resumed after a reload.
- **Position editor** does not handle Chess960 castling.
