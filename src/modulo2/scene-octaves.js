import * as THREE from 'three';
import { Stage, damp } from '../lib/stage.js';
import { playTone, claimAudio, audio, midiToFreq } from '../lib/audio.js';
import { buildPiano } from '../lib/piano.js';
import { makeSprite } from '../lib/label.js';
import { name, isNatural, pcOf } from '../lib/notes.js';
import { t, lang, LANGS } from '../lib/i18n.js';

/**
 * Piano completo (88 teclas): a mesma nota se repete a cada 12 teclas,
 * e cada repetição tem o dobro da frequência da anterior.
 */
const LO = 21; // Lá0
const HI = 108; // Dó8
const AMBER = new THREE.Color('#c8861f');
const TEAL = new THREE.Color('#2f8a7c');
const octName = (m) => `${name(m)}${Math.floor(m / 12) - 1}`;

export default function init(card) {
  const stage = new Stage(card.querySelector('[data-stage]'), {
    position: [0, 13.2, 6.9],
    target: [0, 0.2, -0.1],
    maxPolar: 1.3,
    fov: 38,
  });
  const { scene } = stage;
  const readout = card.querySelector('[data-readout]');
  const fmtHz = new Intl.NumberFormat(LANGS[lang], { maximumFractionDigits: 1 });

  const piano = buildPiano({ startMidi: LO, endMidi: HI, whiteW: 0.29, whiteL: 1.9, labels: null });
  scene.add(piano.group);
  const keyX = (m) => piano.keys.get(m).position.x;
  const KEY_TOP = 0.3;

  // rótulos dos Dós e números das oitavas
  for (let m = 24; m <= HI; m += 12) {
    const s = makeSprite(octName(m), 0.3, { color: '#6b5539', weight: 600 });
    s.position.set(keyX(m), 0.05, 1.4);
    scene.add(s);
  }

  // marcador da nota atual
  const marker = new THREE.Mesh(
    new THREE.ConeGeometry(0.14, 0.34, 16),
    new THREE.MeshStandardMaterial({ color: 0xc8861f, emissive: 0xc8861f, emissiveIntensity: 0.6 }),
  );
  marker.rotation.x = Math.PI;
  scene.add(marker);
  const markerLbl = makeSprite(' ', 0.36, { color: '#fbf4e2', bg: '#c8861f', weight: 700 });
  scene.add(markerLbl);

  // arcos ×2 entre oitavas vizinhas
  const arcGroup = new THREE.Group();
  scene.add(arcGroup);
  let arcs = [];
  const hzLabels = [];

  // ---------- estado ----------
  let pc = 9;
  let current = 69;
  const chipsWrap = card.querySelector('[data-chips]');
  const chips = [];
  for (let p = 0; p < 12; p++) {
    const b = document.createElement('button');
    b.textContent = name(p);
    if (!isNatural(p)) b.classList.add('acc');
    b.addEventListener('click', () => {
      pc = p;
      current = 48 + p + (p < 9 ? 12 : 0); // perto do meio do teclado
      select();
      sound(current);
    });
    chipsWrap.appendChild(b);
    chips.push(b);
  }

  function clearArcs() {
    for (const a of arcs) {
      arcGroup.remove(a.mesh, a.lbl);
      a.mesh.geometry.dispose();
    }
    arcs = [];
    for (const l of hzLabels) scene.remove(l);
    hzLabels.length = 0;
  }

  function select() {
    chips.forEach((b, i) => b.setAttribute('aria-pressed', String(i === pc)));
    clearArcs();
    piano.clearGlow();
    const all = [];
    for (let m = LO; m <= HI; m++) if (pcOf(m) === pc) all.push(m);
    for (const m of all) {
      piano.setGlow(m, m === current ? AMBER : TEAL, m === current ? 1 : 0.65);
      const hz = makeSprite(`${fmtHz.format(midiToFreq(m))} Hz`, 0.3, { color: m === current ? '#c8861f' : '#23695f', weight: 600 });
      hz.position.set(keyX(m), 0.6, -1.45);
      scene.add(hz);
      hzLabels.push(hz);
    }
    for (let i = 0; i < all.length - 1; i++) {
      const a = all[i], b = all[i + 1];
      const x1 = keyX(a), x2 = keyX(b);
      const z = isNatural(pc) ? 0.1 : -0.4;
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(x1, KEY_TOP, z),
        new THREE.Vector3((x1 + x2) / 2, KEY_TOP + 1.4, z),
        new THREE.Vector3(x2, KEY_TOP, z),
      );
      const isCur = a === current;
      const mat = new THREE.MeshBasicMaterial({ color: isCur ? AMBER : TEAL, transparent: true, opacity: isCur ? 0.95 : 0.4, toneMapped: false });
      const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, isCur ? 0.03 : 0.018, 6), mat);
      const lbl = makeSprite(isCur ? t('oitavas.arcCur') : '×2', isCur ? 0.3 : 0.28, {
        color: isCur ? '#fbf4e2' : '#23695f',
        bg: isCur ? '#c8861f' : null,
        weight: 700,
      });
      lbl.position.set((x1 + x2) / 2, KEY_TOP + 0.82, z);
      arcGroup.add(mesh, lbl);
      arcs.push({ mesh, lbl });
    }
    const up = current + 12 <= HI ? current + 12 : null;
    readout.textContent = up
      ? t('oitavas.readout', { a: octName(current), fa: fmtHz.format(midiToFreq(current)), b: octName(up), fb: fmtHz.format(midiToFreq(up)), n: all.length })
      : t('oitavas.readoutTop', { a: octName(current), fa: fmtHz.format(midiToFreq(current)), n: all.length });
    markerLbl.userData.setText(octName(current));
  }

  // ---------- áudio ----------
  let timers = [];
  const clearTimers = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };
  function sound(m, when) {
    playTone(midiToFreq(m), { timbre: 'piano', when, duration: 0.9, gain: m < 36 ? 0.34 : 0.26 });
    if (when == null) piano.press(m);
  }
  function move(delta) {
    const next = current + delta;
    if (next < LO || next > HI) return;
    clearTimers();
    claimAudio('octaves', clearTimers);
    const t0 = audio().currentTime + 0.02;
    sound(current, t0);
    current = next;
    sound(current, t0 + 0.45);
    timers.push(setTimeout(() => piano.press(current), 450));
    select();
  }
  card.querySelector('[data-act="down"]').addEventListener('click', () => move(-12));
  card.querySelector('[data-act="up"]').addEventListener('click', () => move(12));
  card.querySelector('[data-act="all"]').addEventListener('click', () => {
    clearTimers();
    claimAudio('octaves', clearTimers);
    const all = [];
    for (let m = LO; m <= HI; m++) if (pcOf(m) === pc) all.push(m);
    const t0 = audio().currentTime + 0.05;
    all.forEach((m, k) => {
      sound(m, t0 + k * 0.38);
      timers.push(
        setTimeout(() => {
          piano.press(m);
          current = m;
          select();
        }, k * 380 + 50),
      );
    });
  });
  stage.onClick(piano.meshes, (hit) => {
    const m = hit.object.userData.midi ?? hit.object.parent.userData.midi;
    if (m == null) return;
    claimAudio('octaves', clearTimers);
    pc = pcOf(m);
    current = m;
    select();
    sound(m);
  });
  stage.hoverCursor(piano.meshes);

  // ---------- animação ----------
  let mx = keyX(current);
  stage.onUpdate((dt, tt) => {
    piano.update(dt);
    mx = damp(mx, keyX(current), 10, dt);
    const black = !isNatural(pc);
    const y = KEY_TOP + 1.95 + Math.sin(tt * 3) * 0.06;
    marker.position.set(mx, y, black ? -0.4 : 0.1);
    markerLbl.position.set(mx, y + 0.42, black ? -0.4 : 0.1);
  });

  select();
  readout.textContent = t('oitavas.hint');
  return { stage };
}
