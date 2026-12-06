import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Stage, damp } from '../lib/stage.js';
import { playTone, claimAudio, audio, midiToFreq } from '../lib/audio.js';
import { buildPiano } from '../lib/piano.js';
import { makeSprite } from '../lib/label.js';
import { name, pcOf } from '../lib/notes.js';
import { t } from '../lib/i18n.js';
import { MAJOR, MAJOR_ROOTS, buildScale, spell, pcOfNote } from '../lib/theory.js';

/**
 * Um desenho, doze escalas: no violão o "shape" da escala maior só desliza
 * pelo braço; no piano, cada tônica muda a mistura de teclas brancas e pretas.
 */
const SCALE_L = 17;
const FRETS = 15;
const TUNING = [64, 59, 55, 50, 45, 40]; // aguda → grave
const STRING_SP = 0.3;
const fretX = (n) => SCALE_L * (1 - Math.pow(2, -n / 12));
const fretCenter = (n) => (n === 0 ? -0.35 : (fretX(n - 1) + fretX(n)) / 2);
const MAJ_SEMIS = [0, 2, 4, 5, 7, 9, 11];
const AMBER = new THREE.Color('#f2b84b');
const TEAL = new THREE.Color('#5ad1c4');

/** Casa da tônica na 6ª corda (Mi grave) para uma classe de altura. */
const rootFret = (pc) => {
  const r = pcOf(pc - 4);
  return r === 0 ? 12 : r;
};

/** Desenho relativo: notas da escala maior numa janela de 5 casas (r−1 … r+3). */
function shapeFor(r, rootPc) {
  const out = [];
  TUNING.forEach((open, s) => {
    for (let f = r - 1; f <= r + 3; f++) {
      const iv = pcOf(open + f - rootPc);
      const deg = MAJ_SEMIS.indexOf(iv);
      if (deg >= 0) out.push({ s, rel: f - r, deg });
    }
  });
  return out;
}

export default function init(card) {
  const stage = new Stage(card.querySelector('[data-stage]'), {
    position: [-0.6, 11.4, 6.6],
    target: [-0.6, -0.3, 0.75],
    maxPolar: 1.2,
  });
  const { scene } = stage;
  const readout = card.querySelector('[data-readout]');

  // ---------- braço ----------
  const neck = new THREE.Group();
  const neckLen = fretX(FRETS) + 0.6;
  neck.position.set(-neckLen / 2 + 0.3, 0, -1.3);
  scene.add(neck);
  const boardW = STRING_SP * 5 + 0.5;
  const board = new THREE.Mesh(
    new RoundedBoxGeometry(neckLen + 0.4, 0.2, boardW, 2, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.75 }),
  );
  board.position.set(neckLen / 2 - 0.4, 0, 0);
  neck.add(board);
  const headstock = new THREE.Mesh(
    new RoundedBoxGeometry(1.2, 0.18, boardW + 0.2, 2, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x2a1a10, roughness: 0.6 }),
  );
  headstock.position.set(-1.15, -0.02, 0);
  neck.add(headstock);
  const nut = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, boardW), new THREE.MeshStandardMaterial({ color: 0xece3cf }));
  nut.position.set(0, 0.14, 0);
  neck.add(nut);
  const fretMat = new THREE.MeshStandardMaterial({ color: 0xc9ccd3, metalness: 0.9, roughness: 0.25 });
  for (let n = 1; n <= FRETS; n++) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.05, boardW - 0.04), fretMat);
    f.position.set(fretX(n), 0.12, 0);
    neck.add(f);
  }
  const inlayMat = new THREE.MeshStandardMaterial({ color: 0xe9e2d0, roughness: 0.4 });
  const inlay = (n, z) => {
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.01, 20), inlayMat);
    d.position.set(fretCenter(n), 0.105, z);
    neck.add(d);
  };
  [3, 5, 7, 9, 15].forEach((n) => inlay(n, 0));
  inlay(12, -STRING_SP * 1.5);
  inlay(12, STRING_SP * 1.5);
  const zOf = (s) => (s - 2.5) * STRING_SP;
  const strMat = new THREE.MeshStandardMaterial({ color: 0xd9cfb8, metalness: 0.85, roughness: 0.3 });
  TUNING.forEach((open, s) => {
    const r = 0.011 + s * 0.0035;
    const str = new THREE.Mesh(new THREE.CylinderGeometry(r, r, neckLen + 0.5, 8), strMat);
    str.rotation.z = Math.PI / 2;
    str.position.set(neckLen / 2 - 0.45, 0.16, zOf(s));
    neck.add(str);
    const lab = makeSprite(name(open), 0.3, { color: '#cfc8b8', weight: 600 });
    lab.position.set(-1.95, 0.2, zOf(s));
    neck.add(lab);
  });
  for (let n = 1; n <= FRETS; n++) {
    const lab = makeSprite(String(n), 0.3, { color: '#7d8597', weight: 500 });
    lab.position.set(fretCenter(n), 0.1, boardW / 2 + 0.25);
    neck.add(lab);
  }

  // moldura que mostra a "caixa" do desenho
  const boxMat = new THREE.MeshBasicMaterial({ color: 0xf2b84b, transparent: true, opacity: 0.1, depthWrite: false });
  const box = new THREE.Mesh(new THREE.PlaneGeometry(1, boardW + 0.1), boxMat);
  box.rotation.x = -Math.PI / 2;
  box.position.y = 0.115;
  neck.add(box);
  const boxEdge = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.PlaneGeometry(1, boardW + 0.1)),
    new THREE.LineBasicMaterial({ color: 0xf2b84b, transparent: true, opacity: 0.6 }),
  );
  boxEdge.rotation.x = -Math.PI / 2;
  boxEdge.position.y = 0.12;
  neck.add(boxEdge);

  // ---------- pontos do desenho (sempre os mesmos, só deslizam) ----------
  const SHAPE = shapeFor(5, 9); // forma relativa (independe da tônica)
  const dotGeo = new THREE.CylinderGeometry(0.135, 0.135, 0.04, 24);
  const dots = SHAPE.map(({ s, rel, deg }) => {
    const color = deg === 0 ? AMBER : TEAL;
    const mesh = new THREE.Mesh(dotGeo, new THREE.MeshBasicMaterial({ color: color.clone(), toneMapped: false }));
    const lab = makeSprite(' ', 0.25, { color: '#14110c', weight: 700, depthTest: false });
    lab.renderOrder = 2;
    neck.add(mesh, lab);
    return { s, rel, deg, mesh, lab, x: fretCenter(5 + rel), glow: 0, color };
  });

  // ---------- piano ----------
  const piano = buildPiano({ startMidi: 48, endMidi: 72, whiteW: 0.46, whiteL: 2.1, labels: 'solfege' });
  piano.group.position.set(0, 0, 2.2);
  scene.add(piano.group);

  // ---------- estado ----------
  let rootIdx = 7; // Sol
  let r = 3;
  let labelMode = 'deg';
  let scale = [];
  let rootPc = 7;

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
      play();
    });
    rootsWrap.appendChild(b);
  });
  const labelBtns = [...card.querySelectorAll('[data-labels]')];
  labelBtns.forEach((b) =>
    b.addEventListener('click', () => {
      labelMode = b.dataset.labels;
      labelBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      relabel();
    }),
  );

  function relabel() {
    for (const d of dots) d.lab.userData.setText(labelMode === 'deg' ? String(d.deg + 1) : spell(scale[d.deg]));
  }

  function refresh() {
    const root = MAJOR_ROOTS[rootIdx];
    rootPc = pcOfNote(root);
    r = rootFret(rootPc);
    scale = buildScale(root, MAJOR);
    relabel();
    piano.clearGlow();
    const blacks = [];
    for (let k = 0; k <= 12; k++) {
      const m = 48 + rootPc + k;
      if (m > 72) break;
      const iv = pcOf(m - rootPc);
      if (!MAJ_SEMIS.includes(iv)) continue;
      piano.setGlow(m, iv === 0 ? AMBER : TEAL, 0.6);
    }
    scale.forEach((n) => {
      if (n.acc !== 0) blacks.push(spell(n));
    });
    // Mi#/Si# e Fáb/Dób caem em teclas brancas: conta pela tecla de verdade
    const blackKeys = scale.filter((n) => [1, 3, 6, 8, 10].includes(pcOfNote(n))).length;
    readout.textContent = t('desenhos.readout', {
      name: spell(root),
      fret: r,
      n: blackKeys,
      list: blacks.length ? blacks.join(', ') : '—',
    });
  }

  // ---------- áudio ----------
  let timers = [];
  const clearTimers = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };
  const midiOfDot = (d) => TUNING[d.s] + r + d.rel;
  function play() {
    clearTimers();
    claimAudio('shapes', clearTimers);
    const seen = new Set();
    const order = [...dots]
      .sort((a, b) => midiOfDot(a) - midiOfDot(b) || b.s - a.s)
      .filter((d) => !seen.has(midiOfDot(d)) && seen.add(midiOfDot(d)));
    const t0 = audio().currentTime + 0.05;
    const dt = 0.2;
    order.forEach((d, k) => {
      const m = midiOfDot(d);
      playTone(midiToFreq(m), { timbre: 'violao', when: t0 + k * dt, duration: 0.5, gain: 0.26 });
      timers.push(
        setTimeout(() => {
          d.glow = 1;
          piano.press(m) ;
        }, k * dt * 1000 + 50),
      );
    });
  }
  card.querySelector('[data-act="play"]').addEventListener('click', play);
  stage.onClick(
    dots.map((d) => d.mesh),
    (hit) => {
      const d = dots.find((x) => x.mesh === hit.object);
      claimAudio('shapes', clearTimers);
      const m = midiOfDot(d);
      playTone(midiToFreq(m), { timbre: 'violao', duration: 0.9, gain: 0.28 });
      d.glow = 1;
      piano.press(m);
    },
  );
  stage.hoverCursor(dots.map((d) => d.mesh));

  // ---------- animação ----------
  let boxX = fretX(r - 2);
  stage.onUpdate((dt) => {
    piano.update(dt);
    for (const d of dots) {
      d.x = damp(d.x, fretCenter(r + d.rel), 7, dt);
      d.glow = damp(d.glow, 0, 4, dt);
      const y = 0.2 + d.glow * 0.12;
      d.mesh.position.set(d.x, y, zOf(d.s));
      d.mesh.scale.setScalar(1 + d.glow * 0.5);
      d.mesh.material.color.copy(d.color).lerp(new THREE.Color(1, 1, 1), d.glow * 0.5);
      d.lab.position.set(d.x, y + 0.08, zOf(d.s));
    }
    // a caixa vai da casa r−1 à r+3
    const x0 = fretX(r - 2);
    const x1 = fretX(r + 3);
    boxX = damp(boxX, x0, 7, dt);
    const w = x1 - x0;
    box.scale.x = w;
    boxEdge.scale.x = w;
    box.position.x = boxEdge.position.x = boxX + w / 2;
  });

  refresh();
  readout.textContent = t('common.soundHint');
  return { stage };
}
