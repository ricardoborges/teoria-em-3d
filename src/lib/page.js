import '../styles.css';
import { useDict, applyDom, bindLangSwitch, t } from './i18n.js';
import { initQuiz } from '../modulo1/quiz.js';
import { stopAllSound } from './audio.js';
import { renderModuleTrail } from './trail.js';

/**
 * Montagem padrão de uma página de módulo:
 * idioma, tópicos do hero, cenas 3D sob demanda, navegação e quiz.
 */
/**
 * Acrescenta um botão "Parar" às cenas com som que não têm o próprio Tocar/Parar.
 */
export function addStopButtons(keys) {
  for (const key of keys) {
    const card = document.querySelector(`[data-scene="${key}"]`);
    if (!card) continue;
    const bars = card.querySelectorAll('.controls');
    const bar = bars[bars.length - 1];
    const b = document.createElement('button');
    b.className = 'btn stop';
    b.textContent = t('common.stop');
    b.addEventListener('click', stopAllSound);
    if (!bar.querySelector('.spacer')) {
      const sp = document.createElement('span');
      sp.className = 'spacer';
      bar.appendChild(sp);
    }
    bar.appendChild(b);
  }
}

export function initPage({ content, loaders, stopButtons = [] }) {
  useDict(content);
  applyDom();
  bindLangSwitch();

  const trail = t('hero.trail');
  if (trail && typeof trail === 'object') {
    renderModuleTrail(document.querySelector('.hero'), trail);
  }

  const list = document.getElementById('topic-list');
  const topics = t('hero.topics');
  if (list && Array.isArray(topics)) {
    for (const [id, label] of topics) {
      const li = document.createElement('li');
      li.innerHTML = `<a href="#${id}">${label}</a>`;
      list.appendChild(li);
    }
  }

  const scenes = new Map();
  function getScene(key) {
    if (!scenes.has(key)) {
      const card = document.querySelector(`[data-scene="${key}"]`);
      scenes.set(
        key,
        loaders[key]()
          .then((m) => m.default(card))
          .catch((err) => {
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

  const links = [...document.querySelectorAll('.toc a')];
  const sections = links.map((a) => document.querySelector(a.getAttribute('href')));
  const bar = document.querySelector('.progress span');
  const onScroll = () => {
    const y = window.scrollY + 120;
    let active = -1;
    sections.forEach((s, i) => s && s.offsetTop <= y && (active = i));
    links.forEach((a, i) => a.classList.toggle('active', i === active));
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.width = `${(window.scrollY / Math.max(1, max)) * 100}%`;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  addStopButtons(stopButtons);

  const quiz = document.getElementById('quiz');
  if (quiz) initQuiz(quiz);

  return { getScene };
}
