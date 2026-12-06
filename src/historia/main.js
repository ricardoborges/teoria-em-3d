import content from './content.js';
import { initPage } from '../lib/page.js';

initPage({
  content,
  stopButtons: ['monochord', 'fifths', 'guido', 'tuning'],
  loaders: {
    timeline: () => import('./scene-timeline.js'),
    monochord: () => import('./scene-monochord.js'),
    fifths: () => import('./scene-fifths.js'),
    guido: () => import('./scene-guido.js'),
    tuning: () => import('./scene-tuning.js'),
  },
});
