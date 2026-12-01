# Content corrections in 2.0

Checked with chess.js (legality) and Stockfish (solutions). Titles are unchanged.
The originals are in `backups/`.

## Puzzles

| # | Title | Problem | Correction |
|---|---|---|---|
| 1 | Queen Strikes | Qg8+ is not mate | Solution Qg7# |
| 2 | Corner Checkmate | Qb8+ is not mate | Solution Qb7# |
| 3 | Diagonal Finish | Qa8+ is not mate | Solution Qb7# |
| 4 | Driving the King | No mate in one existed | New position, Qc8# |
| 5 | Queen's Final Move | No mate in one existed | New position, Qb3# |
| 6 | Black Queen Mates | Qb1+ is not mate | Solution Qb2# |
| 7 | Queen to the Edge | Qb1+ is not mate | Solution Qb2# |
| 9 | Back Rank Rook | No mate in one existed | New position, Rh8# |
| 10 | Two Rooks Finish | Impossible position | New position, Rg8# |
| 12 | Rook Swings Down | Illegal solution | New position, Ra1# |
| 16 | Black Promotes | Impossible position | White king moved |
| 17 | Pawn Power | Impossible position | White king moved |
| 19 | Key Square | Illegal solution | New position, d5 (Ke6 and Kc6 also accepted) |
| 20 | Shoulder the King | Illegal solution | Solution Ke4 |
| 25 | Fork Again | The move forked nothing | Black king moved |
| 29 | Pinned Knight | Won no material | White bishop added |
| 30 | Pin & Win | Won no material | Pawn added, solution e5 |
| 33 | Fork King & Rook | The fork was a losing choice | New position, Nc7+ |
| 34 | Rook Infiltrates | Led to a level position | New position, three-move mate |
| 36 | Symmetric Strike | Illegal solution | New position, Rxd8# |
| 38 | Double Rook Power | Missed the actual mate | Solution Rxe8# |
| 39 | The Right Rook | Led to a level position | New position, three-move mate |
| 40 | Fork With Check | Lost the knight | Rook and pawns changed |

Also: puzzle 35 now continues to the mate (Rd8+ Re8 Rxe8#); puzzle 32 accepts every
discovered check; in any mate-in-one, every mating move is accepted.

Puzzle 31 (Bishop Pins Knight) is unchanged: Bxe5+ is the best move, but it is a capture with
check rather than a pin and the result is a draw. Several older fork puzzles (21–24) likewise
only reach material equality.

## Openings

- Caro-Kann, Advance Variation: `7... Nc6` was illegal. Now `7... Ne7`, with its note adjusted.

The wording of other move notes was not reviewed.

## Sample games (position generator)

The first two sample games contain an illegal move (at plies 31 and 37). The text is
unchanged; the generator now uses their legal first part instead of discarding them.
