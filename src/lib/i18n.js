/**
 * Internacionalização simples: pt-BR e en-US.
 * O idioma é lido uma vez ao carregar (?lang=, localStorage, navegador).
 * Trocar o idioma recarrega a página — assim as cenas 3D (rótulos desenhados
 * em textura) já nascem no idioma certo.
 */
export const LANGS = { pt: 'pt-BR', en: 'en-US' };

function detect() {
  const q = new URLSearchParams(location.search).get('lang');
  if (q && q in LANGS) {
    localStorage.setItem('lang', q);
    return q;
  }
  const saved = localStorage.getItem('lang');
  if (saved && saved in LANGS) return saved;
  return (navigator.language || 'pt').toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

export const lang = detect();
document.documentElement.lang = LANGS[lang];

let dict = {};

/** Registra o dicionário { pt: {...}, en: {...} } da página. */
export function useDict(d) {
  dict = d[lang] ?? d.pt;
  return dict;
}

/** Busca chave com pontos ("quiz.title"). Aceita {vars}. */
export function t(key, vars) {
  const v = key.split('.').reduce((o, k) => (o == null ? o : o[k]), dict);
  if (v == null) return key;
  if (typeof v !== 'string' || !vars) return v;
  return v.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}

/** Preenche elementos com data-i18n (innerHTML) e data-i18n-<attr>. */
export function applyDom(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.innerHTML = t(el.dataset.i18n);
  });
  root.querySelectorAll('*').forEach((el) => {
    for (const a of el.attributes) {
      if (a.name.startsWith('data-i18n-') ) {
        el.setAttribute(a.name.slice(10), t(a.value));
      }
    }
  });
  const title = t('meta.title');
  if (title !== 'meta.title') document.title = title;
}

/**
 * Item de menu global que leva ao jogo 3D de intervalos.
 * Fica no topo de todas as páginas, antes da troca de idioma.
 */
function addGameLink(root) {
  const sw = root.querySelector('.topbar .lang-switch');
  if (!sw || document.body.classList.contains('game-page') || root.querySelector('.game-link')) return;
  const a = document.createElement('a');
  a.className = 'game-link';
  a.href = './jogo-intervalos.html';
  a.title = lang === 'pt' ? 'O conceito fundamental mais importante · Jogo 3D' : 'The most important fundamental concept · 3D Game';
  a.innerHTML = `<span>${lang === 'pt' ? 'Jogo 3D: Intervalos' : '3D Game: Intervals'}</span>`;
  sw.before(a);
}

/** Botões de idioma: <button data-lang="pt"> */
export function bindLangSwitch(root = document) {
  addGameLink(root);
  root.querySelectorAll('[data-lang]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
    b.addEventListener('click', () => {
      if (b.dataset.lang === lang) return;
      localStorage.setItem('lang', b.dataset.lang);
      const url = new URL(location.href);
      url.searchParams.set('lang', b.dataset.lang);
      location.href = url.toString();
    });
  });
}
