import { lang } from './i18n.js';

export const SHARPS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const FLATS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
export const SOLFEGE = ['Dó', 'Dó#', 'Ré', 'Ré#', 'Mi', 'Fá', 'Fá#', 'Sol', 'Sol#', 'Lá', 'Lá#', 'Si'];
export const SOLFEGE_FLAT = ['Dó', 'Réb', 'Ré', 'Mib', 'Mi', 'Fá', 'Solb', 'Sol', 'Láb', 'Lá', 'Sib', 'Si'];

export const NATURALS = [0, 2, 4, 5, 7, 9, 11];
export const pcOf = (midi) => ((midi % 12) + 12) % 12;
export const isNatural = (pc) => NATURALS.includes(pcOf(pc));

export const midiToFreq = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

/** Nome no idioma atual, versão com sustenido: "Dó#" (pt) / "C#" (en). */
export function name(pc) {
  pc = pcOf(pc);
  return lang === 'pt' ? SOLFEGE[pc] : SHARPS[pc];
}

/** Versão com bemol: "Réb" / "Db". */
export function flatName(pc) {
  pc = pcOf(pc);
  return lang === 'pt' ? SOLFEGE_FLAT[pc] : FLATS[pc];
}

/** "Dó# / Réb" para alterações, "Dó" para naturais. */
export function fullName(pc) {
  pc = pcOf(pc);
  return isNatural(pc) ? name(pc) : `${name(pc)} / ${flatName(pc)}`;
}

/** Nome secundário (a "outra" notação): letra em pt, solfejo em en. */
export function altName(pc) {
  pc = pcOf(pc);
  return lang === 'pt' ? SHARPS[pc] : SOLFEGE[pc];
}

/** Descreve uma distância em semitons: "1 tom e meio" / "1 and a half tones". */
export function describeDistance(semitones) {
  const s = Math.abs(semitones);
  const tons = Math.floor(s / 2);
  const meio = s % 2 === 1;
  if (lang === 'pt') {
    if (s === 0) return 'mesma nota (uníssono)';
    if (tons === 0) return '1 semitom (meio tom)';
    const tt = `${tons} ${tons === 1 ? 'tom' : 'tons'}`;
    return meio ? `${tt} e meio` : tt;
  }
  if (s === 0) return 'same note (unison)';
  if (tons === 0) return '1 semitone (half step)';
  if (meio) return `${tons} and a half tones`;
  return `${tons} ${tons === 1 ? 'tone (whole step)' : 'tones'}`;
}

export const semitoneWord = (n) =>
  lang === 'pt' ? `${n} ${n === 1 ? 'semitom' : 'semitons'}` : `${n} ${n === 1 ? 'semitone' : 'semitones'}`;
