// Endgame and mating exercises. Every position and verdict is checked by
// tools/data/verify-endgames.mjs (exact solver for three pieces, Stockfish otherwise).
// side: the color you play. goal: 'win' | 'draw' | 'survive' (a lost position) | 'mate'.
// hold: moves to last for 'draw'/'survive'. limit: moves allowed for 'mate'.
// promote: reaching a won promotion completes the exercise.
export const ENDGAMES = [
  { cat: 'King and queen', items: [
    { id: 'q1', title: 'Box the king in', fen: '8/8/8/4k3/8/8/8/KQ6 w - - 0 1', side: 'w', goal: 'win', tip: 'Shrink the box with the queen, then bring your king. Leave the lone king a square until you can mate.' },
    { id: 'q2', title: 'Beware of stalemate', fen: '7k/8/8/8/8/8/5Q2/K7 w - - 0 1', side: 'w', goal: 'win', tip: 'The king is already cornered. Walk your own king closer without taking its last move away.' },
    { id: 'q3', title: 'From the far side', fen: '8/8/8/8/3k4/8/8/1Q5K w - - 0 1', side: 'w', goal: 'win', tip: 'A central king must first be driven to the edge.' },
  ] },
  { cat: 'King and rook', items: [
    { id: 'r1', title: 'Cut and approach', fen: '8/8/8/4k3/8/8/8/KR6 w - - 0 1', side: 'w', goal: 'win', tip: 'Use the rook to cut the king off, march your king up, and check when the kings face each other.' },
    { id: 'r2', title: 'Finish on the edge', fen: '4k3/8/4K3/8/8/8/8/7R w - - 0 1', side: 'w', goal: 'win', tip: 'The kings are in opposition. One check is enough.' },
    { id: 'r3', title: 'Hold out against the rook', fen: '8/8/8/4k3/8/8/8/KR6 b - - 0 1', side: 'b', goal: 'survive', hold: 10, tip: 'This position is lost. Stay near the centre and away from the enemy king to last as long as possible.' },
  ] },
  { cat: 'King and pawn', items: [
    { id: 'p1', title: 'King in front on the sixth', fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1', side: 'w', goal: 'win', promote: true, tip: 'With your king on the sixth rank ahead of the pawn, the win does not depend on who moves. Step aside, then advance.' },
    { id: 'p2', title: 'Outside the square', fen: '8/8/8/7k/P7/8/8/7K w - - 0 1', side: 'w', goal: 'win', promote: true, tip: 'The black king cannot catch the pawn. Run.' },
    { id: 'p3', title: 'The rook pawn draw', fen: '1k6/8/1K6/P7/8/8/8/8 b - - 0 1', side: 'b', goal: 'draw', hold: 8, tip: 'A king in the corner in front of a rook pawn cannot be driven out. Stay there.' },
  ] },
  { cat: 'Opposition and key squares', items: [
    { id: 'o1', title: 'Take the opposition', fen: '4k3/8/8/4K3/4P3/8/8/8 b - - 0 1', side: 'b', goal: 'draw', hold: 12, tip: 'Face the white king with one square between you, with White to move.' },
    { id: 'o2', title: 'Seize a key square', fen: '8/8/8/4k3/8/4K3/4P3/8 w - - 0 1', side: 'w', goal: 'draw', hold: 8, tip: 'Black has the opposition here, so White cannot force a win. Check it: try to break through without losing the draw.' },
    { id: 'o3', title: 'King before pawn', fen: '4k3/8/8/8/8/8/2P5/4K3 w - - 0 1', side: 'w', goal: 'win', promote: true, tip: 'Advance the king towards the key squares ahead of the pawn before pushing it.' },
    { id: 'o4', title: 'Win the opposition', fen: '8/4k3/8/4K3/8/8/4P3/8 w - - 0 1', side: 'w', goal: 'win', promote: true, tip: 'The spare pawn move lets you hand the turn to Black at the right moment.' },
  ] },
  { cat: 'Rook endings', items: [
    { id: 'k1', title: 'Lucena: build the bridge', fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1', side: 'w', goal: 'win', tip: 'Check the king further away, put your rook on the fourth rank, then block the checks with it.' },
    { id: 'k2', title: 'Philidor: hold the third rank', fen: '4k3/8/r7/3KP3/8/8/8/7R b - - 0 1', side: 'b', goal: 'draw', hold: 12, tip: 'Keep your rook on your third rank until the pawn steps onto it, then check from far behind.' },
    { id: 'k3', title: 'Rook in front of the pawn', fen: 'R7/P5k1/8/8/8/8/r7/6K1 b - - 0 1', side: 'b', goal: 'draw', hold: 10, tip: 'Keep your rook behind the pawn and your king on g7 or h7. Check the white king if it comes close.' },
  ] },
  { cat: 'Pawn promotion', items: [
    { id: 'm1', title: "Saavedra's underpromotion", fen: '8/8/1KP5/3r4/8/8/8/k7 w - - 0 1', side: 'w', goal: 'win', tip: 'Walk the king down the board to escape the checks. At the end, a queen is not the right piece.' },
    { id: 'm2', title: "Réti's king walk", fen: '7K/8/k1P5/7p/8/8/8/8 w - - 0 1', side: 'w', goal: 'draw', hold: 8, tip: 'Chase two goals at once: move diagonally.' },
    { id: 'm3', title: 'Which promotion?', fen: '8/5P1k/5K2/8/8/8/8/8 w - - 0 1', side: 'w', goal: 'mate', limit: 3, tip: 'Look at what each promotion leaves the black king.' },
  ] },
  { cat: 'Checkmate patterns', items: [
    { id: 'c1', title: 'Back rank', fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', side: 'w', goal: 'mate', limit: 1, tip: 'The pawns trap their own king.' },
    { id: 'c2', title: 'Smothered mate', fen: '6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1', side: 'w', goal: 'mate', limit: 1, tip: 'A knight check needs no line, so a crowded king cannot answer it.' },
    { id: 'c3', title: "Philidor's legacy", fen: 'r6k/6pp/7N/8/2Q5/8/8/6K1 w - - 0 1', side: 'w', goal: 'mate', limit: 2, tip: 'Force the rook to take the last escape square.' },
    { id: 'c4', title: 'Arabian mate', fen: '7k/R7/5N2/8/8/8/8/6K1 w - - 0 1', side: 'w', goal: 'mate', limit: 1, tip: 'Knight and rook cover for each other in the corner.' },
    { id: 'c5', title: "Boden's mate", fen: '2kr4/3p4/8/8/5B2/8/4B3/6K1 w - - 0 1', side: 'w', goal: 'mate', limit: 1, tip: 'Two bishops on crossing diagonals.' },
    { id: 'c6', title: 'Two-rook ladder', fen: '4k3/8/8/8/8/8/R7/1R4K1 w - - 0 1', side: 'w', goal: 'mate', limit: 2, tip: 'One rook holds a rank while the other checks on the next.' },
    { id: 'c7', title: "Anastasia's mate", fen: '5r1k/4Nppp/8/4R3/8/8/2Q5/6K1 w - - 0 1', side: 'w', goal: 'mate', limit: 2, tip: 'Open the h-file for the rook while the knight takes the flight squares.' },
  ] },
];
