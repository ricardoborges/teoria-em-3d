import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Stage, damp } from '../lib/stage.js';
import { playTone, claimAudio, audio, midiToFreq } from '../lib/audio.js';
import { buildPiano } from '../lib/piano.js';
import { makeSprite } from '../lib/label.js';
import { t } from '../lib/i18n.js';
import { MAJOR, MINOR, MAJOR_ROOTS, MINOR_ROOTS, buildScale, spell, pcOfNote } from '../lib/theory.js';

/**
 * Escada da escala: 8 blocos, cada um em cima da sua tecla, com altura
 * proporcional à distância (em semitons) até a tônica. Entre os degraus, T ou S.
 */
const STEP_H = 0.17;
const BASE_H = 0.3;
const Z_STAIR = -2.1;
const AMBER = new THREE.Color('#f2b84b');
const CORAL = new THREE.Color('#ff7a6b');
const VIOLET = new THREE.Color('#a58bff');
const TEAL = new THREE.Color('#5ad1c4');

export default function init(card) {
  const stage = new Stage(card.querySelector('[data-stage]'), {
    position: [0, 5.2, 9.6],
    target: [0, 1.0, -0.6],
    maxPolar: 1.45,
  });
  const { scene } = stage;
  const readout = card.querySelector('[data-readout]');

  const piano = buildPiano({ startMidi: 48, endMidi: 72, whiteW: 0.5, whiteL: 2.4, labels: 'solfege' });
  piano.group.position.set(0, 0, 0.6);
  scene.add(piano.group);
  const keyX = (m) => piano.keys.get(m).position.x;

  // ---------- blocos ----------
  const blocks = [];
  for (let i = 0; i < 8; i++) {
    const mat = new THREE.MeshStandardMaterial({ color: 0x2b3346, roughness: 0.45, emissive: new THREE.Color(0) });
    const b = new THREE.Mesh(new RoundedBoxGeometry(0.44, 1, 0.7, 2, 0.05), mat);
    b.position.set(0, 0, Z_STAIR);
    scene.add(b);
    const nameLbl = makeSprite(' ', 0.34, { color: '#ece6d9', weight: 700 });
    const degLbl = makeSprite(String(i + 1), 0.26, { color: '#f2b84b', weight: 600, font: '"IBM Plex Mono", monospace' });
    scene.add(nameLbl, degLbl);
    // "fantasma" da outra escala (comparação)
    const ghost = new THREE.Mesh(
      new RoundedBoxGeometry(0.44, 1, 0.7, 2, 0.05),
      new THREE.MeshBasicMaterial({ color: VIOLET, transparent: true, opacity: 0, depthWrite: false }),
    );
    ghost.position.z = Z_STAIR;
    scene.add(ghost);
    blocks.push({ mesh: b, mat, nameLbl, degLbl, ghost, h: 1, x: 0, tx: 0, th: 1, hop: 0, gh: 1, gx: 0, gvis: 0, diff: false });
  }
  const steps = [];
  for (let i = 0; i < 7; i++) {
    const s = makeSprite('T', 0.3, { color: '#14110c', bg: '#f2b84b', weight: 700 });
    scene.add(s);
    steps.push({ s, x: 0, y: 0 });
  }

  // ---------- estado ----------
  let mode = 'major';
  let rootIdx = 0;
  let compare = false;
  let scale = [];
  let midis = [];

  const rootsWrap = card.querySelector('[data-roots]');
  const modeBtns = [...card.querySelectorAll('[data-mode]')];
  const compareBox = card.querySelector('[data-compare]');

  function buildRoots() {
    rootsWrap.innerHTML = '';
    const roots = mode === 'major' ? MAJOR_ROOTS : MINOR_ROOTS;
    roots.forEach((r, i) => {
      const b = document.createElement('button');
      b.textContent = spell(r);
      if (r.acc) b.classList.add('acc');
      b.setAttribute('aria-pressed', String(i === rootIdx));
      b.addEventListener('click', () => {
        rootIdx = i;
        [...rootsWrap.children].forEach((x, j) => x.setAttribute('aria-pressed', String(j === i)));
        refresh();
        play();
      });
      rootsWrap.appendChild(b);
    });
  }

  function semisOf(pattern) {
    const out = [0];
    for (const s of pattern) out.push(out[out.length - 1] + s);
    return out; // 8 valores, 0..12
  }

  function refresh() {
    const pattern = mode === 'major' ? MAJOR : MINOR;
    const other = mode === 'major' ? MINOR : MAJOR;
    const root = (mode === 'major' ? MAJOR_ROOTS : MINOR_ROOTS)[rootIdx];
    scale = buildScale(root, pattern);
    const rootMidi = 48 + pcOfNote(root);
    const sem = semisOf(pattern);
    const semO = semisOf(other);
    midis = sem.map((s) => rootMidi + s);
    blocks.forEach((b, i) => {
      b.tx = keyX(midis[i]);
      b.th = BASE_H + sem[i] * STEP_H;
      b.gx = keyX(rootMidi + semO[i]);
      b.gh = BASE_H + semO[i] * STEP_H;
      b.diff = sem[i] !== semO[i];
      const n = scale[i % 7];
      b.nameLbl.userData.setText(spell(n));
      b.mat.color.set(i === 0 || i === 7 ? 0x6b5420 : b.diff && compare ? 0x4a3d78 : 0x2b3346);
    });
    steps.forEach((st, i) => {
      const half = pattern[i] === 1;
      st.s.userData.setText(half ? t('escalas.S') : t('escalas.T'), { bg: half ? '#ff7a6b' : '#f2b84b' });
    });
    piano.clearGlow();
    midis.forEach((m, i) => piano.setGlow(m, i === 0 || i === 7 ? AMBER : TEAL, 0.55));
    const names = scale.map(spell).concat(spell(scale[0])).join(' · ');
    const seq = pattern.map((s) => (s === 1 ? t('escalas.S') : t('escalas.T'))).join(' ');
    let txt = t('escalas.readout', { name: `${spell(root)} ${t(mode === 'major' ? 'escalas.major' : 'escalas.minor')}`, notes: names, seq });
    if (compare) txt += t('escalas.compareNote');
    readout.textContent = txt;
  }

  modeBtns.forEach((b) =>
    b.addEventListener('click', () => {
      mode = b.dataset.mode;
      modeBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      buildRoots();
      refresh();
      play();
    }),
  );
  compareBox.addEventListener('change', () => {
    compare = compareBox.checked;
    refresh();
  });

  // ---------- áudio ----------
  let timers = [];
  const clearTimers = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };
  function play() {
    clearTimers();
    claimAudio('scales', clearTimers);
    const t0 = audio().currentTime + 0.05;
    const order = [0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1, 0];
    const dt = 0.3;
    order.forEach((i, k) => {
      const last = k === order.length - 1;
      playTone(midiToFreq(midis[i]), { timbre: 'piano', when: t0 + k * dt, duration: last ? 1.2 : 0.4, gain: 0.25 });
      timers.push(
        setTimeout(() => {
          blocks[i].hop = 1;
          piano.press(midis[i]);
        }, k * dt * 1000 + 50),
      );
    });
  }
  card.querySelector('[data-act="play"]').addEventListener('click', play);
  stage.onClick(
    blocks.map((b) => b.mesh),
    (hit) => {
      const i = blocks.findIndex((b) => b.mesh === hit.object);
      claimAudio('scales', clearTimers);
      playTone(midiToFreq(midis[i]), { timbre: 'piano', duration: 0.7, gain: 0.26 });
      blocks[i].hop = 1;
      piano.press(midis[i]);
    },
  );
  stage.onClick(piano.meshes, (hit) => {
    const m = hit.object.userData.midi ?? hit.object.parent.userData.midi;
    if (m == null) return;
    claimAudio('scales', clearTimers);
    playTone(midiToFreq(m), { timbre: 'piano', duration: 0.7, gain: 0.26 });
    piano.press(m);
  });
  stage.hoverCursor(() => [...blocks.map((b) => b.mesh), ...piano.meshes]);

  // ---------- animação ----------
  let first = true;
  stage.onUpdate((dt, tt) => {
    piano.update(dt);
    blocks.forEach((b, i) => {
      if (first) {
        b.x = b.tx;
        b.h = b.th;
      }
      b.x = damp(b.x, b.tx, 9, dt);
      b.h = damp(b.h, b.th, 9, dt);
      b.hop = damp(b.hop, 0, 7, dt);
      const lift = b.hop * 0.25;
      b.mesh.scale.y = b.h;
      b.mesh.position.set(b.x, b.h / 2 + lift, Z_STAIR);
      b.mat.emissive.copy(i === 0 || i === 7 ? AMBER : TEAL).multiplyScalar(0.12 + b.hop * 0.6);
      b.nameLbl.position.set(b.x, b.h + 0.36 + lift, Z_STAIR);
      b.degLbl.position.set(b.x, 0.2, Z_STAIR + 0.5);

      // fantasma: onde ficaria esse grau na outra escala
      const show = compare && b.diff;
      b.gvis = damp(b.gvis, show ? 1 : 0, 8, dt);
      b.ghost.visible = b.gvis > 0.01;
      b.ghost.scale.y = b.gh;
      b.ghost.position.set(b.gx, b.gh / 2, Z_STAIR - 0.85);
      b.ghost.material.opacity = b.gvis * (0.32 + Math.sin(tt * 3) * 0.08);
    });
    steps.forEach((st, i) => {
      const a = blocks[i], c = blocks[i + 1];
      st.s.position.set((a.x + c.x) / 2, Math.max(a.h, c.h) + 0.85, Z_STAIR);
    });
    first = false;
  });

  buildRoots();
  refresh();
  readout.textContent = t('common.soundHint');
  return { stage };
}
