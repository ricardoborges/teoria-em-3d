import * as THREE from 'three';
import '../styles.css';
import { useDict, applyDom, bindLangSwitch, t, lang } from '../lib/i18n.js';
import { Stage } from '../lib/stage.js';
import { makeSprite } from '../lib/label.js';
import { name, isNatural } from '../lib/notes.js';
import { playTone, midiToFreq } from '../lib/audio.js';

const MODULES = {
  pt: [
    ['Definições básicas', 'Música, notas, timbre, sustenido e bemol, tons e semitons.'],
    ['Aprendendo a se localizar', 'Escalas, graus e o mapa do instrumento.'],
    ['Iniciando no mundo dos acordes', 'O que é um acorde e como ele soa.'],
    ['Aprendendo a construir acordes', 'Tríades, tétrades e cifras.'],
    ['Entrando no mundo da improvisação', 'Primeiros passos para improvisar.'],
    ['Descobrindo a função dos acordes', 'Campo harmônico e funções.'],
    ['Explorando notas e sensações', 'Intervalos e suas cores.'],
    ['Incrementando acordes e tonalidades', 'Extensões e tonalidades vizinhas.'],
    ['Improvisando em funções harmônicas', 'Escolhendo notas para cada acorde.'],
    ['Aprendendo recursos do Jazz', 'Ferramentas da linguagem jazzística.'],
    ['Expandindo e trabalhando as ideias', 'Desenvolvimento de frases.'],
    ['Tocando com o coração e com o cérebro', 'Juntando teoria e expressão.'],
  ],
  en: [
    ['The basics', 'Music, notes, timbre, sharps and flats, whole and half steps.'],
    ['Finding your way around', 'Scales, degrees and the map of the instrument.'],
    ['Into the world of chords', 'What a chord is and how it sounds.'],
    ['Building chords', 'Triads, seventh chords and chord symbols.'],
    ['Into improvisation', 'First steps in improvising.'],
    ['What chords do', 'Diatonic harmony and chord functions.'],
    ['Notes and feelings', 'Intervals and their colors.'],
    ['Richer chords and keys', 'Extensions and related keys.'],
    ['Improvising over harmonic functions', 'Choosing notes for each chord.'],
    ['Jazz tools', 'Devices from the jazz language.'],
    ['Developing ideas', 'Growing and shaping phrases.'],
    ['Playing with heart and mind', 'Bringing theory and expression together.'],
  ],
};

useDict({
  pt: {
    meta: { title: 'Teoria Musical em 3D' },
    brand: 'Teoria em 3D',
    kicker: 'Teoria musical interativa',
    title: 'Veja a música <em>por dentro</em>',
    lead: 'Conceitos de teoria musical explicados com cenas 3D que você pode girar, tocar e ouvir. Comece pelo básico e avance no seu ritmo.',
    cta: 'Começar pelo Módulo 1 →',
    modulesTitle: 'Módulos',
    module: 'Módulo',
    ready: 'Disponível',
    soon: 'Em breve',
    side: 'Side-quest',
    sideTitle: 'De Pitágoras ao piano',
    sideDesc: 'História da música e a origem do sistema ocidental: monocórdio, quintas, Guido, temperamento.',
    optional: 'Opcional',
    footer: 'Roteiro de estudo inspirado na estrutura da apostila <em>Descomplicando a Música</em>. Textos e cenas originais.',
  },
  en: {
    meta: { title: 'Music Theory in 3D' },
    brand: 'Theory in 3D',
    kicker: 'Interactive music theory',
    title: 'See music <em>from the inside</em>',
    lead: 'Music theory concepts explained with 3D scenes you can rotate, play and hear. Start with the basics and move at your own pace.',
    cta: 'Start with Module 1 →',
    modulesTitle: 'Modules',
    module: 'Module',
    ready: 'Available',
    soon: 'Coming soon',
    side: 'Side quest',
    sideTitle: 'From Pythagoras to the piano',
    sideDesc: 'Music history and the origin of the Western system: monochord, fifths, Guido, temperament.',
    optional: 'Optional',
    footer: 'Study path inspired by the structure of the Brazilian course book <em>Descomplicando a Música</em>. Original texts and scenes.',
  },
});
applyDom();
bindLangSwitch();

// cartões dos módulos
const wrap = document.getElementById('modules');
MODULES[lang].forEach(([title, desc], i) => {
  const ready = i === 0;
  const a = document.createElement('a');
  a.className = `module-card ${ready ? 'ready' : 'soon'}`;
  if (ready) a.href = `./modulo-${i + 1}.html`;
  a.innerHTML = `<p class="num">${t('module')} ${i + 1}</p><h3>${title}</h3><p>${desc}</p><span class="badge">${ready ? t('ready') : t('soon')}</span>`;
  wrap.appendChild(a);
  if (i === 0) {
    const side = document.createElement('a');
    side.className = 'module-card side';
    side.href = './historia.html';
    side.innerHTML = `<p class="num">★ ${t('side')}</p><h3>${t('sideTitle')}</h3><p>${t('sideDesc')}</p><span class="badge">${t('optional')}</span>`;
    wrap.appendChild(side);
  }
});

// ---------- hélice das alturas: 3 oitavas, a mesma nota alinhada na vertical ----------
const stage = new Stage(document.getElementById('helix'), {
  position: [0, 1.2, 14],
  target: [0, 0, 0],
  controls: false,
});
const helix = new THREE.Group();
helix.position.x = 5.6;
stage.onResize = (w) => (helix.position.x = w < 900 ? 0 : 5.6);
stage.scene.add(helix);

const R = 2.6;
const RISE = 0.42; // subida por semitom
const nodes = [];
const pts = [];
for (let i = 0; i <= 36; i++) {
  const a = (i / 12) * Math.PI * 2;
  const y = (i - 18) * RISE * 0.36;
  const p = new THREE.Vector3(Math.sin(a) * R, y, Math.cos(a) * R);
  pts.push(p);
  if (i === 36) break;
  const nat = isNatural(i % 12);
  const color = new THREE.Color().setHSL((i % 12) / 12, 0.65, nat ? 0.62 : 0.42);
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(nat ? 0.24 : 0.17, 24, 16),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.25, roughness: 0.35 }),
  );
  m.position.copy(p);
  m.userData = { midi: 48 + i, glow: 0 };
  helix.add(m);
  nodes.push(m);
  if (i >= 12 && i < 24 && nat) {
    const s = makeSprite(name(i % 12), 0.34, { color: '#ece6d9', weight: 600 });
    s.position.copy(p).multiplyScalar(1.28).setY(p.y);
    helix.add(s);
  }
}
const curve = new THREE.CatmullRomCurve3(pts);
helix.add(
  new THREE.Mesh(
    new THREE.TubeGeometry(curve, 400, 0.025, 8),
    new THREE.MeshStandardMaterial({ color: 0x5a6378, roughness: 0.5 }),
  ),
);

stage.onClick(nodes, (hit) => {
  const u = hit.object.userData;
  u.glow = 1;
  playTone(midiToFreq(u.midi), { timbre: 'piano', duration: 0.8, gain: 0.25 });
});
stage.hoverCursor(nodes);

// toca suavemente uma nota a cada instante só no visual
let auto = 0;
stage.onUpdate((dt, tt) => {
  helix.rotation.y = tt * 0.18;
  auto += dt;
  if (auto > 0.35) {
    auto = 0;
    nodes[Math.floor(tt / 0.35) % nodes.length].userData.glow = 1;
  }
  for (const n of nodes) {
    n.userData.glow = Math.max(0, n.userData.glow - dt * 1.2);
    n.material.emissiveIntensity = 0.25 + n.userData.glow * 1.6;
    n.scale.setScalar(1 + n.userData.glow * 0.5);
  }
});
