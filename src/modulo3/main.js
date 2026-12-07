import content from './content.js';
import { initPage } from '../lib/page.js';

initPage({
  content,
  stopButtons: ['stack', 'majmin', 'cifra', 'voicings'],
  loaders: {
    stack: () => import('./scene-stack.js'),
    majmin: () => import('./scene-majmin.js'),
    cifra: () => import('./scene-cifra.js'),
    voicings: () => import('./scene-voicings.js'),
    platform: () => import('./scene-platform.js'),
  },
});
