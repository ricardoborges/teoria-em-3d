import * as THREE from 'three';
import { Stage, damp } from '../lib/stage.js';
import { playTone, claimAudio, audio, midiToFreq } from '../lib/audio.js';
import { makeSprite } from '../lib/label.js';
import { t } from '../lib/i18n.js';
import { MAJOR, MAJOR_ROOTS, buildScale, spell, pcOfNote } from '../lib/theory.js';

/**
 * Hélice dos graus: duas oitavas da escala maior, uma volta por oitava.
 * Como cada volta tem 7 graus, o 8 fica sobre o 1, o 9 sobre o 2, o 11 sobre o 4…
 */
const R = 2.5;
const RISE = 0.2; // por semitom
const NDEG = 15;
const SEMIS = [0, 2, 4, 5, 7, 9, 11];
const semisOf = (d) => SEMIS[(d - 1) % 7] + 12 * Math.floor((d - 1) / 7); // d = 1..15
const C1 = new THREE.Color('#5ad1c4');
const C2 = new THREE.Color('#f2b84b');
const CX = new THREE.Color('#ff7a6b');

export default function init(card) {
  const stage = new Stage(card.querySelector('[data-stage]'), {
    position: [0, 8.6, 9.6],
    target: [0, 2.25, 0],
    minPolar: 0.6,
    maxPolar: 1.9,
    autoRotate: true,
  });
  const { scene } = stage;
  const readout = card.querySelector('[data-readout]');

  const posOf = (d) => {
    const a = ((d - 1) / 7) * Math.PI * 2;
    return new THREE.Vector3(Math.sin(a) * R, semisOf(d) * RISE, Math.cos(a) * R);
  };

  // trilho
  const pts = [];
  for (let k = 0; k <= 140; k++) {
    const d = 1 + (k / 140) * (NDEG - 1);
    const a = ((d - 1) / 7) * Math.PI * 2;
    // altura interpolada pelos semitons reais
    const lo = Math.floor(d), hi = Math.min(NDEG, lo + 1), f = d - lo;
    const y = (semisOf(lo) * (1 - f) + semisOf(hi) * f) * RISE;
    pts.push(new THREE.Vector3(Math.sin(a) * R, y, Math.cos(a) * R));
  }
  scene.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 0.022, 8),
      new THREE.MeshStandardMaterial({ color: 0x4a5368, roughness: 0.5 }),
    ),
  );
  // eixo central
  const axis = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 24 * RISE + 0.6, 8),
    new THREE.MeshBasicMaterial({ color: 0x323a4d }),
  );
  axis.position.y = 12 * RISE;
  scene.add(axis);

  // nós
  const nodes = [];
  for (let d = 1; d <= NDEG; d++) {
    const p = posOf(d);
    const oct2 = d > 7;
    const color = (oct2 ? C2 : C1).clone();
    const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.3, roughness: 0.35 });
    const m = new THREE.Mesh(new THREE.SphereGeometry(d === 1 || d === 8 || d === 15 ? 0.24 : 0.19, 24, 16), mat);
    m.position.copy(p);
    m.userData.d = d;
    scene.add(m);
    const out = p.clone().setY(0).normalize().multiplyScalar(0.18);
    const degLbl = makeSprite(String(d), 0.34, { color: oct2 ? '#f2b84b' : '#9fe3da', weight: 700, depthTest: false });
    degLbl.renderOrder = 5;
    degLbl.position.copy(p).add(out).add(new THREE.Vector3(0, 0.55, 0));
    const noteLbl = makeSprite(' ', 0.26, { color: '#cfc8b8', weight: 500 });
    noteLbl.position.copy(p).add(out).add(new THREE.Vector3(0, -0.4, 0));
    scene.add(degLbl, noteLbl);
    nodes.push({ d, mesh: m, mat, color, degLbl, noteLbl, glow: 0, base: color.clone() });
  }

  // ligações verticais entre graus "iguais" (n e n+7)
  const links = [];
  for (let d = 1; d <= 8; d++) {
    const a = posOf(d), b = posOf(d + 7);
    const len = b.y - a.y;
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.08, depthWrite: false });
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, len, 6), mat);
    l.position.set(a.x, a.y + len / 2, a.z);
    scene.add(l);
    links.push({ d, mesh: l, mat, vis: 0 });
  }

  // ---------- estado ----------
  let rootIdx = 2; // Ré
  let scale = [];
  let rootMidi = 50;
  let compound = false;
  const rootsWrap = card.querySelector('[data-roots]');
  MAJOR_ROOTS.forEach((n, i) => {
    const b = document.createElement('button');
    b.textContent = spell(n);
    if (n.acc) b.classList.add('acc');
    b.setAttribute('aria-pressed', String(i === rootIdx));
    b.addEventListener('click', () => {
      rootIdx = i;
      [...rootsWrap.children].forEach((x, j) => x.setAttribute('aria-pressed', String(j === i)));
      refresh();
      climb();
    });
    rootsWrap.appendChild(b);
  });
  const compBox = card.querySelector('[data-compound]');
  compBox.addEventListener('change', () => {
    compound = compBox.checked;
    readout.textContent = compound ? t('graus.compoundOn') : t('graus.hint');
  });

  function refresh() {
    const root = MAJOR_ROOTS[rootIdx];
    scale = buildScale(root, MAJOR);
    rootMidi = 48 + pcOfNote(root);
    if (rootMidi > 53) rootMidi -= 12; // mantém a hélice numa região confortável
    for (const n of nodes) n.noteLbl.userData.setText(spell(scale[(n.d - 1) % 7]));
    readout.textContent = t('graus.rootReadout', { root: spell(root), list: scale.map((s, i) => `${i + 1}=${spell(s)}`).join(' · ') });
  }

  // ---------- áudio ----------
  let timers = [];
  const clearTimers = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };
  const midiOf = (d) => rootMidi + semisOf(d);

  function describe(d) {
    const root = spell(scale[0]);
    const note = spell(scale[(d - 1) % 7]);
    if (d === 1) return t('graus.one', { root });
    if (d === 8) return t('graus.eight', { root });
    if (d === 15) return t('graus.fifteen', { root });
    if (d > 8) return t('graus.compound', { d, root, note, s: d - 7 });
    return t('graus.simple', { d, root, note });
  }

  function pick(d) {
    clearTimers();
    claimAudio('degrees', clearTimers);
    const t0 = audio().currentTime + 0.03;
    playTone(midiToFreq(midiOf(1)), { timbre: 'piano', when: t0, duration: 1.4, gain: 0.2 });
    playTone(midiToFreq(midiOf(d)), { timbre: 'piano', when: t0 + 0.4, duration: 1.2, gain: 0.24 });
    nodes[0].glow = 1;
    timers.push(setTimeout(() => (nodes[d - 1].glow = 1), 400));
    if (d > 8) {
      // compara com o grau simples correspondente
      playTone(midiToFreq(midiOf(d - 7)), { timbre: 'piano', when: t0 + 1.3, duration: 1, gain: 0.22 });
      timers.push(setTimeout(() => (nodes[d - 8].glow = 1), 1300));
      links[d - 8].vis = 1;
    }
    readout.textContent = describe(d);
  }

  function climb() {
    clearTimers();
    claimAudio('degrees', clearTimers);
    const t0 = audio().currentTime + 0.05;
    const dt = 0.26;
    for (let d = 1; d <= NDEG; d++) {
      playTone(midiToFreq(midiOf(d)), { timbre: 'piano', when: t0 + (d - 1) * dt, duration: d === NDEG ? 1.2 : 0.35, gain: 0.23 });
      timers.push(setTimeout(() => (nodes[d - 1].glow = 1), (d - 1) * dt * 1000 + 50));
    }
  }

  card.querySelector('[data-act="climb"]').addEventListener('click', climb);
  const meshes = nodes.map((n) => n.mesh);
  stage.onClick(meshes, (hit) => pick(hit.object.userData.d));
  stage.hoverCursor(meshes);

  // ---------- animação ----------
  stage.onUpdate((dt) => {
    for (const n of nodes) {
      n.glow = damp(n.glow, 0, 2.2, dt);
      const isComp = compound && [2, 4, 6, 9, 11, 13].includes(n.d);
      const target = isComp ? CX : n.base;
      n.color.lerp(target, 1 - Math.exp(-8 * dt));
      n.mat.color.copy(n.color);
      n.mat.emissive.copy(n.color);
      n.mat.emissiveIntensity = 0.3 + n.glow * 1.6;
      n.mesh.scale.setScalar(1 + n.glow * 0.6);
    }
    for (const l of links) {
      const want = compound && [2, 4, 6].includes(l.d) ? 0.85 : 0.08;
      l.vis = damp(l.vis, 0, 1.5, dt);
      l.mat.opacity = Math.max(want, l.vis);
      l.mat.color.set(compound && [2, 4, 6].includes(l.d) ? 0xff7a6b : 0xffffff);
    }
  });

  refresh();
  readout.textContent = t('graus.hint');
  return { stage };
}
