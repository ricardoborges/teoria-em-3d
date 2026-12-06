import { lang } from './i18n.js';
import { pcOf } from './notes.js';

/**
 * Teoria com grafia correta: uma nota é { letter: 0..6, acc: -2..2 }.
 * letter 0 = Dó/C, 1 = Ré/D … 6 = Si/B. acc +1 = sustenido, -1 = bemol.
 * Assim uma escala sempre usa cada letra uma vez (Fá maior tem Sib, não Lá#).
 */
export const LETTER_PC = [0, 2, 4, 5, 7, 9, 11];
const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const SOLF = ['Dó', 'Ré', 'Mi', 'Fá', 'Sol', 'Lá', 'Si'];
const ACC = { '-2': 'bb', '-1': 'b', 0: '', 1: '#', 2: '##' };

export const note = (letter, acc = 0) => ({ letter: ((letter % 7) + 7) % 7, acc });
export const pcOfNote = (n) => pcOf(LETTER_PC[n.letter] + n.acc);

/** "Sib" (pt) / "Bb" (en). */
export function spell(n) {
  return (lang === 'pt' ? SOLF[n.letter] : LETTERS[n.letter]) + ACC[n.acc];
}

export const MAJOR = [2, 2, 1, 2, 2, 2, 1];
export const MINOR = [2, 1, 2, 2, 1, 2, 2];

/** Sete notas da escala, cada uma numa letra diferente, a partir de `root`. */
export function buildScale(root, steps) {
  const out = [root];
  let semis = 0;
  for (let i = 1; i < 7; i++) {
    semis += steps[i - 1];
    out.push(noteAt(root, i, semis));
  }
  return out;
}

/** Nota que fica `degreeIdx` letras acima de `root`, a `semis` semitons de distância. */
export function noteAt(root, degreeIdx, semis) {
  const letter = (root.letter + degreeIdx) % 7;
  const natural = LETTER_PC[letter];
  const target = pcOf(LETTER_PC[root.letter] + root.acc + semis);
  let acc = target - natural;
  if (acc > 6) acc -= 12;
  if (acc < -6) acc += 12;
  return note(letter, acc);
}

/** Tônicas usuais (a grafia mais comum de cada uma das 12 notas). */
export const MAJOR_ROOTS = [note(0), note(1, -1), note(1), note(2, -1), note(2), note(3), note(3, 1), note(4), note(5, -1), note(5), note(6, -1), note(6)];
export const MINOR_ROOTS = [note(0), note(0, 1), note(1), note(1, 1), note(2), note(3), note(3, 1), note(4), note(4, 1), note(5), note(6, -1), note(6)];

/**
 * Intervalos simples, de 0 a 12 semitons.
 * deg = número do grau (1–8), q = qualidade: J justa, M maior, m menor, A aumentada, d diminuta.
 */
export const INTERVALS = [
  { semis: 0, deg: 1, q: 'J' },
  { semis: 1, deg: 2, q: 'm' },
  { semis: 2, deg: 2, q: 'M' },
  { semis: 3, deg: 3, q: 'm' },
  { semis: 4, deg: 3, q: 'M' },
  { semis: 5, deg: 4, q: 'J' },
  { semis: 6, deg: 4, q: 'A', alt: { deg: 5, q: 'd' } },
  { semis: 7, deg: 5, q: 'J' },
  { semis: 8, deg: 6, q: 'm', alt: { deg: 5, q: 'A' } },
  { semis: 9, deg: 6, q: 'M' },
  { semis: 10, deg: 7, q: 'm' },
  { semis: 11, deg: 7, q: 'M' },
  { semis: 12, deg: 8, q: 'J' },
];

const ORD_PT = ['', 'uníssono', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sétima', 'oitava'];
const ORD_EN = ['', 'unison', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'octave'];
const Q_PT_F = { J: 'justa', M: 'maior', m: 'menor', A: 'aumentada', d: 'diminuta' };
const Q_PT_M = { J: 'justo', M: 'maior', m: 'menor', A: 'aumentado', d: 'diminuto' };
const Q_EN = { J: 'perfect', M: 'major', m: 'minor', A: 'augmented', d: 'diminished' };

/** "quinta justa" / "perfect fifth". */
export function intervalName(deg, q) {
  if (lang === 'pt') {
    if (deg === 1) return `uníssono ${Q_PT_M[q]}`;
    return `${ORD_PT[deg]} ${Q_PT_F[q]}`;
  }
  return `${Q_EN[q]} ${ORD_EN[deg]}`;
}

/** Abreviação: "5J" / "P5", "3m" / "m3". */
export function intervalShort(deg, q) {
  if (lang === 'pt') return `${deg}${q}`;
  return `${{ J: 'P', M: 'M', m: 'm', A: 'A', d: 'd' }[q]}${deg}`;
}

/** Cor por qualidade (a mesma na cena e no texto). */
export const Q_COLOR = { J: '#5ad1c4', M: '#f2b84b', m: '#a58bff', A: '#ff7a6b', d: '#ff7a6b' };
