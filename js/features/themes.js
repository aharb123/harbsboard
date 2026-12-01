// Readable names for Lichess puzzle themes.
const SPECIAL = {
  mateIn1: 'Mate in 1', mateIn2: 'Mate in 2', mateIn3: 'Mate in 3', mateIn4: 'Mate in 4', mateIn5: 'Mate in 5 or more',
  superGM: 'Super GM games', masterVsMaster: 'Master vs master', master: 'Master games', xRayAttack: 'X-ray attack',
  killBoxMate: 'Kill box mate', vukovicMate: 'Vuković mate', anastasiaMate: "Anastasia's mate", arabianMate: 'Arabian mate',
  bodenMate: "Boden's mate", doubleBishopMate: 'Double bishop mate', dovetailMate: 'Dovetail mate', hookMate: 'Hook mate',
};

export function themeName(key) {
  if (SPECIAL[key]) return SPECIAL[key];
  const words = key.replace(/([a-z])([A-Z0-9])/g, '$1 $2').toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}
