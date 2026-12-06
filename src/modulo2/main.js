import content from './content.js';
import { initPage } from '../lib/page.js';
import { playTone, claimAudio, midiToFreq } from '../lib/audio.js';

initPage({
  content,
  stopButtons: ['scales', 'shapes', 'degrees', 'qualities', 'octaves'],
  loaders: {
    pitchvol: () => import('./scene-pitchvol.js'),
    scales: () => import('./scene-scales.js'),
    shapes: () => import('./scene-shapes.js'),
    degrees: () => import('./scene-degrees.js'),
    qualities: () => import('./scene-qualities.js'),
    octaves: () => import('./scene-octaves.js'),
  },
});

// botões de enarmonia no texto: dois nomes, o mesmo som
document.querySelectorAll('[data-enh]').forEach((b) =>
  b.addEventListener('click', () => {
    claimAudio('enh', () => {});
    playTone(midiToFreq(Number(b.dataset.enh)), { timbre: 'piano', duration: 0.9, gain: 0.26 });
  }),
);
