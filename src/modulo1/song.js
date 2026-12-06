/**
 * A pequena música usada nas cenas de melodia/harmonia/ritmo
 * (navio e analogia matemática): 4 compassos, 32 colcheias.
 */
export const CHORDS = [
  { name: 'C', notes: [48, 60, 64, 67], pcs: [0, 4, 7], color: '#f2b84b' },
  { name: 'Am', notes: [45, 57, 60, 64], pcs: [9, 0, 4], color: '#a58bff' },
  { name: 'F', notes: [41, 57, 60, 65], pcs: [5, 9, 0], color: '#5ad1c4' },
  { name: 'G', notes: [43, 55, 59, 62], pcs: [7, 11, 2], color: '#ff7a6b' },
];
const _ = null;
export const MELODY = [
  67, _, 72, _, 76, 74, 72, _,
  69, _, 72, _, 76, _, 74, 72,
  65, _, 69, _, 72, _, 69, 72,
  71, _, 74, 71, 67, _, _, _,
];
export const BPM = 92;
