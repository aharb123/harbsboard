// Openings and move notes from the original Harb's Board.
export const OPENINGS = {
 "white": [
  {
   "name": "Ruy Lopez",
   "variations": [
    {
     "name": "Main Line (Morphy)",
     "moves": "1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5 7. Bb3 d6 8. c3 O-O 9. h3",
     "notes": [
      {
       "label": "1. e4",
       "note": "Control the center immediately. Opens lines for the bishop and queen."
      },
      {
       "label": "1... e5",
       "note": "Black mirrors, fighting for central space."
      },
      {
       "label": "2. Nf3",
       "note": "Attack the e5 pawn and develop the knight toward the center."
      },
      {
       "label": "2... Nc6",
       "note": "Black defends e5 with a natural developing move."
      },
      {
       "label": "3. Bb5",
       "note": "The Ruy Lopez move. Pin the Nc6 that defends e5 — indirect pressure on the center."
      },
      {
       "label": "3... a6",
       "note": "The Morphy Defense. Black challenges the bishop immediately."
      },
      {
       "label": "4. Ba4",
       "note": "Retreat but keep the pin alive. Trading on c6 would give Black the bishop pair."
      },
      {
       "label": "4... Nf6",
       "note": "Black counter-attacks e4 while developing."
      },
      {
       "label": "5. O-O",
       "note": "Castle early. King safety first, and the rook activates on the e-file later."
      },
      {
       "label": "5... Be7",
       "note": "Black prepares to castle."
      },
      {
       "label": "6. Re1",
       "note": "Overprotect e4. The rook will be very active here supporting the pawn."
      },
      {
       "label": "6... b5",
       "note": "Black kicks the bishop off a4."
      },
      {
       "label": "7. Bb3",
       "note": "The bishop retreats to a safe diagonal, still eyeing f7."
      },
      {
       "label": "7... d6",
       "note": "Black solidifies the center and prepares Be6 or Nd7."
      },
      {
       "label": "8. c3",
       "note": "Prepare d4 — White wants to build a strong pawn center."
      },
      {
       "label": "8... O-O",
       "note": "Black castles, completing basic development."
      },
      {
       "label": "9. h3",
       "note": "Prevent Bg4 pinning the Nf3. A useful waiting move before the central break d4."
      }
     ]
    },
    {
     "name": "Berlin Defense",
     "moves": "1. e4 e5 2. Nf3 Nc6 3. Bb5 Nf6 4. O-O Nxe4 5. d4 Nd6 6. Bxc6 dxc6 7. dxe5 Nf5 8. Qxd8+ Kxd8",
     "notes": [
      {
       "label": "1. e4",
       "note": "Open game, seize the center."
      },
      {
       "label": "1... e5",
       "note": "Black meets in kind."
      },
      {
       "label": "2. Nf3",
       "note": "Attack e5 and develop."
      },
      {
       "label": "2... Nc6",
       "note": "Defend e5 naturally."
      },
      {
       "label": "3. Bb5",
       "note": "Ruy Lopez — pin the knight."
      },
      {
       "label": "3... Nf6",
       "note": "The Berlin Defense. Black counter-attacks e4 immediately rather than defending."
      },
      {
       "label": "4. O-O",
       "note": "Castle and prepare the coming complications safely."
      },
      {
       "label": "4... Nxe4",
       "note": "Black takes the pawn. The Berlin endgame begins."
      },
      {
       "label": "5. d4",
       "note": "Strike the center, open lines, regain the pawn."
      },
      {
       "label": "5... Nd6",
       "note": "The knight retreats, simultaneously threatening the bishop on b5."
      },
      {
       "label": "6. Bxc6",
       "note": "Trade off to double Black's pawns before recapturing."
      },
      {
       "label": "6... dxc6",
       "note": "Black recaptures, accepting the structural weakness for the bishop pair."
      },
      {
       "label": "7. dxe5",
       "note": "White wins back the material and gains a strong passed e-pawn."
      },
      {
       "label": "7... Nf5",
       "note": "Best square for the knight, targeting the e3 square."
      },
      {
       "label": "8. Qxd8+",
       "note": "Force the famous Berlin Endgame. White has the better structure; Black has activity."
      },
      {
       "label": "8... Kxd8",
       "note": "Black must recapture with the king, losing castling rights. The endgame favors White long-term."
      }
     ]
    },
    {
     "name": "Exchange Variation",
     "moves": "1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Bxc6 dxc6 5. O-O f6 6. d4 exd4 7. Nxd4",
     "notes": [
      {
       "label": "1. e4",
       "note": "Central control."
      },
      {
       "label": "1... e5",
       "note": "Black answers."
      },
      {
       "label": "2. Nf3",
       "note": "Develop and pressure e5."
      },
      {
       "label": "2... Nc6",
       "note": "Protect e5."
      },
      {
       "label": "3. Bb5",
       "note": "Ruy Lopez — the pin."
      },
      {
       "label": "3... a6",
       "note": "Challenge the bishop."
      },
      {
       "label": "4. Bxc6",
       "note": "The Exchange Variation. White gives up the bishop to double Black's pawns immediately."
      },
      {
       "label": "4... dxc6",
       "note": "Black must recapture. The c6 pawn creates long-term weaknesses."
      },
      {
       "label": "5. O-O",
       "note": "Castle quickly. White's plan is a kingside attack exploiting Black's weakened structure."
      },
      {
       "label": "5... f6",
       "note": "Black shores up e5 and prepares Be6."
      },
      {
       "label": "6. d4",
       "note": "Strike the center now. White aims to open the position and exploit the bishop pair."
      },
      {
       "label": "6... exd4",
       "note": "Black releases the tension."
      },
      {
       "label": "7. Nxd4",
       "note": "White regains and dominates the center with active pieces and a clear structural edge."
      }
     ]
    },
    {
     "name": "Closed Variation",
     "moves": "1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5 7. Bb3 O-O 8. c3 d6 9. h3 Na5 10. Bc2 c5 11. d4",
     "notes": [
      {
       "label": "1. e4",
       "note": "Open the game."
      },
      {
       "label": "1... e5",
       "note": "Symmetric response."
      },
      {
       "label": "2. Nf3",
       "note": "Pressure e5."
      },
      {
       "label": "2... Nc6",
       "note": "Protect e5."
      },
      {
       "label": "3. Bb5",
       "note": "The pin — Ruy Lopez."
      },
      {
       "label": "3... a6",
       "note": "Challenge the bishop."
      },
      {
       "label": "4. Ba4",
       "note": "Maintain the pin."
      },
      {
       "label": "4... Nf6",
       "note": "Counter-attack e4."
      },
      {
       "label": "5. O-O",
       "note": "Safety and rook activation."
      },
      {
       "label": "5... Be7",
       "note": "Prepare castling."
      },
      {
       "label": "6. Re1",
       "note": "Bolster e4."
      },
      {
       "label": "6... b5",
       "note": "Kick the bishop."
      },
      {
       "label": "7. Bb3",
       "note": "Solid retreat on a strong diagonal."
      },
      {
       "label": "7... O-O",
       "note": "Black castles."
      },
      {
       "label": "8. c3",
       "note": "Prepare d4 — the Closed Ruy Lopez structure begins here."
      },
      {
       "label": "8... d6",
       "note": "Solid center defense."
      },
      {
       "label": "9. h3",
       "note": "Stop Bg4. Essential before pushing d4."
      },
      {
       "label": "9... Na5",
       "note": "Black attacks the bishop and plans c5 to build a queenside bind."
      },
      {
       "label": "10. Bc2",
       "note": "The bishop retreats to a safe square, keeping the diagonal open."
      },
      {
       "label": "10... c5",
       "note": "Black challenges d4 and stakes queenside space."
      },
      {
       "label": "11. d4",
       "note": "The central break. White finally executes the plan after careful preparation."
      }
     ]
    }
   ]
  },
  {
   "name": "Italian Game",
   "variations": [
    {
     "name": "Giuoco Piano",
     "moves": "1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 6. cxd4 Bb4+ 7. Nc3",
     "notes": [
      {
       "label": "1. e4",
       "note": "Control the center."
      },
      {
       "label": "1... e5",
       "note": "Black mirrors."
      },
      {
       "label": "2. Nf3",
       "note": "Develop and attack e5."
      },
      {
       "label": "2... Nc6",
       "note": "Defend e5."
      },
      {
       "label": "3. Bc4",
       "note": "The Italian — aim at f7, the weakest square in Black's position."
      },
      {
       "label": "3... Bc5",
       "note": "Mirror move. Black also targets f2 and fights for the center."
      },
      {
       "label": "4. c3",
       "note": "Prepare d4. White builds a strong pawn center step by step."
      },
      {
       "label": "4... Nf6",
       "note": "Develop and pressure e4."
      },
      {
       "label": "5. d4",
       "note": "The central break. White stakes full control of the center."
      },
      {
       "label": "5... exd4",
       "note": "Black eliminates the center pawn."
      },
      {
       "label": "6. cxd4",
       "note": "Recapture, opening the c-file and gaining a strong pawn center."
      },
      {
       "label": "6... Bb4+",
       "note": "Black checks and disrupts White's development."
      },
      {
       "label": "7. Nc3",
       "note": "Block the check with a developing move. White accepts a slight pin to keep the center strong."
      }
     ]
    },
    {
     "name": "Evans Gambit",
     "moves": "1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. b4 Bxb4 5. c3 Ba5 6. d4 exd4 7. O-O",
     "notes": [
      {
       "label": "1. e4",
       "note": "Open game."
      },
      {
       "label": "1... e5",
       "note": "Black answers."
      },
      {
       "label": "2. Nf3",
       "note": "Attack e5."
      },
      {
       "label": "2... Nc6",
       "note": "Defend e5."
      },
      {
       "label": "3. Bc4",
       "note": "Italian setup — aim at f7."
      },
      {
       "label": "3... Bc5",
       "note": "Black mirrors."
      },
      {
       "label": "4. b4",
       "note": "The Evans Gambit! White sacrifices a pawn to gain time and open lines."
      },
      {
       "label": "4... Bxb4",
       "note": "Black accepts the pawn."
      },
      {
       "label": "5. c3",
       "note": "Gain a tempo attacking the bishop while preparing d4."
      },
      {
       "label": "5... Ba5",
       "note": "Best retreat — the bishop stays on the a5-e1 diagonal."
      },
      {
       "label": "6. d4",
       "note": "Strike the center immediately. White gets two center pawns and a huge attack for the pawn."
      },
      {
       "label": "6... exd4",
       "note": "Black captures, opening lines further."
      },
      {
       "label": "7. O-O",
       "note": "Castle and prepare to use the f1 rook in the coming attack. White has enormous compensation."
      }
     ]
    },
    {
     "name": "Two Knights Defense",
     "moves": "1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 d5 5. exd5 Na5 6. Bb5+ c6 7. dxc6 bxc6 8. Be2 h6 9. Nf3",
     "notes": [
      {
       "label": "1. e4",
       "note": "Central control."
      },
      {
       "label": "1... e5",
       "note": "Mirror."
      },
      {
       "label": "2. Nf3",
       "note": "Develop."
      },
      {
       "label": "2... Nc6",
       "note": "Develop."
      },
      {
       "label": "3. Bc4",
       "note": "Italian — target f7."
      },
      {
       "label": "3... Nf6",
       "note": "The Two Knights. Black counter-attacks e4 instead of mirroring with Bc5."
      },
      {
       "label": "4. Ng5",
       "note": "Aggressive! White directly targets the f7 pawn, threatening Nxf7."
      },
      {
       "label": "4... d5",
       "note": "Best response — counter in the center rather than defending f7 passively."
      },
      {
       "label": "5. exd5",
       "note": "Capture and force Black to decide how to handle the knight."
      },
      {
       "label": "5... Na5",
       "note": "Attack the bishop and drive it away, threatening Nxc4 next."
      },
      {
       "label": "6. Bb5+",
       "note": "Check! Keep Black busy and gain a tempo."
      },
      {
       "label": "6... c6",
       "note": "Block the check and attack the bishop."
      },
      {
       "label": "7. dxc6",
       "note": "Capture and give Black a fragmented pawn structure in exchange."
      },
      {
       "label": "7... bxc6",
       "note": "Black recaptures, opening the b-file for the rook."
      },
      {
       "label": "8. Be2",
       "note": "Retreat safely. The bishop has done its job disrupting Black's structure."
      },
      {
       "label": "8... h6",
       "note": "Kick the knight off g5."
      },
      {
       "label": "9. Nf3",
       "note": "Retreat with tempo. White has a solid position and Black has structural issues to deal with."
      }
     ]
    },
    {
     "name": "Hungarian Defense",
     "moves": "1. e4 e5 2. Nf3 Nc6 3. Bc4 Be7 4. d4 d6 5. dxe5 dxe5 6. Qxd8+ Bxd8 7. Nc3",
     "notes": [
      {
       "label": "1. e4",
       "note": "Open game."
      },
      {
       "label": "1... e5",
       "note": "Black mirrors."
      },
      {
       "label": "2. Nf3",
       "note": "Attack e5."
      },
      {
       "label": "2... Nc6",
       "note": "Defend."
      },
      {
       "label": "3. Bc4",
       "note": "Italian — target f7."
      },
      {
       "label": "3... Be7",
       "note": "The Hungarian Defense — passive but solid. Black avoids the main lines."
      },
      {
       "label": "4. d4",
       "note": "Strike the center since Black isn't fighting back aggressively."
      },
      {
       "label": "4... d6",
       "note": "Solid defense of e5."
      },
      {
       "label": "5. dxe5",
       "note": "Open the position and force exchanges."
      },
      {
       "label": "5... dxe5",
       "note": "Black recaptures."
      },
      {
       "label": "6. Qxd8+",
       "note": "Enter an endgame where White's better development gives an edge."
      },
      {
       "label": "6... Bxd8",
       "note": "Black must recapture, losing castling rights."
      },
      {
       "label": "7. Nc3",
       "note": "Develop with tempo. White has a clear structural and developmental advantage."
      }
     ]
    }
   ]
  },
  {
   "name": "Scotch Game",
   "variations": [
    {
     "name": "Classical Scotch",
     "moves": "1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Nxd4 Bc5 5. Be3 Qf6 6. c3 Nge7 7. Bc4",
     "notes": [
      {
       "label": "1. e4",
       "note": "Open game, center control."
      },
      {
       "label": "1... e5",
       "note": "Black mirrors."
      },
      {
       "label": "2. Nf3",
       "note": "Develop and attack e5."
      },
      {
       "label": "2... Nc6",
       "note": "Defend e5."
      },
      {
       "label": "3. d4",
       "note": "The Scotch Game — immediately fight for the center instead of developing pieces first."
      },
      {
       "label": "3... exd4",
       "note": "Black captures, releasing center tension."
      },
      {
       "label": "4. Nxd4",
       "note": "Recapture and control the center with the knight."
      },
      {
       "label": "4... Bc5",
       "note": "The Classical response — Black targets the d4 knight and develops actively."
      },
      {
       "label": "5. Be3",
       "note": "Defend d4 and develop. The bishop also eyes the c5 bishop."
      },
      {
       "label": "5... Qf6",
       "note": "Black attacks f2 and d4 simultaneously, creating pressure."
      },
      {
       "label": "6. c3",
       "note": "Shore up d4 and prepare Bc4 or Nd2."
      },
      {
       "label": "6... Nge7",
       "note": "Develop the knight to a useful square, planning Ng6 later."
      },
      {
       "label": "7. Bc4",
       "note": "Develop and threaten Bb5 or Bxd5. White has active pieces and a strong center."
      }
     ]
    },
    {
     "name": "Mieses Variation",
     "moves": "1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Nxd4 Nf6 5. Nxc6 bxc6 6. e5 Qe7 7. Qe2 Nd5 8. c4 Ba6 9. Nd2",
     "notes": [
      {
       "label": "1. e4",
       "note": "Central control."
      },
      {
       "label": "1... e5",
       "note": "Mirror."
      },
      {
       "label": "2. Nf3",
       "note": "Attack e5."
      },
      {
       "label": "2... Nc6",
       "note": "Defend."
      },
      {
       "label": "3. d4",
       "note": "Scotch — strike the center."
      },
      {
       "label": "3... exd4",
       "note": "Capture."
      },
      {
       "label": "4. Nxd4",
       "note": "Recapture."
      },
      {
       "label": "4... Nf6",
       "note": "Develop and pressure e4."
      },
      {
       "label": "5. Nxc6",
       "note": "Mieses Variation — trade the knight to double Black's pawns."
      },
      {
       "label": "5... bxc6",
       "note": "Black recaptures, accepting doubled pawns but gaining the bishop pair."
      },
      {
       "label": "6. e5",
       "note": "Drive the Nf6 back and seize kingside space immediately."
      },
      {
       "label": "6... Qe7",
       "note": "Black defends the e5 pawn and prepares to challenge with d6."
      },
      {
       "label": "7. Qe2",
       "note": "Defend e5 and prepare queenside development."
      },
      {
       "label": "7... Nd5",
       "note": "Best square for the knight — centralized and safe."
      },
      {
       "label": "8. c4",
       "note": "Attack the Nd5, gain space, and limit Black's options."
      },
      {
       "label": "8... Ba6",
       "note": "Active bishop placement, pressure on c4 and e2."
      },
      {
       "label": "9. Nd2",
       "note": "Develop and prepare Nb3 or Nf3, maintaining central control."
      }
     ]
    },
    {
     "name": "Scotch Gambit",
     "moves": "1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Bc4 Bc5 5. Ng5 Nh6 6. Nxf7 Nxf7 7. Bxf7+ Kxf7",
     "notes": [
      {
       "label": "1. e4",
       "note": "Center."
      },
      {
       "label": "1... e5",
       "note": "Mirror."
      },
      {
       "label": "2. Nf3",
       "note": "Develop."
      },
      {
       "label": "2... Nc6",
       "note": "Defend."
      },
      {
       "label": "3. d4",
       "note": "Scotch opening."
      },
      {
       "label": "3... exd4",
       "note": "Black captures."
      },
      {
       "label": "4. Bc4",
       "note": "Scotch Gambit — develop aggressively instead of recapturing, targeting f7."
      },
      {
       "label": "4... Bc5",
       "note": "Black develops symmetrically."
      },
      {
       "label": "5. Ng5",
       "note": "Immediate threat on f7. White goes for a direct attack."
      },
      {
       "label": "5... Nh6",
       "note": "Black defends f7 with the knight."
      },
      {
       "label": "6. Nxf7",
       "note": "Sacrifice the knight on f7! White gets two pieces for the rook plus huge activity."
      },
      {
       "label": "6... Nxf7",
       "note": "Black must take."
      },
      {
       "label": "7. Bxf7+",
       "note": "Follow up with the bishop, forcing the king to move."
      },
      {
       "label": "7... Kxf7",
       "note": "Black's king is exposed in the center. White has a raging attack coming."
      }
     ]
    },
    {
     "name": "Steinitz Variation",
     "moves": "1. e4 e5 2. Nf3 Nc6 3. d4 exd4 4. Nxd4 Qh4 5. Nc3 Bb4 6. Be2 Nf6 7. O-O Bxc3 8. bxc3 Nxe4",
     "notes": [
      {
       "label": "1. e4",
       "note": "Open game."
      },
      {
       "label": "1... e5",
       "note": "Mirror."
      },
      {
       "label": "2. Nf3",
       "note": "Develop."
      },
      {
       "label": "2... Nc6",
       "note": "Defend."
      },
      {
       "label": "3. d4",
       "note": "Scotch."
      },
      {
       "label": "3... exd4",
       "note": "Capture."
      },
      {
       "label": "4. Nxd4",
       "note": "Recapture."
      },
      {
       "label": "4... Qh4",
       "note": "The Steinitz Variation — an early queen sortie attacking e4. Risky but tricky."
      },
      {
       "label": "5. Nc3",
       "note": "Develop and defend e4 while threatening Nd5 chasing the queen."
      },
      {
       "label": "5... Bb4",
       "note": "Pin the Nc3 and maintain pressure on e4."
      },
      {
       "label": "6. Be2",
       "note": "Unpin and prepare castling. White develops quietly and safely."
      },
      {
       "label": "6... Nf6",
       "note": "Black develops and renews the pressure on e4."
      },
      {
       "label": "7. O-O",
       "note": "Castle — king safety first."
      },
      {
       "label": "7... Bxc3",
       "note": "Black trades the bishop to double White's pawns."
      },
      {
       "label": "8. bxc3",
       "note": "Recapture — White accepts the structure to keep the center."
      },
      {
       "label": "8... Nxe4",
       "note": "Black finally wins the e4 pawn, but White has the bishop pair and long-term compensation."
      }
     ]
    }
   ]
  },
  {
   "name": "Vienna Game",
   "variations": [
    {
     "name": "Vienna Gambit",
     "moves": "1. e4 e5 2. Nc3 Nf6 3. f4 d5 4. fxe5 Nxe4 5. Nf3 Nc6 6. d4 Bg4 7. Be3",
     "notes": [
      {
       "label": "1. e4",
       "note": "Control the center."
      },
      {
       "label": "1... e5",
       "note": "Black mirrors."
      },
      {
       "label": "2. Nc3",
       "note": "The Vienna Game — support e4 and prepare a broad center or f4 attack."
      },
      {
       "label": "2... Nf6",
       "note": "Black develops and attacks e4."
      },
      {
       "label": "3. f4",
       "note": "The Vienna Gambit — aggressive! White grabs space and prepares a kingside attack."
      },
      {
       "label": "3... d5",
       "note": "Best counter — fight for the center immediately."
      },
      {
       "label": "4. fxe5",
       "note": "Capture, maintaining the gambit structure."
      },
      {
       "label": "4... Nxe4",
       "note": "Black snaps off e4 with a check threat looming."
      },
      {
       "label": "5. Nf3",
       "note": "Develop and cover against Qh4+."
      },
      {
       "label": "5... Nc6",
       "note": "Black develops and defends e4."
      },
      {
       "label": "6. d4",
       "note": "Build the center. White has a massive pawn center for the sacrificed pawn."
      },
      {
       "label": "6... Bg4",
       "note": "Pin the Nf3 and pressure the center."
      },
      {
       "label": "7. Be3",
       "note": "Defend d4 and prepare to castle queenside for a double-edged game."
      }
     ]
    },
    {
     "name": "Classical Variation",
     "moves": "1. e4 e5 2. Nc3 Bc5 3. Bc4 Nf6 4. d3 Nc6 5. Nf3 d6 6. O-O O-O 7. Na4 Bb6",
     "notes": [
      {
       "label": "1. e4",
       "note": "Open game."
      },
      {
       "label": "1... e5",
       "note": "Mirror."
      },
      {
       "label": "2. Nc3",
       "note": "Vienna — support e4."
      },
      {
       "label": "2... Bc5",
       "note": "Black develops aggressively, targeting f2."
      },
      {
       "label": "3. Bc4",
       "note": "Mirror — White also targets f7. This transposes to Italian-like territory."
      },
      {
       "label": "3... Nf6",
       "note": "Develop and pressure e4."
      },
      {
       "label": "4. d3",
       "note": "Classical approach — solid center, no early d4 gamble."
      },
      {
       "label": "4... Nc6",
       "note": "Develop and reinforce e5."
      },
      {
       "label": "5. Nf3",
       "note": "Complete the minor piece development."
      },
      {
       "label": "5... d6",
       "note": "Solid defense of e5."
      },
      {
       "label": "6. O-O",
       "note": "Castle early, king safety."
      },
      {
       "label": "6... O-O",
       "note": "Black also castles."
      },
      {
       "label": "7. Na4",
       "note": "Attack the Bc5 and plan c3 + d4 to build a center."
      },
      {
       "label": "7... Bb6",
       "note": "The bishop retreats to a safer square. A typical maneuvering position follows."
      }
     ]
    },
    {
     "name": "Frankenstein-Dracula",
     "moves": "1. e4 e5 2. Nc3 Nf6 3. Bc4 Nxe4 4. Qh5 Nd6 5. Bb3 Nc6 6. Nb5 g6 7. Qf3 f5",
     "notes": [
      {
       "label": "1. e4",
       "note": "Open game."
      },
      {
       "label": "1... e5",
       "note": "Mirror."
      },
      {
       "label": "2. Nc3",
       "note": "Vienna."
      },
      {
       "label": "2... Nf6",
       "note": "Develop."
      },
      {
       "label": "3. Bc4",
       "note": "Target f7."
      },
      {
       "label": "3... Nxe4",
       "note": "Black grabs the pawn — the Frankenstein-Dracula Variation begins!"
      },
      {
       "label": "4. Qh5",
       "note": "Immediate queen attack on f7 and e5. White sets a devious trap."
      },
      {
       "label": "4... Nd6",
       "note": "Only move. The knight defends f7 and attacks Bc4."
      },
      {
       "label": "5. Bb3",
       "note": "Retreat the bishop to safety while keeping the diagonal open."
      },
      {
       "label": "5... Nc6",
       "note": "Develop with tempo, threatening Nd4 and other ideas."
      },
      {
       "label": "6. Nb5",
       "note": "Attack c7 and threaten Nc7+, forking the king and rook."
      },
      {
       "label": "6... g6",
       "note": "Drive back the queen and start building a defensive wall."
      },
      {
       "label": "7. Qf3",
       "note": "Keep the queen active — dual pressure on c6 and f7."
      },
      {
       "label": "7... f5",
       "note": "Black creates a powerful pawn chain. An extremely sharp position follows — both sides need precise play."
      }
     ]
    },
    {
     "name": "Falkbeer Variation",
     "moves": "1. e4 e5 2. Nc3 Nc6 3. f4 exf4 4. Nf3 g5 5. Bc4 g4 6. O-O gxf3 7. Qxf3",
     "notes": [
      {
       "label": "1. e4",
       "note": "Open game."
      },
      {
       "label": "1... e5",
       "note": "Mirror."
      },
      {
       "label": "2. Nc3",
       "note": "Vienna."
      },
      {
       "label": "2... Nc6",
       "note": "Develop."
      },
      {
       "label": "3. f4",
       "note": "Aggressive — f4 gambit push."
      },
      {
       "label": "3... exf4",
       "note": "Black accepts the gambit pawn."
      },
      {
       "label": "4. Nf3",
       "note": "Develop and prepare a kingside attack."
      },
      {
       "label": "4... g5",
       "note": "Black grabs more pawns and tries to hold them all — very risky."
      },
      {
       "label": "5. Bc4",
       "note": "Target f7 while developing."
      },
      {
       "label": "5... g4",
       "note": "Black pushes again, attacking the Nf3."
      },
      {
       "label": "6. O-O",
       "note": "Castle into the chaos — White sacrifices the knight for a fierce attack."
      },
      {
       "label": "6... gxf3",
       "note": "Black accepts the sacrifice."
      },
      {
       "label": "7. Qxf3",
       "note": "Recapture with the queen — massive open lines, two pawns sacrificed, but White has a terrifying attack."
      }
     ]
    }
   ]
  },
  {
   "name": "Queen's Gambit",
   "variations": [
    {
     "name": "QGA – Classical",
     "moves": "1. d4 d5 2. c4 dxc4 3. Nf3 Nf6 4. e3 e6 5. Bxc4 c5 6. O-O a6 7. Qe2 b5 8. Bb3 Bb7",
     "notes": [
      {
       "label": "1. d4",
       "note": "Control the center with a d-pawn — closed game."
      },
      {
       "label": "1... d5",
       "note": "Black mirrors, fighting for the center."
      },
      {
       "label": "2. c4",
       "note": "The Queen's Gambit — attack d5 and offer a pawn to gain the center."
      },
      {
       "label": "2... dxc4",
       "note": "Queen's Gambit Accepted — Black takes the pawn."
      },
      {
       "label": "3. Nf3",
       "note": "Develop and prepare e3 + Bxc4 to regain the pawn."
      },
      {
       "label": "3... Nf6",
       "note": "Black develops and fights for e4."
      },
      {
       "label": "4. e3",
       "note": "Prepare Bxc4 and open the diagonal for the bishop."
      },
      {
       "label": "4... e6",
       "note": "Solid — Black supports d5 and prepares to develop the dark bishop."
      },
      {
       "label": "5. Bxc4",
       "note": "Recapture the pawn, developing the bishop to an active square."
      },
      {
       "label": "5... c5",
       "note": "Counter-strike in the center. Black fights for equality."
      },
      {
       "label": "6. O-O",
       "note": "Castle — king safety before complications arise."
      },
      {
       "label": "6... a6",
       "note": "Prevent Bb5+ and prepare queenside expansion."
      },
      {
       "label": "7. Qe2",
       "note": "Prepare dxc5 or e4, keeping flexible."
      },
      {
       "label": "7... b5",
       "note": "Black grabs queenside space, attacking the bishop."
      },
      {
       "label": "8. Bb3",
       "note": "Safe retreat — the bishop remains active on the b3-f7 diagonal."
      },
      {
       "label": "8... Bb7",
       "note": "Develop the bishop to the long diagonal. A rich middlegame follows."
      }
     ]
    },
    {
     "name": "QGD – Exchange",
     "moves": "1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. cxd5 exd5 5. Bg5 Be7 6. e3 O-O 7. Bd3 Nbd7 8. Qc2 Re8",
     "notes": [
      {
       "label": "1. d4",
       "note": "Queen's Pawn opening."
      },
      {
       "label": "1... d5",
       "note": "Black holds the center."
      },
      {
       "label": "2. c4",
       "note": "Queen's Gambit."
      },
      {
       "label": "2... e6",
       "note": "QGD — Black declines and solidifies the center."
      },
      {
       "label": "3. Nc3",
       "note": "Develop and increase pressure on d5."
      },
      {
       "label": "3... Nf6",
       "note": "Develop and control e4."
      },
      {
       "label": "4. cxd5",
       "note": "The Exchange Variation — open the position symmetrically."
      },
      {
       "label": "4... exd5",
       "note": "Black recaptures, creating an isolated d-pawn for both sides."
      },
      {
       "label": "5. Bg5",
       "note": "Pin the Nf6 — long-term pressure on Black's position."
      },
      {
       "label": "5... Be7",
       "note": "Break the pin and prepare castling."
      },
      {
       "label": "6. e3",
       "note": "Solid development — open the diagonal for the dark-squared bishop."
      },
      {
       "label": "6... O-O",
       "note": "Black castles."
      },
      {
       "label": "7. Bd3",
       "note": "Develop and aim at h7 — long-term kingside pressure."
      },
      {
       "label": "7... Nbd7",
       "note": "Develop the last minor piece."
      },
      {
       "label": "8. Qc2",
       "note": "Prepare O-O and e4 — the minority attack on the queenside or kingside attack begins."
      },
      {
       "label": "8... Re8",
       "note": "Black activates the rook on the semi-open file. A strategic battle lies ahead."
      }
     ]
    },
    {
     "name": "Tarrasch Defense",
     "moves": "1. d4 d5 2. c4 e6 3. Nc3 c5 4. cxd5 exd5 5. Nf3 Nc6 6. g3 Nf6 7. Bg2 Be7 8. O-O O-O",
     "notes": [
      {
       "label": "1. d4",
       "note": "Queen's Pawn."
      },
      {
       "label": "1... d5",
       "note": "Center."
      },
      {
       "label": "2. c4",
       "note": "Queen's Gambit."
      },
      {
       "label": "2... e6",
       "note": "Solid decline."
      },
      {
       "label": "3. Nc3",
       "note": "Develop."
      },
      {
       "label": "3... c5",
       "note": "Tarrasch Defense — Black immediately challenges d4, accepting an isolated d-pawn for activity."
      },
      {
       "label": "4. cxd5",
       "note": "Accept the challenge and capture."
      },
      {
       "label": "4... exd5",
       "note": "Black recaptures — the isolated queen pawn (IQP) arises."
      },
      {
       "label": "5. Nf3",
       "note": "Develop."
      },
      {
       "label": "5... Nc6",
       "note": "Develop."
      },
      {
       "label": "6. g3",
       "note": "Fianchetto plan — White fights for control of d5 using the long diagonal."
      },
      {
       "label": "6... Nf6",
       "note": "Develop."
      },
      {
       "label": "7. Bg2",
       "note": "The fianchettoed bishop dominates the long diagonal."
      },
      {
       "label": "7... Be7",
       "note": "Develop."
      },
      {
       "label": "8. O-O",
       "note": "Castle. White's plan is to blockade d5 and exploit the isolated pawn long-term."
      },
      {
       "label": "8... O-O",
       "note": "Castle. Black will play actively — the IQP gives piece activity as compensation."
      }
     ]
    },
    {
     "name": "Slav Defense vs QG",
     "moves": "1. d4 d5 2. c4 c6 3. Nc3 Nf6 4. Nf3 dxc4 5. a4 Bf5 6. e3 e6 7. Bxc4 Bb4",
     "notes": [
      {
       "label": "1. d4",
       "note": "Queen's Pawn."
      },
      {
       "label": "1... d5",
       "note": "Hold the center."
      },
      {
       "label": "2. c4",
       "note": "Queen's Gambit."
      },
      {
       "label": "2... c6",
       "note": "Slav Defense — support d5 with a pawn, no weakened diagonal."
      },
      {
       "label": "3. Nc3",
       "note": "Develop and pressure d5."
      },
      {
       "label": "3... Nf6",
       "note": "Develop."
      },
      {
       "label": "4. Nf3",
       "note": "Develop."
      },
      {
       "label": "4... dxc4",
       "note": "Black accepts the gambit pawn — the main Slav Gambit line."
      },
      {
       "label": "5. a4",
       "note": "Prevent b5 from Black defending the c4 pawn."
      },
      {
       "label": "5... Bf5",
       "note": "Black develops the light-squared bishop before closing it in — the key Slav idea."
      },
      {
       "label": "6. e3",
       "note": "Open the diagonal for the bishop to recapture on c4."
      },
      {
       "label": "6... e6",
       "note": "Solid — Black completes the defensive structure."
      },
      {
       "label": "7. Bxc4",
       "note": "Regain the pawn with the bishop developed to an active square."
      },
      {
       "label": "7... Bb4",
       "note": "Pin the Nc3 — sharp play follows as both sides develop actively."
      }
     ]
    }
   ]
  },
  {
   "name": "London System",
   "variations": [
    {
     "name": "London Main Line",
     "moves": "1. d4 d5 2. Nf3 Nf6 3. Bf4 e6 4. e3 Bd6 5. Bg3 O-O 6. Bd3 c5 7. c3 Nc6 8. Nbd2",
     "notes": [
      {
       "label": "1. d4",
       "note": "Control the center."
      },
      {
       "label": "1... d5",
       "note": "Black mirrors."
      },
      {
       "label": "2. Nf3",
       "note": "Develop the knight."
      },
      {
       "label": "2... Nf6",
       "note": "Develop."
      },
      {
       "label": "3. Bf4",
       "note": "The London System — develop the bishop outside the pawn chain before playing e3."
      },
      {
       "label": "3... e6",
       "note": "Solid — Black builds a compact structure."
      },
      {
       "label": "4. e3",
       "note": "Now it's safe to close in — the bishop is already developed."
      },
      {
       "label": "4... Bd6",
       "note": "Black challenges the Bf4, trying to trade it off."
      },
      {
       "label": "5. Bg3",
       "note": "Retreat the bishop — it's still active and will help control e5."
      },
      {
       "label": "5... O-O",
       "note": "Black castles."
      },
      {
       "label": "6. Bd3",
       "note": "Develop — the bishop points at h7 and works with Ng5 threats."
      },
      {
       "label": "6... c5",
       "note": "Black counter-strikes in the center."
      },
      {
       "label": "7. c3",
       "note": "Solid — support d4 and prepare Nbd2."
      },
      {
       "label": "7... Nc6",
       "note": "Black develops."
      },
      {
       "label": "8. Nbd2",
       "note": "Complete development. White has a solid, flexible position. The London is all about slow build-up."
      }
     ]
    },
    {
     "name": "London vs King's Indian",
     "moves": "1. d4 Nf6 2. Nf3 g6 3. Bf4 Bg7 4. e3 O-O 5. Be2 d6 6. h3 c5 7. c3 Nc6 8. O-O",
     "notes": [
      {
       "label": "1. d4",
       "note": "Control center."
      },
      {
       "label": "1... Nf6",
       "note": "King's Indian setup begins."
      },
      {
       "label": "2. Nf3",
       "note": "Develop."
      },
      {
       "label": "2... g6",
       "note": "Black fianchettoes — King's Indian Defense."
      },
      {
       "label": "3. Bf4",
       "note": "London vs King's Indian — develop before e3."
      },
      {
       "label": "3... Bg7",
       "note": "Complete the fianchetto."
      },
      {
       "label": "4. e3",
       "note": "Solid development."
      },
      {
       "label": "4... O-O",
       "note": "Black castles early."
      },
      {
       "label": "5. Be2",
       "note": "Develop the bishop — White keeps a very solid structure."
      },
      {
       "label": "5... d6",
       "note": "Black prepares e5 later."
      },
      {
       "label": "6. h3",
       "note": "Prevent Bg4 pinning the Nf3. A useful prophylactic move."
      },
      {
       "label": "6... c5",
       "note": "Black strikes in the center."
      },
      {
       "label": "7. c3",
       "note": "Maintain the d4 pawn."
      },
      {
       "label": "7... Nc6",
       "note": "Develop."
      },
      {
       "label": "8. O-O",
       "note": "Castle. White is solid — the London gives a reliable foundation against all setups."
      }
     ]
    },
    {
     "name": "London Gambit",
     "moves": "1. d4 d5 2. Nf3 Nf6 3. Bf4 c5 4. e3 Nc6 5. c3 Qb6 6. Qb3 c4 7. Qc2 Bf5 8. Qc1",
     "notes": [
      {
       "label": "1. d4",
       "note": "Center."
      },
      {
       "label": "1... d5",
       "note": "Mirror."
      },
      {
       "label": "2. Nf3",
       "note": "Develop."
      },
      {
       "label": "2... Nf6",
       "note": "Develop."
      },
      {
       "label": "3. Bf4",
       "note": "London System."
      },
      {
       "label": "3... c5",
       "note": "Black immediately challenges d4."
      },
      {
       "label": "4. e3",
       "note": "Solid."
      },
      {
       "label": "4... Nc6",
       "note": "Develop."
      },
      {
       "label": "5. c3",
       "note": "Support d4."
      },
      {
       "label": "5... Qb6",
       "note": "Attack b2 and put pressure on White immediately."
      },
      {
       "label": "6. Qb3",
       "note": "Counter-attack — match Black's queen aggression."
      },
      {
       "label": "6... c4",
       "note": "Black locks the center and gains queenside space."
      },
      {
       "label": "7. Qc2",
       "note": "Reposition the queen to a useful square."
      },
      {
       "label": "7... Bf5",
       "note": "Develop and exchange off White's London bishop."
      },
      {
       "label": "8. Qc1",
       "note": "Defend the bishop and keep the position. An unusual but playable line in the London."
      }
     ]
    },
    {
     "name": "London vs Dutch",
     "moves": "1. d4 f5 2. Nf3 Nf6 3. Bf4 e6 4. e3 Be7 5. Bd3 O-O 6. O-O d6 7. c4 Nc6 8. Nc3",
     "notes": [
      {
       "label": "1. d4",
       "note": "Center."
      },
      {
       "label": "1... f5",
       "note": "Dutch Defense — Black grabs e4 and plans kingside activity."
      },
      {
       "label": "2. Nf3",
       "note": "Develop."
      },
      {
       "label": "2... Nf6",
       "note": "Develop."
      },
      {
       "label": "3. Bf4",
       "note": "London vs Dutch — get the bishop out before e3."
      },
      {
       "label": "3... e6",
       "note": "Solid."
      },
      {
       "label": "4. e3",
       "note": "Now close the structure."
      },
      {
       "label": "4... Be7",
       "note": "Develop and prepare castling."
      },
      {
       "label": "5. Bd3",
       "note": "Aim the bishop at h7 — long-term pressure."
      },
      {
       "label": "5... O-O",
       "note": "Castle."
      },
      {
       "label": "6. O-O",
       "note": "Castle."
      },
      {
       "label": "6... d6",
       "note": "Solid center defense."
      },
      {
       "label": "7. c4",
       "note": "Strike the center — White expands and challenges Black's setup."
      },
      {
       "label": "7... Nc6",
       "note": "Develop."
      },
      {
       "label": "8. Nc3",
       "note": "Develop. White has a comfortable, solid position against the Dutch."
      }
     ]
    }
   ]
  },
  {
   "name": "Catalan Opening",
   "variations": [
    {
     "name": "Open Catalan",
     "moves": "1. d4 Nf6 2. c4 e6 3. g3 d5 4. Bg2 dxc4 5. Nf3 a6 6. O-O Nc6 7. Qc2 Rb8 8. Qa4",
     "notes": [
      {
       "label": "1. d4",
       "note": "Queen's Pawn — closed game."
      },
      {
       "label": "1... Nf6",
       "note": "Develop."
      },
      {
       "label": "2. c4",
       "note": "Queen's Gambit structure."
      },
      {
       "label": "2... e6",
       "note": "Solid — prepare d5."
      },
      {
       "label": "3. g3",
       "note": "Catalan Opening — fianchetto the bishop for long-term pressure along the long diagonal."
      },
      {
       "label": "3... d5",
       "note": "Black establishes the center."
      },
      {
       "label": "4. Bg2",
       "note": "The Catalan bishop — this piece will dominate the entire game along the a8-h1 diagonal."
      },
      {
       "label": "4... dxc4",
       "note": "Open Catalan — Black grabs the pawn. Now White must win it back."
      },
      {
       "label": "5. Nf3",
       "note": "Develop and prepare to regain c4."
      },
      {
       "label": "5... a6",
       "note": "Prevent Bb5+ and plan queenside expansion."
      },
      {
       "label": "6. O-O",
       "note": "Castle — the Bg2 is now fully activated."
      },
      {
       "label": "6... Nc6",
       "note": "Develop."
      },
      {
       "label": "7. Qc2",
       "note": "Pressure c4 and prepare Nc3 or a4."
      },
      {
       "label": "7... Rb8",
       "note": "Black prepares b5 to hold the c4 pawn."
      },
      {
       "label": "8. Qa4",
       "note": "Target c6 and pin the Nc6. The Catalan bishop's long diagonal creates pressure throughout."
      }
     ]
    },
    {
     "name": "Closed Catalan",
     "moves": "1. d4 Nf6 2. c4 e6 3. g3 d5 4. Bg2 Be7 5. Nf3 O-O 6. O-O dxc4 7. Qc2 a6 8. Qxc4 b5",
     "notes": [
      {
       "label": "1. d4",
       "note": "Center."
      },
      {
       "label": "1... Nf6",
       "note": "Develop."
      },
      {
       "label": "2. c4",
       "note": "Gambit structure."
      },
      {
       "label": "2... e6",
       "note": "Solid."
      },
      {
       "label": "3. g3",
       "note": "Catalan fianchetto plan."
      },
      {
       "label": "3... d5",
       "note": "Black holds center."
      },
      {
       "label": "4. Bg2",
       "note": "Activate the Catalan bishop."
      },
      {
       "label": "4... Be7",
       "note": "Develop quietly — Closed Catalan setup."
      },
      {
       "label": "5. Nf3",
       "note": "Develop."
      },
      {
       "label": "5... O-O",
       "note": "Black castles."
      },
      {
       "label": "6. O-O",
       "note": "Castle. Both sides are safely castled."
      },
      {
       "label": "6... dxc4",
       "note": "Black captures — now the Open Catalan begins even in the 'Closed' variation."
      },
      {
       "label": "7. Qc2",
       "note": "Prepare to regain c4."
      },
      {
       "label": "7... a6",
       "note": "Prepare b5."
      },
      {
       "label": "8. Qxc4",
       "note": "Regain the pawn."
      },
      {
       "label": "8... b5",
       "note": "Black pushes immediately, starting queenside play. The Bg2 pressure vs Black's queenside activity is the key tension."
      }
     ]
    },
    {
     "name": "Classical Catalan",
     "moves": "1. d4 Nf6 2. c4 e6 3. g3 d5 4. Bg2 Be7 5. Nf3 O-O 6. O-O Nbd7 7. Qc2 c6 8. Nbd2 b6",
     "notes": [
      {
       "label": "1. d4",
       "note": "Center."
      },
      {
       "label": "1... Nf6",
       "note": "Develop."
      },
      {
       "label": "2. c4",
       "note": "Gambit."
      },
      {
       "label": "2... e6",
       "note": "Solid."
      },
      {
       "label": "3. g3",
       "note": "Catalan."
      },
      {
       "label": "3... d5",
       "note": "Center."
      },
      {
       "label": "4. Bg2",
       "note": "Catalan bishop."
      },
      {
       "label": "4... Be7",
       "note": "Develop."
      },
      {
       "label": "5. Nf3",
       "note": "Develop."
      },
      {
       "label": "5... O-O",
       "note": "Castle."
      },
      {
       "label": "6. O-O",
       "note": "Castle."
      },
      {
       "label": "6... Nbd7",
       "note": "Develop — Classical setup. Black keeps the position solid."
      },
      {
       "label": "7. Qc2",
       "note": "Flexible — prepare Nc3 or e4."
      },
      {
       "label": "7... c6",
       "note": "Solid center support."
      },
      {
       "label": "8. Nbd2",
       "note": "Develop toward e4."
      },
      {
       "label": "8... b6",
       "note": "Black prepares Bb7 — fighting for control of the long diagonal against the Bg2."
      }
     ]
    },
    {
     "name": "Catalan Gambit",
     "moves": "1. d4 Nf6 2. c4 e6 3. g3 d5 4. Nf3 dxc4 5. Bg2 Nc6 6. O-O Rb8 7. Nc3 b5 8. a4 b4",
     "notes": [
      {
       "label": "1. d4",
       "note": "Center."
      },
      {
       "label": "1... Nf6",
       "note": "Develop."
      },
      {
       "label": "2. c4",
       "note": "Gambit."
      },
      {
       "label": "2... e6",
       "note": "Solid."
      },
      {
       "label": "3. g3",
       "note": "Catalan fianchetto."
      },
      {
       "label": "3... d5",
       "note": "Center."
      },
      {
       "label": "4. Nf3",
       "note": "Develop before Bg2."
      },
      {
       "label": "4... dxc4",
       "note": "Black grabs the c4 pawn."
      },
      {
       "label": "5. Bg2",
       "note": "Develop and immediately pressure the c4 pawn."
      },
      {
       "label": "5... Nc6",
       "note": "Develop."
      },
      {
       "label": "6. O-O",
       "note": "Castle — the Bg2 is now very active."
      },
      {
       "label": "6... Rb8",
       "note": "Prepare b5 to defend c4."
      },
      {
       "label": "7. Nc3",
       "note": "Develop and pressure the center."
      },
      {
       "label": "7... b5",
       "note": "Defend c4 aggressively."
      },
      {
       "label": "8. a4",
       "note": "Attack the pawn chain immediately."
      },
      {
       "label": "8... b4",
       "note": "Black pushes forward — sharp gambit play as both sides attack each other's structure."
      }
     ]
    }
   ]
  },
  {
   "name": "Against the Sicilian",
   "variations": [
    {
     "name": "Open – Najdorf",
     "moves": "1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6 6. Bg5 e6 7. f4 Nbd7 8. Qf3 Qc7",
     "notes": [
      {
       "label": "1. e4",
       "note": "Open game."
      },
      {
       "label": "1... c5",
       "note": "Sicilian Defense — Black avoids symmetry and fights for d4."
      },
      {
       "label": "2. Nf3",
       "note": "Develop and prepare d4."
      },
      {
       "label": "2... d6",
       "note": "Solid — prepare Nf6."
      },
      {
       "label": "3. d4",
       "note": "The Open Sicilian — strike the center."
      },
      {
       "label": "3... cxd4",
       "note": "Black captures, opening the c-file."
      },
      {
       "label": "4. Nxd4",
       "note": "Recapture, dominating the center."
      },
      {
       "label": "4... Nf6",
       "note": "Develop and attack e4."
      },
      {
       "label": "5. Nc3",
       "note": "Develop."
      },
      {
       "label": "5... a6",
       "note": "Najdorf Variation — prevent Bb5+ and prepare b5 queenside expansion."
      },
      {
       "label": "6. Bg5",
       "note": "English Attack setup — pin the Nf6 and prepare f4-f5 kingside pressure."
      },
      {
       "label": "6... e6",
       "note": "Break the pin and solidify the center."
      },
      {
       "label": "7. f4",
       "note": "Stake kingside space and prepare f5. White goes for a direct attack."
      },
      {
       "label": "7... Nbd7",
       "note": "Develop and prepare ...Nc5 or ...b5."
      },
      {
       "label": "8. Qf3",
       "note": "Aim at the a3-f8 diagonal and support f4-f5."
      },
      {
       "label": "8... Qc7",
       "note": "Black prepares queenside play. A sharp, double-edged game lies ahead."
      }
     ]
    },
    {
     "name": "Open – Dragon",
     "moves": "1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 g6 6. Be3 Bg7 7. f3 O-O 8. Qd2 Nc6",
     "notes": [
      {
       "label": "1. e4",
       "note": "Open game."
      },
      {
       "label": "1... c5",
       "note": "Sicilian."
      },
      {
       "label": "2. Nf3",
       "note": "Prepare d4."
      },
      {
       "label": "2... d6",
       "note": "Solid."
      },
      {
       "label": "3. d4",
       "note": "Open Sicilian."
      },
      {
       "label": "3... cxd4",
       "note": "Black captures."
      },
      {
       "label": "4. Nxd4",
       "note": "Recapture."
      },
      {
       "label": "4... Nf6",
       "note": "Develop."
      },
      {
       "label": "5. Nc3",
       "note": "Develop."
      },
      {
       "label": "5... g6",
       "note": "Dragon Variation — Black fianchettoes the bishop to g7."
      },
      {
       "label": "6. Be3",
       "note": "Yugoslav Attack setup — develop the bishop and prepare f3, Qd2, O-O-O."
      },
      {
       "label": "6... Bg7",
       "note": "Complete the Dragon fianchetto — this bishop is Black's most powerful piece."
      },
      {
       "label": "7. f3",
       "note": "Prevent Ng4 attacking Be3, and support the e4 pawn."
      },
      {
       "label": "7... O-O",
       "note": "Black castles kingside — setting up the classic attacking race."
      },
      {
       "label": "8. Qd2",
       "note": "Prepare O-O-O — White castles queenside and attacks the kingside."
      },
      {
       "label": "8... Nc6",
       "note": "Develop. A furious race begins: White attacks the kingside, Black counter-attacks the queenside."
      }
     ]
    },
    {
     "name": "Alapin (2.c3)",
     "moves": "1. e4 c5 2. c3 Nf6 3. e5 Nd5 4. d4 cxd4 5. Nf3 Nc6 6. cxd4 d6 7. Bc4 e6 8. O-O",
     "notes": [
      {
       "label": "1. e4",
       "note": "Open game."
      },
      {
       "label": "1... c5",
       "note": "Sicilian."
      },
      {
       "label": "2. c3",
       "note": "Alapin Variation — avoid the open Sicilian, prepare d4 with support."
      },
      {
       "label": "2... Nf6",
       "note": "Counter-attack e4 immediately."
      },
      {
       "label": "3. e5",
       "note": "Drive the knight back and seize space."
      },
      {
       "label": "3... Nd5",
       "note": "Best — the knight retreats to a centralized square."
      },
      {
       "label": "4. d4",
       "note": "Build the full pawn center."
      },
      {
       "label": "4... cxd4",
       "note": "Black captures to open the c-file."
      },
      {
       "label": "5. Nf3",
       "note": "Develop and prepare to recapture."
      },
      {
       "label": "5... Nc6",
       "note": "Develop and pressure d4."
      },
      {
       "label": "6. cxd4",
       "note": "Recapture — White has a strong center. Black must challenge it."
      },
      {
       "label": "6... d6",
       "note": "Attack the e5 pawn and prepare to break the center."
      },
      {
       "label": "7. Bc4",
       "note": "Develop — the bishop targets d5 and f7."
      },
      {
       "label": "7... e6",
       "note": "Solid — Black undermines e5 step by step."
      },
      {
       "label": "8. O-O",
       "note": "Castle. White has a lead in development and active pieces. The Alapin is a reliable anti-Sicilian weapon."
      }
     ]
    },
    {
     "name": "Grand Prix Attack",
     "moves": "1. e4 c5 2. Nc3 Nc6 3. f4 g6 4. Nf3 Bg7 5. Bb5 Nd4 6. O-O Nxb5 7. Nxb5 d6 8. d3",
     "notes": [
      {
       "label": "1. e4",
       "note": "Open game."
      },
      {
       "label": "1... c5",
       "note": "Sicilian."
      },
      {
       "label": "2. Nc3",
       "note": "Develop — avoid the Open Sicilian."
      },
      {
       "label": "2... Nc6",
       "note": "Develop."
      },
      {
       "label": "3. f4",
       "note": "Grand Prix Attack — immediate kingside aggression before Black organizes."
      },
      {
       "label": "3... g6",
       "note": "Black fianchettoes to fight for the kingside."
      },
      {
       "label": "4. Nf3",
       "note": "Develop and control e5."
      },
      {
       "label": "4... Bg7",
       "note": "Complete the fianchetto."
      },
      {
       "label": "5. Bb5",
       "note": "Pin the Nc6 — pressure in the center."
      },
      {
       "label": "5... Nd4",
       "note": "Attack the Bb5 with tempo."
      },
      {
       "label": "6. O-O",
       "note": "Castle — keep the position solid while Black's knight is out of position."
      },
      {
       "label": "6... Nxb5",
       "note": "Black wins the bishop pair."
      },
      {
       "label": "7. Nxb5",
       "note": "Recapture with the knight — target d6 and c7."
      },
      {
       "label": "7... d6",
       "note": "Defend against Nd6+ and Nc7+ threats."
      },
      {
       "label": "8. d3",
       "note": "Solid — support e4 and prepare a slow buildup. White has good attacking chances on the kingside."
      }
     ]
    }
   ]
  },
  {
   "name": "Against the Caro-Kann",
   "variations": [
    {
     "name": "Classical (3.Nc3)",
     "moves": "1. e4 c6 2. d4 d5 3. Nc3 dxe4 4. Nxe4 Bf5 5. Ng3 Bg6 6. h4 h6 7. Nf3 Nd7 8. h5 Bh7 9. Bd3 Bxd3 10. Qxd3",
     "notes": [
      {
       "label": "1. e4",
       "note": "Open game."
      },
      {
       "label": "1... c6",
       "note": "Caro-Kann Defense — solid, prepares d5 without weakening the bishop."
      },
      {
       "label": "2. d4",
       "note": "Build the center."
      },
      {
       "label": "2... d5",
       "note": "Challenge the center immediately."
      },
      {
       "label": "3. Nc3",
       "note": "Classical Variation — defend e4 and prepare to fight for the center."
      },
      {
       "label": "3... dxe4",
       "note": "Black captures, giving White a dynamic position."
      },
      {
       "label": "4. Nxe4",
       "note": "Recapture — now the knight dominates the center."
      },
      {
       "label": "4... Bf5",
       "note": "Classic Caro-Kann move — develop the light-squared bishop before closing it in."
      },
      {
       "label": "5. Ng3",
       "note": "Drive back the bishop and fight for the g6 square."
      },
      {
       "label": "5... Bg6",
       "note": "Best — the bishop retreats to a safe square."
      },
      {
       "label": "6. h4",
       "note": "Attack the bishop immediately — create long-term weaknesses in Black's kingside."
      },
      {
       "label": "6... h6",
       "note": "Stop h5, but the pawn on h6 can become a target."
      },
      {
       "label": "7. Nf3",
       "note": "Develop — activate all pieces."
      },
      {
       "label": "7... Nd7",
       "note": "Develop toward the center."
      },
      {
       "label": "8. h5",
       "note": "Drive the bishop to a passive square."
      },
      {
       "label": "8... Bh7",
       "note": "Forced retreat — the bishop is now passive on h7."
      },
      {
       "label": "9. Bd3",
       "note": "Develop and trade off the bishop, gaining the bishop pair."
      },
      {
       "label": "9... Bxd3",
       "note": "Black trades."
      },
      {
       "label": "10. Qxd3",
       "note": "Recapture — White has active pieces and a clear edge with the bishop pair."
      }
     ]
    },
    {
     "name": "Advance Variation",
     "moves": "1. e4 c6 2. d4 d5 3. e5 Bf5 4. Nf3 e6 5. Be2 Nd7 6. O-O c5 7. c3 Ne7 8. Na3 cxd4 9. cxd4",
     "notes": [
      {
       "label": "1. e4",
       "note": "Open game."
      },
      {
       "label": "1... c6",
       "note": "Caro-Kann."
      },
      {
       "label": "2. d4",
       "note": "Build center."
      },
      {
       "label": "2... d5",
       "note": "Fight for center."
      },
      {
       "label": "3. e5",
       "note": "Advance Variation — grab space and fix the pawn structure."
      },
      {
       "label": "3... Bf5",
       "note": "Classic Caro-Kann idea — develop the light bishop before e6 closes it in."
      },
      {
       "label": "4. Nf3",
       "note": "Develop."
      },
      {
       "label": "4... e6",
       "note": "Consolidate — close the center and prepare Nd7-f8-e7."
      },
      {
       "label": "5. Be2",
       "note": "Develop quietly — prepare O-O and then attack."
      },
      {
       "label": "5... Nd7",
       "note": "Develop toward the center."
      },
      {
       "label": "6. O-O",
       "note": "Castle."
      },
      {
       "label": "6... c5",
       "note": "Counter-strike the center — classic Caro-Kann response to e5."
      },
      {
       "label": "7. c3",
       "note": "Support d4 — maintain the center."
      },
      {
       "label": "7... Ne7",
       "note": "Develop the knight, heading for f5 or c6 to pressure d4."
      },
      {
       "label": "8. Na3",
       "note": "Develop the knight to defend d4."
      },
      {
       "label": "8... cxd4",
       "note": "Black resolves the tension."
      },
      {
       "label": "9. cxd4",
       "note": "Recapture — White has a strong pawn center and a space advantage."
      }
     ]
    },
    {
     "name": "Exchange Variation",
     "moves": "1. e4 c6 2. d4 d5 3. exd5 cxd5 4. Bd3 Nc6 5. c3 Nf6 6. Bf4 Bg4 7. Qb3 Qd7 8. Nd2",
     "notes": [
      {
       "label": "1. e4",
       "note": "Open."
      },
      {
       "label": "1... c6",
       "note": "Caro-Kann."
      },
      {
       "label": "2. d4",
       "note": "Center."
      },
      {
       "label": "2... d5",
       "note": "Challenge."
      },
      {
       "label": "3. exd5",
       "note": "Exchange Variation — simplify early and play for a slight structural edge."
      },
      {
       "label": "3... cxd5",
       "note": "Black recaptures — symmetrical pawns."
      },
      {
       "label": "4. Bd3",
       "note": "Develop — aim the bishop at h7."
      },
      {
       "label": "4... Nc6",
       "note": "Develop."
      },
      {
       "label": "5. c3",
       "note": "Solid center support."
      },
      {
       "label": "5... Nf6",
       "note": "Develop."
      },
      {
       "label": "6. Bf4",
       "note": "Develop the light bishop — active placement."
      },
      {
       "label": "6... Bg4",
       "note": "Pin the Nf3 (not yet played) — active development."
      },
      {
       "label": "7. Qb3",
       "note": "Attack b7 and pressure d5 simultaneously."
      },
      {
       "label": "7... Qd7",
       "note": "Defend b7 and prepare to develop."
      },
      {
       "label": "8. Nd2",
       "note": "Develop the knight to e2 or f3 and prepare O-O. White has a solid, slightly better endgame structure."
      }
     ]
    },
    {
     "name": "Fantasy Variation",
     "moves": "1. e4 c6 2. d4 d5 3. f3 dxe4 4. fxe4 e5 5. Nf3 Bg4 6. Bc4 exd4 7. O-O Bc5+ 8. Kh1",
     "notes": [
      {
       "label": "1. e4",
       "note": "Open."
      },
      {
       "label": "1... c6",
       "note": "Caro-Kann."
      },
      {
       "label": "2. d4",
       "note": "Center."
      },
      {
       "label": "2... d5",
       "note": "Challenge."
      },
      {
       "label": "3. f3",
       "note": "Fantasy Variation — aggressive and unusual. White prepares a broad center."
      },
      {
       "label": "3... dxe4",
       "note": "Black captures immediately."
      },
      {
       "label": "4. fxe4",
       "note": "Recapture — White has a large center but slightly weakened king."
      },
      {
       "label": "4... e5",
       "note": "Counter! Black fights back in the center."
      },
      {
       "label": "5. Nf3",
       "note": "Develop and defend against ...Bg4 ideas."
      },
      {
       "label": "5... Bg4",
       "note": "Pin the Nf3 — active development."
      },
      {
       "label": "6. Bc4",
       "note": "Develop with tempo — target f7."
      },
      {
       "label": "6... exd4",
       "note": "Black grabs the d4 pawn."
      },
      {
       "label": "7. O-O",
       "note": "Castle into the attack — sacrificing material for activity."
      },
      {
       "label": "7... Bc5+",
       "note": "Check — Black picks up the bishop on c4 next."
      },
      {
       "label": "8. Kh1",
       "note": "Safe king move. White has sacrificed pawns for a massive development lead and attacking chances."
      }
     ]
    }
   ]
  },
  {
   "name": "Ponziani Opening",
   "variations": [
    {
     "name": "Main Line",
     "moves": "1. e4 e5 2. Nf3 Nc6 3. c3 Nf6 4. d4 Nxe4 5. d5 Bc5 6. dxc6 Bxf2+ 7. Ke2 Bb6 8. cxd7+",
     "notes": [
      {
       "label": "1. e4",
       "note": "Open game."
      },
      {
       "label": "1... e5",
       "note": "Mirror."
      },
      {
       "label": "2. Nf3",
       "note": "Develop."
      },
      {
       "label": "2... Nc6",
       "note": "Defend."
      },
      {
       "label": "3. c3",
       "note": "Ponziani Opening — prepare d4 while keeping the pawn structure flexible."
      },
      {
       "label": "3... Nf6",
       "note": "Develop and attack e4."
      },
      {
       "label": "4. d4",
       "note": "Strike the center immediately."
      },
      {
       "label": "4... Nxe4",
       "note": "Black takes the pawn — a gambit accepted."
      },
      {
       "label": "5. d5",
       "note": "Attack the Nc6 and gain space — the position becomes very sharp."
      },
      {
       "label": "5... Bc5",
       "note": "Develop and pressure f2."
      },
      {
       "label": "6. dxc6",
       "note": "Capture and threaten cxd7+ — complications follow."
      },
      {
       "label": "6... Bxf2+",
       "note": "Black gives check and wins material, but White gains activity."
      },
      {
       "label": "7. Ke2",
       "note": "King walks up — bold! White accepts the disruption for the attack."
      },
      {
       "label": "7... Bb6",
       "note": "Retreat the bishop to safety."
      },
      {
       "label": "8. cxd7+",
       "note": "White promotes the pawn complications — a chaotic, forcing position with both sides taking risks."
      }
     ]
    },
    {
     "name": "Ponziani Gambit",
     "moves": "1. e4 e5 2. Nf3 Nc6 3. c3 d5 4. Qa4 dxe4 5. Nxe5 Qd5 6. Nxc6 bxc6 7. Bc4 Qd6",
     "notes": [
      {
       "label": "1. e4",
       "note": "Open."
      },
      {
       "label": "1... e5",
       "note": "Mirror."
      },
      {
       "label": "2. Nf3",
       "note": "Develop."
      },
      {
       "label": "2... Nc6",
       "note": "Defend."
      },
      {
       "label": "3. c3",
       "note": "Ponziani."
      },
      {
       "label": "3... d5",
       "note": "Counter in the center — best response to the Ponziani."
      },
      {
       "label": "4. Qa4",
       "note": "Gambit line — pressure the Nc6 and complicate immediately."
      },
      {
       "label": "4... dxe4",
       "note": "Black grabs the pawn."
      },
      {
       "label": "5. Nxe5",
       "note": "Take the e5 pawn with the knight — White sacrifices for activity."
      },
      {
       "label": "5... Qd5",
       "note": "Black grabs both knights."
      },
      {
       "label": "6. Nxc6",
       "note": "White captures the Nc6 — complications everywhere."
      },
      {
       "label": "6... bxc6",
       "note": "Black recaptures — doubled pawns but material ahead."
      },
      {
       "label": "7. Bc4",
       "note": "Develop with tempo — threaten the Qd5."
      },
      {
       "label": "7... Qd6",
       "note": "Best square for the queen. White has sacrificed material for a huge attack. Extremely sharp."
      }
     ]
    },
    {
     "name": "Spanish Fork Trick",
     "moves": "1. e4 e5 2. Nf3 Nc6 3. c3 f5 4. d4 fxe4 5. Ng5 d5 6. dxe5 Nh6 7. f3 exf3 8. Nxf3",
     "notes": [
      {
       "label": "1. e4",
       "note": "Open."
      },
      {
       "label": "1... e5",
       "note": "Mirror."
      },
      {
       "label": "2. Nf3",
       "note": "Develop."
      },
      {
       "label": "2... Nc6",
       "note": "Defend."
      },
      {
       "label": "3. c3",
       "note": "Ponziani."
      },
      {
       "label": "3... f5",
       "note": "Aggressive — Black attacks e4 with the f-pawn immediately."
      },
      {
       "label": "4. d4",
       "note": "Strike the center before Black gets organized."
      },
      {
       "label": "4... fxe4",
       "note": "Black grabs e4."
      },
      {
       "label": "5. Ng5",
       "note": "Attack f7 directly — the Fork Trick begins."
      },
      {
       "label": "5... d5",
       "note": "Best — counter in the center."
      },
      {
       "label": "6. dxe5",
       "note": "Capture and maintain the pressure."
      },
      {
       "label": "6... Nh6",
       "note": "Defend f7 — the only decent move."
      },
      {
       "label": "7. f3",
       "note": "Undermine the e4 pawn."
      },
      {
       "label": "7... exf3",
       "note": "Black captures."
      },
      {
       "label": "8. Nxf3",
       "note": "Recapture — White has active pieces and Black's king is unsafe. Wild, tactical play follows."
      }
     ]
    },
    {
     "name": "Caro Variation",
     "moves": "1. e4 e5 2. Nf3 Nc6 3. c3 d5 4. Bb5 Nge7 5. exd5 Nxd5 6. O-O Bd6 7. d4 exd4 8. cxd4",
     "notes": [
      {
       "label": "1. e4",
       "note": "Open."
      },
      {
       "label": "1... e5",
       "note": "Mirror."
      },
      {
       "label": "2. Nf3",
       "note": "Develop."
      },
      {
       "label": "2... Nc6",
       "note": "Defend."
      },
      {
       "label": "3. c3",
       "note": "Ponziani."
      },
      {
       "label": "3... d5",
       "note": "Counter in the center."
      },
      {
       "label": "4. Bb5",
       "note": "Caro Variation — pin the Nc6 Ruy Lopez style after 1.e4 e5."
      },
      {
       "label": "4... Nge7",
       "note": "Develop the knight to e7, planning Nxd5 or Ng6."
      },
      {
       "label": "5. exd5",
       "note": "Capture and open the position."
      },
      {
       "label": "5... Nxd5",
       "note": "Recapture with the knight — central control."
      },
      {
       "label": "6. O-O",
       "note": "Castle."
      },
      {
       "label": "6... Bd6",
       "note": "Develop the bishop — target h2 eventually."
      },
      {
       "label": "7. d4",
       "note": "Strike the center and challenge Black's knight."
      },
      {
       "label": "7... exd4",
       "note": "Black captures."
      },
      {
       "label": "8. cxd4",
       "note": "Recapture — White has a strong center and active pieces. A solid Ponziani position."
      }
     ]
    }
   ]
  }
 ],
 "black": [
  {
   "name": "Sicilian Defense",
   "variations": [
    {
     "name": "Najdorf Variation",
     "moves": "1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6 6. Bg5 e6 7. f4 Qb6 8. Qd2 Qxb2",
     "notes": []
    },
    {
     "name": "Dragon Variation",
     "moves": "1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 g6 6. Be3 Bg7 7. f3 O-O 8. Qd2 Nc6 9. O-O-O d5",
     "notes": []
    },
    {
     "name": "Scheveningen",
     "moves": "1. e4 c5 2. Nf3 e6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 d6 6. Be2 Be7 7. O-O O-O 8. f4 Nc6",
     "notes": []
    },
    {
     "name": "Classical Variation",
     "moves": "1. e4 c5 2. Nf3 Nc6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 d6 6. Bg5 e6 7. Qd2 Be7 8. O-O-O O-O",
     "notes": []
    }
   ]
  },
  {
   "name": "Caro-Kann Defense",
   "variations": [
    {
     "name": "Classical Line",
     "moves": "1. e4 c6 2. d4 d5 3. Nc3 dxe4 4. Nxe4 Bf5 5. Ng3 Bg6 6. h4 h6 7. Nf3 Nd7 8. h5 Bh7 9. Bd3 Bxd3 10. Qxd3 e6",
     "notes": []
    },
    {
     "name": "Advance Variation",
     "moves": "1. e4 c6 2. d4 d5 3. e5 Bf5 4. Nf3 e6 5. Be2 Nd7 6. O-O Ne7 7. Na3 c5 8. c3 Nc6",
     "notes": []
    },
    {
     "name": "Panov-Botvinnik",
     "moves": "1. e4 c6 2. d4 d5 3. exd5 cxd5 4. c4 Nf6 5. Nc3 e6 6. Nf3 Be7 7. cxd5 Nxd5 8. Bd3 Nc6 9. O-O O-O",
     "notes": []
    },
    {
     "name": "Two Knights",
     "moves": "1. e4 c6 2. Nc3 d5 3. Nf3 Bg4 4. h3 Bxf3 5. Qxf3 e6 6. d4 Nf6 7. Bd3 Bb4 8. O-O O-O",
     "notes": []
    }
   ]
  },
  {
   "name": "French Defense",
   "variations": [
    {
     "name": "Winawer Variation",
     "moves": "1. e4 e6 2. d4 d5 3. Nc3 Bb4 4. e5 c5 5. a3 Bxc3+ 6. bxc3 Ne7 7. Qg4 Qc7 8. Qxg7 Rg8 9. Qxh7 cxd4",
     "notes": []
    },
    {
     "name": "Classical Variation",
     "moves": "1. e4 e6 2. d4 d5 3. Nc3 Nf6 4. Bg5 Be7 5. e5 Nfd7 6. Bxe7 Qxe7 7. f4 a6 8. Nf3 c5",
     "notes": []
    },
    {
     "name": "Tarrasch Variation",
     "moves": "1. e4 e6 2. d4 d5 3. Nd2 Nf6 4. e5 Nfd7 5. Bd3 c5 6. c3 Nc6 7. Ne2 cxd4 8. cxd4 f6",
     "notes": []
    },
    {
     "name": "Advance Variation",
     "moves": "1. e4 e6 2. d4 d5 3. e5 c5 4. c3 Nc6 5. Nf3 Qb6 6. a3 c4 7. Nbd2 Na5 8. Be2 Bd7",
     "notes": []
    }
   ]
  },
  {
   "name": "Scandinavian Defense",
   "variations": [
    {
     "name": "Main Line (3...Qd6)",
     "moves": "1. e4 d5 2. exd5 Qxd5 3. Nc3 Qd6 4. d4 Nf6 5. Nf3 a6 6. Ne5 c6 7. Bc4 b5 8. Bb3",
     "notes": []
    },
    {
     "name": "Modern (3...Qa5)",
     "moves": "1. e4 d5 2. exd5 Qxd5 3. Nc3 Qa5 4. d4 Nf6 5. Nf3 Bg4 6. h3 Bh5 7. g4 Bg6 8. Ne5",
     "notes": []
    },
    {
     "name": "Icelandic Gambit",
     "moves": "1. e4 d5 2. exd5 Nf6 3. c4 e6 4. dxe6 Bxe6 5. d4 Bb4+ 6. Nc3 Qe7 7. Be3 Nc6 8. a3 Bxc3+",
     "notes": []
    },
    {
     "name": "Portuguese Gambit",
     "moves": "1. e4 d5 2. exd5 Nf6 3. d4 Bg4 4. Nf3 Qxd5 5. Be2 Bxf3 6. Bxf3 Qe6+ 7. Qe2 Qxe2+",
     "notes": []
    }
   ]
  },
  {
   "name": "Queen's Gambit Declined",
   "variations": [
    {
     "name": "Orthodox Defense",
     "moves": "1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. Bg5 Be7 5. e3 O-O 6. Nf3 Nbd7 7. Rc1 c6 8. Bd3 dxc4 9. Bxc4 Nd5",
     "notes": []
    },
    {
     "name": "Ragozin Defense",
     "moves": "1. d4 d5 2. c4 e6 3. Nf3 Nf6 4. Nc3 Bb4 5. Bg5 h6 6. Bxf6 Qxf6 7. e3 O-O 8. Rc1 dxc4 9. Bxc4",
     "notes": []
    },
    {
     "name": "Semi-Tarrasch",
     "moves": "1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. Nf3 c5 5. cxd5 Nxd5 6. e3 Nc6 7. Bd3 cxd4 8. exd4 Be7",
     "notes": []
    },
    {
     "name": "Lasker Defense",
     "moves": "1. d4 d5 2. c4 e6 3. Nc3 Nf6 4. Bg5 Be7 5. e3 O-O 6. Nf3 h6 7. Bh4 Ne4 8. Bxe7 Qxe7 9. Nxe4 dxe4",
     "notes": []
    }
   ]
  },
  {
   "name": "King's Indian Defense",
   "variations": [
    {
     "name": "Classical Variation",
     "moves": "1. d4 Nf6 2. c4 g6 3. Nc3 Bg7 4. e4 d6 5. Nf3 O-O 6. Be2 e5 7. O-O Nc6 8. d5 Ne7 9. Ne1 Nd7",
     "notes": []
    },
    {
     "name": "Samisch Variation",
     "moves": "1. d4 Nf6 2. c4 g6 3. Nc3 Bg7 4. e4 d6 5. f3 O-O 6. Be3 e5 7. d5 Nh5 8. Qd2 Qh4+ 9. g3",
     "notes": []
    },
    {
     "name": "Four Pawns Attack",
     "moves": "1. d4 Nf6 2. c4 g6 3. Nc3 Bg7 4. e4 d6 5. f4 O-O 6. Nf3 c5 7. dxc5 Qa5 8. Bd3 Qxc5 9. Qe2",
     "notes": []
    },
    {
     "name": "Averbakh Variation",
     "moves": "1. d4 Nf6 2. c4 g6 3. Nc3 Bg7 4. e4 d6 5. Be2 O-O 6. Bg5 c5 7. d5 Qb6 8. Qd2 Nbd7 9. Nf3",
     "notes": []
    }
   ]
  },
  {
   "name": "Slav Defense",
   "variations": [
    {
     "name": "Main Line",
     "moves": "1. d4 d5 2. c4 c6 3. Nf3 Nf6 4. Nc3 dxc4 5. a4 Bf5 6. e3 e6 7. Bxc4 Bb4 8. O-O O-O 9. Qe2",
     "notes": []
    },
    {
     "name": "Semi-Slav (Meran)",
     "moves": "1. d4 d5 2. c4 c6 3. Nf3 Nf6 4. Nc3 e6 5. e3 Nbd7 6. Bd3 dxc4 7. Bxc4 b5 8. Bd3 Bb7 9. e4",
     "notes": []
    },
    {
     "name": "Semi-Slav (Anti-Meran)",
     "moves": "1. d4 d5 2. c4 c6 3. Nf3 Nf6 4. Nc3 e6 5. Bg5 h6 6. Bh4 dxc4 7. e4 g5 8. Bg3 b5 9. Be2 Bb7",
     "notes": []
    },
    {
     "name": "Chebanenko Variation",
     "moves": "1. d4 d5 2. c4 c6 3. Nf3 Nf6 4. Nc3 a6 5. e3 e6 6. b3 Bb4 7. Bd2 Nbd7 8. Bd3 O-O",
     "notes": []
    }
   ]
  },
  {
   "name": "Nimzo-Indian Defense",
   "variations": [
    {
     "name": "Classical (4.Qc2)",
     "moves": "1. d4 Nf6 2. c4 e6 3. Nc3 Bb4 4. Qc2 O-O 5. a3 Bxc3+ 6. Qxc3 b6 7. Bg5 Bb7 8. e3 d6 9. f3",
     "notes": []
    },
    {
     "name": "Rubinstein (4.e3)",
     "moves": "1. d4 Nf6 2. c4 e6 3. Nc3 Bb4 4. e3 O-O 5. Bd3 d5 6. Nf3 c5 7. O-O Nc6 8. a3 Bxc3 9. bxc3 dxc4",
     "notes": []
    },
    {
     "name": "Samisch (4.a3)",
     "moves": "1. d4 Nf6 2. c4 e6 3. Nc3 Bb4 4. a3 Bxc3+ 5. bxc3 O-O 6. e3 c5 7. Bd3 Nc6 8. Ne2 b6 9. e4 Ne8",
     "notes": []
    },
    {
     "name": "Leningrad (4.Bg5)",
     "moves": "1. d4 Nf6 2. c4 e6 3. Nc3 Bb4 4. Bg5 h6 5. Bh4 c5 6. d5 d6 7. e3 Bxc3+ 8. bxc3 e5 9. Nf3",
     "notes": []
    }
   ]
  }
 ]
};
