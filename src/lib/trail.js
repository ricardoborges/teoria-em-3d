import { lang } from './i18n.js';

/**
 * Os 6 building blocks fundamentais da trilha:
 * Som -> Nota -> Intervalo -> Escala -> Acorde -> Campo Harmônico
 */
export const TRAIL_STEPS = {
  pt: [
    { id: 'som', num: '01', name: 'Som' },
    { id: 'nota', num: '02', name: 'Nota' },
    { id: 'intervalo', num: '03', name: 'Intervalo' },
    { id: 'escala', num: '04', name: 'Escala' },
    { id: 'acorde', num: '05', name: 'Acorde' },
    { id: 'campo', num: '06', name: 'Campo Harmônico' },
  ],
  en: [
    { id: 'som', num: '01', name: 'Sound' },
    { id: 'nota', num: '02', name: 'Note' },
    { id: 'intervalo', num: '03', name: 'Interval' },
    { id: 'escala', num: '04', name: 'Scale' },
    { id: 'acorde', num: '05', name: 'Chord' },
    { id: 'campo', num: '06', name: 'Harmonic Field' },
  ],
};

const LABELS = {
  pt: {
    kicker: 'Trilha dos Building Blocks',
    here: 'Neste módulo',
    done: 'Visto',
    next: 'Adiante',
    allLink: 'Ver trilha interativa →',
  },
  en: [
    // fallback object below
  ],
};
LABELS.en = {
  kicker: 'Building Blocks Path',
  here: 'In this module',
  done: 'Covered',
  next: 'Ahead',
  allLink: 'Interactive path →',
};

/**
 * Renderiza uma barra compacta de localização na trilha dentro do .hero de um módulo.
 * `states`: mapa { [id]: { status: 'done' | 'active' | 'upcoming', href?: string, note?: string } }
 */
export function renderModuleTrail(heroEl, trailConfig) {
  if (!heroEl || !trailConfig) return;
  const steps = TRAIL_STEPS[lang] ?? TRAIL_STEPS.pt;
  const lb = LABELS[lang] ?? LABELS.pt;

  const box = document.createElement('div');
  box.className = 'module-trail';
  box.setAttribute('aria-label', lb.kicker);

  const head = document.createElement('div');
  head.className = 'module-trail-head';
  head.innerHTML = `
    <span class="module-trail-title">${lb.kicker}</span>
    ${trailConfig.summary ? `<span class="module-trail-summary">${trailConfig.summary}</span>` : ''}
    <a class="module-trail-link" href="./index.html#trilha">${lb.allLink}</a>
  `;
  box.appendChild(head);

  const list = document.createElement('ol');
  list.className = 'module-trail-steps';

  steps.forEach((s, idx) => {
    const cfg = trailConfig.steps?.[s.id] ?? { status: 'upcoming' };
    const li = document.createElement('li');
    li.className = `mt-step is-${cfg.status}`;

    const inner = `
      <span class="mt-num">${s.num}</span>
      <span class="mt-name">${s.name}</span>
      ${cfg.tag ? `<span class="mt-tag">${cfg.tag}</span>` : ''}
    `;

    if (cfg.href) {
      const a = document.createElement('a');
      a.href = cfg.href;
      a.innerHTML = inner;
      li.appendChild(a);
    } else {
      const span = document.createElement('span');
      span.className = 'mt-box';
      span.innerHTML = inner;
      li.appendChild(span);
    }

    list.appendChild(li);
    if (idx < steps.length - 1) {
      const arrow = document.createElement('li');
      arrow.className = 'mt-arrow';
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '→';
      list.appendChild(arrow);
    }
  });

  box.appendChild(list);

  const lead = heroEl.querySelector('.lead');
  if (lead) {
    lead.insertAdjacentElement('afterend', box);
  } else {
    heroEl.appendChild(box);
  }
}
