import '../styles.css';
import content from './content.js';
import { useDict, applyDom, bindLangSwitch, t } from '../lib/i18n.js';
import { name, altName } from '../lib/notes.js';
import { initQuiz } from './quiz.js';
import { addStopButtons } from '../lib/page.js';
import { renderModuleTrail } from '../lib/trail.js';

useDict(content);
applyDom();
bindLangSwitch();
renderModuleTrail(document.querySelector('.hero'), t('hero.trail'));

// lista de tópicos do hero
const list = document.getElementById('topic-list');
for (const [id, label] of t('hero.topics')) {
  const li = document.createElement('li');
  li.innerHTML = `<a href="#${id}">${label}</a>`;
  list.appendChild(li);
}

// tabela de notas (C D E F G A B)
const table = document.getElementById('note-table');
[0, 2, 4, 5, 7, 9, 11].forEach((pc) => {
  const b = document.createElement('button');
  b.innerHTML = `<b>${['C', 'D', 'E', 'F', 'G', 'A', 'B'][[0, 2, 4, 5, 7, 9, 11].indexOf(pc)]}</b><span>${
    ['Dó', 'Ré', 'Mi', 'Fá', 'Sol', 'Lá', 'Si'][[0, 2, 4, 5, 7, 9, 11].indexOf(pc)]
  }</span>`;
  b.addEventListener('click', async () => (await getScene('string'))?.playPc(pc));
  table.appendChild(b);
});

// ---------- cenas 3D, carregadas sob demanda ----------
const loaders = {
  sequencer: () => import('./scene-sequencer.js'),
  ship: () => import('./scene-ship.js'),
  graph: () => import('./scene-graph.js'),
  string: () => import('./scene-string.js'),
  physics: () => import('./scene-physics.js'),
  harmonics: () => import('./scene-harmonics.js'),
  timbre: () => import('./scene-timbre.js'),
  chromatic: () => import('./scene-chromatic.js'),
  intervals: () => import('./scene-intervals.js'),
  instruments: () => import('./scene-instruments.js'),
};
const scenes = new Map();

function getScene(key) {
  if (!scenes.has(key)) {
    const card = document.querySelector(`[data-scene="${key}"]`);
    scenes.set(
      key,
      loaders[key]().then((m) => m.default(card)).catch((err) => {
        console.error(`[cena ${key}]`, err);
        card.querySelector('[data-stage]').innerHTML = `<p style="padding:24px;color:#c0492f">WebGL: ${err.message}</p>`;
      }),
    );
  }
  return scenes.get(key);
}

const io = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        getScene(e.target.dataset.scene);
        io.unobserve(e.target);
      }
    }
  },
  { rootMargin: '600px 0px' },
);
document.querySelectorAll('[data-scene]').forEach((el) => io.observe(el));

// ---------- navegação: seção ativa + barra de progresso ----------
const links = [...document.querySelectorAll('.toc a')];
const sections = links.map((a) => document.querySelector(a.getAttribute('href')));
const bar = document.querySelector('.progress span');
function onScroll() {
  const y = window.scrollY + 120;
  let active = -1;
  sections.forEach((s, i) => s && s.offsetTop <= y && (active = i));
  links.forEach((a, i) => a.classList.toggle('active', i === active));
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.width = `${(window.scrollY / Math.max(1, max)) * 100}%`;
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

initQuiz(document.getElementById('quiz'));
addStopButtons(['string', 'harmonics', 'timbre', 'chromatic', 'intervals', 'instruments']);

// usado por cenas que precisam de nomes curtos
export { name, altName };
