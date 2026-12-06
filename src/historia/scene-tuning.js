import * as THREE from 'three';
import { Stage, damp } from '../lib/stage.js';
import { playTone, claimAudio } from '../lib/audio.js';
import { makeSprite } from '../lib/label.js';
import { t, lang, LANGS } from '../lib/i18n.js';

// posições em cents (acima de Dó) de cada nota em cada sistema
const SYSTEMS = {
  pyth: [0, 113.685, 203.91, 294.135, 407.82, 498.045, 611.73, 701.955, 815.64, 905.865, 996.09, 1109.775],
  just: [0, 111.731, 203.91, 315.641, 386.314, 498.045, 590.224, 701.955, 813.686, 884.359, 996.09, 1088.269],
  mean: [0, 76.049, 193.157, 310.265, 386.314, 503.422, 579.471, 696.578, 772.627, 889.735, 1006.843, 1082.892],
  equal: Array.from({ length: 12 }, (_, i) => i * 100),
};
const CHORDS = { cmaj: [0, 4, 7], emaj: [4, 8, 11], wolf: [8, 3] };
const PURE_THIRD = 386.314;
const PURE_FIFTH = 701.955;
const NAMES = {
  pt: ['Dó', 'Dó#', 'Ré', 'Mib', 'Mi', 'Fá', 'Fá#', 'Sol', 'Sol#', 'Lá', 'Sib', 'Si'],
  en: ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'],
};
const R = 3;
const C4 = 261.63;

const angleOf = (c) => Math.PI / 2 - (c / 1200) * Math.PI * 2;
const polar = (c, r) => new THREE.Vector3(Math.cos(angleOf(c)) * r, Math.sin(angleOf(c)) * r, 0);
const fmt = (n) => new Intl.NumberFormat(LANGS[lang], { maximumFractionDigits: 1, minimumFractionDigits: 1, signDisplay: 'exceptZero' }).format(n);
const fmtAbs = (n) => new Intl.NumberFormat(LANGS[lang], { maximumFractionDigits: 1, minimumFractionDigits: 1 }).format(n);
const interval = (c, a, b) => (((c[b] - c[a]) % 1200) + 1200) % 1200;

export default function init(card) {
  const stage = new Stage(card.querySelector('[data-stage]'), {
    position: [0, -0.6, 11],
    target: [0, 0.45, 0],
    minPolar: 0.7,
    maxPolar: 2.4,
  });
  const { scene } = stage;
  const readout = card.querySelector('[data-readout]');
  const names = NAMES[lang] ?? NAMES.pt;

  const disk = new THREE.Group();
  disk.rotation.x = -0.2;
  scene.add(disk);
  disk.add(new THREE.Mesh(new THREE.TorusGeometry(R, 0.02, 8, 200), new THREE.MeshStandardMaterial({ color: 0x3a4357 })));

  // traços do temperamento igual
  for (let i = 0; i < 12; i++) {
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.6, 0.025), new THREE.MeshBasicMaterial({ color: 0x5a6378 }));
    tick.position.copy(polar(i * 100, R));
    tick.rotation.z = angleOf(i * 100) - Math.PI / 2;
    disk.add(tick);
  }

  // marcadores das notas
  const markers = [];
  for (let pc = 0; pc < 12; pc++) {
    const natural = [0, 2, 4, 5, 7, 9, 11].includes(pc);
    const mat = new THREE.MeshStandardMaterial({
      color: natural ? 0xf3eee3 : 0x2a2a33,
      emissive: new THREE.Color(0),
      roughness: 0.3,
      metalness: natural ? 0 : 0.3,
    });
    const m = new THREE.Mesh(new THREE.SphereGeometry(natural ? 0.24 : 0.2, 24, 16), mat);
    disk.add(m);
    const lab = makeSprite(names[pc], 0.32, { color: '#ece6d9', weight: 600 });
    disk.add(lab);
    const dev = makeSprite(' ', 0.22, { color: '#9aa1b2', weight: 500 });
    disk.add(dev);
    markers.push({ m, mat, lab, dev, cents: pc * 100, glow: 0 });
  }

  // linhas do acorde (cilindros finos reaproveitados)
  const segs = [0, 1, 2].map(() => {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 8), new THREE.MeshBasicMaterial({ color: 0x5ad1c4, toneMapped: false }));
    s.visible = false;
    disk.add(s);
    return s;
  });
  const up = new THREE.Vector3(0, 1, 0);
  function placeSeg(s, a, b) {
    const d = b.clone().sub(a);
    s.position.copy(a).addScaledVector(d, 0.5);
    s.scale.set(1, d.length(), 1);
    s.quaternion.setFromUnitVectors(up, d.normalize());
  }

  const wolfLabel = makeSprite(`🐺 ${t('afinacao.wolfLabel')}`, 0.3, { color: '#1a0805', bg: '#ff7a6b', weight: 700, padding: 0.4 });
  wolfLabel.material.opacity = 0;
  disk.add(wolfLabel);

  // ---------- estado / UI ----------
  let system = 'pyth';
  let chord = 'cmaj';
  let magnify = 1;
  let chordColor = new THREE.Color(0x5ad1c4);

  const sysWrap = card.querySelector('[data-systems]');
  const sysBtns = {};
  for (const key of Object.keys(SYSTEMS)) {
    const b = document.createElement('button');
    b.textContent = t('afinacao.systems')[key];
    b.addEventListener('click', () => {
      system = key;
      refresh();
      play();
    });
    sysWrap.appendChild(b);
    sysBtns[key] = b;
  }
  const chordWrap = card.querySelector('[data-chords]');
  const chordBtns = {};
  for (const key of Object.keys(CHORDS)) {
    const b = document.createElement('button');
    b.textContent = t('afinacao.chords')[key];
    b.addEventListener('click', () => {
      chord = key;
      refresh();
      play();
    });
    chordWrap.appendChild(b);
    chordBtns[key] = b;
  }
  card.querySelector('[data-magnify]').addEventListener('change', (e) => {
    magnify = e.target.checked ? 4 : 1;
  });

  function wolfDev() {
    const c = SYSTEMS[system];
    return interval(c, 8, 3) - PURE_FIFTH;
  }

  function refresh() {
    for (const k in sysBtns) sysBtns[k].setAttribute('aria-pressed', String(k === system));
    for (const k in chordBtns) chordBtns[k].setAttribute('aria-pressed', String(k === chord));
    const c = SYSTEMS[system];
    markers.forEach((mk, pc) => {
      const d = c[pc] - pc * 100;
      mk.dev.userData.setText(Math.abs(d) < 0.05 ? '0¢' : `${fmt(d)}¢`);
    });
    const notes = CHORDS[chord];
    let worst = 0;
    let txt = `${t('afinacao.systems')[system]} · ${t('afinacao.chords')[chord]}: `;
    if (chord === 'wolf') {
      const f = interval(c, 8, 3);
      worst = Math.abs(f - PURE_FIFTH);
      txt += `${t('afinacao.fifth')} ${fmtAbs(f)}¢ (${fmt(f - PURE_FIFTH)}¢ ${t('afinacao.pure')})`;
    } else {
      const th = interval(c, notes[0], notes[1]);
      const fi = interval(c, notes[0], notes[2]);
      worst = Math.max(Math.abs(th - PURE_THIRD), Math.abs(fi - PURE_FIFTH));
      txt += `${t('afinacao.third')} ${fmtAbs(th)}¢ (${fmt(th - PURE_THIRD)}¢ ${t('afinacao.pure')}) · ${t('afinacao.fifth')} ${fmtAbs(fi)}¢ (${fmt(fi - PURE_FIFTH)}¢)`;
    }
    readout.textContent = txt;
    chordColor = new THREE.Color(worst < 4 ? 0x5ad1c4 : worst < 16 ? 0xf2b84b : 0xff7a6b);
    segs.forEach((s) => s.material.color.copy(chordColor));
  }

  function play() {
    claimAudio('tuning', () => {});
    const c = SYSTEMS[system];
    const notes = CHORDS[chord];
    let prev = -1;
    notes.forEach((pc) => {
      let cents = c[pc];
      while (cents <= prev) cents += 1200; // empilha para cima
      prev = cents;
      playTone(C4 * Math.pow(2, cents / 1200), { timbre: 'trompete', duration: 2.2, gain: 0.15 });
      markers[pc].glow = 1;
    });
  }

  // ---------- animação ----------
  const amber = new THREE.Color(0xf2b84b);
  stage.onUpdate((dt, tt) => {
    const c = SYSTEMS[system];
    markers.forEach((mk, pc) => {
      const target = pc * 100 + (c[pc] - pc * 100) * magnify;
      mk.cents = damp(mk.cents, target, 6, dt);
      mk.m.position.copy(polar(mk.cents, R));
      mk.lab.position.copy(polar(mk.cents, R + 0.72));
      mk.dev.position.copy(polar(mk.cents, R - 0.62));
      mk.glow = damp(mk.glow, 0, 1.5, dt);
      mk.mat.emissive.copy(amber).multiplyScalar(mk.glow * 0.7);
      const inChord = CHORDS[chord].includes(pc);
      mk.dev.material.opacity = inChord ? 1 : 0.45;
      mk.m.scale.setScalar(inChord ? 1.25 : 1);
    });

    const notes = CHORDS[chord];
    const P = notes.map((pc) => markers[pc].m.position);
    if (notes.length === 3) {
      placeSeg(segs[0], P[0], P[1]);
      placeSeg(segs[1], P[1], P[2]);
      placeSeg(segs[2], P[2], P[0]);
      segs.forEach((s) => (s.visible = true));
    } else {
      placeSeg(segs[0], P[0], P[1]);
      segs[0].visible = true;
      segs[1].visible = segs[2].visible = false;
    }

    // quinta do lobo: Sol# → Mib, quando estiver muito desafinada
    const showWolf = Math.abs(wolfDev()) > 15;
    wolfLabel.material.opacity = damp(wolfLabel.material.opacity, showWolf ? 1 : 0, 5, dt);
    const mid = markers[8].m.position.clone().add(markers[3].m.position).multiplyScalar(0.5);
    wolfLabel.position.copy(mid).multiplyScalar(0.55);
    wolfLabel.position.z = 0.3 + Math.sin(tt * 3) * 0.03;
  });

  refresh();
  return { stage };
}
