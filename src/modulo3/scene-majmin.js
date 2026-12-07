import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Stage, damp } from '../lib/stage.js';
import { playTone, claimAudio, audio, midiToFreq } from '../lib/audio.js';
import { buildPiano } from '../lib/piano.js';
import { makeSprite } from '../lib/label.js';
import { SHARPS } from '../lib/notes.js';
import { t } from '../lib/i18n.js';
import { MAJOR_ROOTS, MINOR_ROOTS, noteAt, spell, pcOfNote } from '../lib/theory.js';

/**
 * 02 · Maior e menor: o meio tom que muda tudo.
 * Mostra os 3 pilares (1ª, 3ª, 5ª) sobre o piano, os dois arcos de intervalo
 * (3M e 3m) que invertem de ordem e a moldura externa 5J que nunca muda.
 */
const AMBER = new THREE.Color('#c8861f');
const VIOLET = new THREE.Color('#6a58b0');
const TEAL = new THREE.Color('#2f8a7c');
const Z_PIL = -1.45;

export default function init(card) {
  const stage = new Stage(card.querySelector('[data-stage]'), {
    position: [0, 4.8, 9.4],
    target: [0, 1.1, -0.35],
    maxPolar: 1.45,
  });
  const { scene } = stage;
  const readout = card.querySelector('[data-readout]');

  const piano = buildPiano({ startMidi: 48, endMidi: 72, whiteW: 0.5, whiteL: 2.35, labels: 'solfege' });
  piano.group.position.set(0, 0, 1.05);
  scene.add(piano.group);
  const keyX = (m) => piano.keys.get(m).position.x;

  // 3 pilares: 1ª, 3ª, 5ª
  const colors = [AMBER, VIOLET, TEAL];
  const pillars = [0, 1, 2].map((i) => {
    const mat = new THREE.MeshStandardMaterial({
      color: colors[i].clone(),
      roughness: 0.38,
      emissive: new THREE.Color(0),
    });
    const h = i === 1 ? 1.55 : 1.3;
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(0.46, h, 0.66, 3, 0.07), mat);
    scene.add(mesh);
    const noteLbl = makeSprite(' ', 0.36, { color: '#2e2014', weight: 700 });
    scene.add(noteLbl);
    return { mesh, mat, noteLbl, h, x: 0, tx: 0, hop: 0, baseColor: colors[i].clone() };
  });

  // dois arcos de intervalo (1->3 e 3->5) recriados/atualizados conforme x
  const archMatL = new THREE.MeshStandardMaterial({ color: AMBER, roughness: 0.35, emissive: AMBER.clone().multiplyScalar(0.2) });
  const archMatR = new THREE.MeshStandardMaterial({ color: VIOLET, roughness: 0.35, emissive: VIOLET.clone().multiplyScalar(0.2) });
  const archL = new THREE.Mesh(new THREE.BufferGeometry(), archMatL);
  const archR = new THREE.Mesh(new THREE.BufferGeometry(), archMatR);
  scene.add(archL, archR);

  const brickLblL = makeSprite(' ', 0.3, { color: '#fbf4e2', bg: '#c8861f', weight: 700 });
  const brickLblR = makeSprite(' ', 0.3, { color: '#fbf4e2', bg: '#6a58b0', weight: 700 });
  scene.add(brickLblL, brickLblR);

  // trave superior mostrando a 5ª justa imutável entre 1ª e 5ª
  const frameBar = new THREE.Mesh(
    new THREE.BoxGeometry(1, 0.07, 0.07),
    new THREE.MeshStandardMaterial({ color: TEAL, roughness: 0.4 }),
  );
  const frameLbl = makeSprite(t('maiorMenor.frame5J'), 0.27, { color: '#fbf4e2', bg: '#2f8a7c', weight: 600 });
  scene.add(frameBar, frameLbl);

  function updateArch(mesh, xA, xB, topY) {
    if (Math.abs(xB - xA) < 0.05) return;
    const mid = (xA + xB) / 2;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(xA, 1.35, Z_PIL),
      new THREE.Vector3(mid, topY, Z_PIL),
      new THREE.Vector3(xB, 1.35, Z_PIL),
    ]);
    mesh.geometry.dispose();
    mesh.geometry = new THREE.TubeGeometry(curve, 28, 0.055, 10, false);
  }

  let mode = 'major';
  let rootIdx = 0;
  let midis = [48, 52, 55];

  const rootsWrap = card.querySelector('[data-roots]');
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
        playCurrent();
      });
      rootsWrap.appendChild(b);
    });
  }

  const modeBtns = [...card.querySelectorAll('[data-qual]')];
  function setMode(next) {
    mode = next;
    modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.qual === mode)));
    buildRoots();
    refresh();
  }
  modeBtns.forEach((b) =>
    b.addEventListener('click', () => {
      setMode(b.dataset.qual);
      playCurrent();
    }),
  );

  function refresh() {
    const isMaj = mode === 'major';
    const root = (isMaj ? MAJOR_ROOTS : MINOR_ROOTS)[rootIdx];
    const pc = pcOfNote(root);
    const rootMidi = 48 + pc;
    const thirdSemis = isMaj ? 4 : 3;
    midis = [rootMidi, rootMidi + thirdSemis, rootMidi + 7];

    const n1 = root;
    const n3 = noteAt(root, 2, thirdSemis);
    const n5 = noteAt(root, 4, 7);

    pillars[0].tx = keyX(midis[0]);
    pillars[1].tx = keyX(midis[1]);
    pillars[2].tx = keyX(midis[2]);

    pillars[0].noteLbl.userData.setText(spell(n1));
    pillars[1].noteLbl.userData.setText(spell(n3));
    pillars[2].noteLbl.userData.setText(spell(n5));

    pillars[1].baseColor.copy(isMaj ? AMBER : VIOLET);
    pillars[1].mat.color.copy(pillars[1].baseColor);

    const cL = isMaj ? AMBER : VIOLET;
    const cR = isMaj ? VIOLET : AMBER;
    archMatL.color.copy(cL);
    archMatL.emissive.copy(cL).multiplyScalar(0.18);
    archMatR.color.copy(cR);
    archMatR.emissive.copy(cR).multiplyScalar(0.18);

    brickLblL.userData.setText(isMaj ? t('maiorMenor.brick3M') : t('maiorMenor.brick3m'), {
      bg: isMaj ? '#c8861f' : '#6a58b0',
    });
    brickLblR.userData.setText(isMaj ? t('maiorMenor.brick3m') : t('maiorMenor.brick3M'), {
      bg: isMaj ? '#6a58b0' : '#c8861f',
    });

    piano.clearGlow();
    piano.setGlow(midis[0], AMBER, 0.75);
    piano.setGlow(midis[1], isMaj ? AMBER : VIOLET, 0.85);
    piano.setGlow(midis[2], TEAL, 0.75);

    readout.textContent = t(isMaj ? 'maiorMenor.readoutMaj' : 'maiorMenor.readoutMin', {
      sym: SHARPS[pc],
      name: spell(n1),
      n1: spell(n1),
      n3: spell(n3),
      n5: spell(n5),
    });
  }

  let timers = [];
  const clearTimers = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };

  function soundTriad(msList, offset = 0) {
    const t0 = audio().currentTime + 0.04 + offset;
    msList.forEach((m) => playTone(midiToFreq(m), { timbre: 'piano', when: t0, duration: 1.05, gain: 0.24 }));
    timers.push(
      setTimeout(() => {
        msList.forEach((m, i) => {
          pillars[i].hop = 1;
          piano.press(m);
        });
      }, offset * 1000 + 40),
    );
  }

  function playCurrent() {
    clearTimers();
    claimAudio('m3-majmin', clearTimers);
    soundTriad([...midis], 0);
  }

  function playCompare() {
    clearTimers();
    claimAudio('m3-majmin', clearTimers);
    setMode('major');
    soundTriad([...midis], 0);
    timers.push(
      setTimeout(() => {
        setMode('minor');
        soundTriad([...midis], 0);
      }, 1150),
    );
  }

  card.querySelector('[data-act="play"]').addEventListener('click', playCurrent);
  card.querySelector('[data-act="compare"]').addEventListener('click', playCompare);

  stage.onClick(
    pillars.map((p) => p.mesh),
    (hit) => {
      const idx = pillars.findIndex((p) => p.mesh === hit.object);
      if (idx < 0) return;
      claimAudio('m3-majmin', clearTimers);
      playTone(midiToFreq(midis[idx]), { timbre: 'piano', duration: 0.85, gain: 0.26 });
      pillars[idx].hop = 1;
      piano.press(midis[idx]);
    },
  );
  stage.onClick(piano.meshes, (hit) => {
    const m = hit.object.userData.midi ?? hit.object.parent?.userData.midi;
    if (m == null) return;
    claimAudio('m3-majmin', clearTimers);
    playTone(midiToFreq(m), { timbre: 'piano', duration: 0.8, gain: 0.26 });
    piano.press(m);
  });
  stage.hoverCursor(() => [...pillars.map((p) => p.mesh), ...piano.meshes]);

  let first = true;
  let lastArchKey = '';
  stage.onUpdate((dt) => {
    piano.update(dt);
    pillars.forEach((p) => {
      if (first) p.x = p.tx;
      p.x = damp(p.x, p.tx, 10, dt);
      p.hop = damp(p.hop, 0, 7, dt);
      const lift = p.hop * 0.22;
      p.mesh.position.set(p.x, p.h / 2 + lift, Z_PIL);
      p.mat.emissive.copy(p.baseColor).multiplyScalar(0.12 + p.hop * 0.55);
      p.noteLbl.position.set(p.x, p.h + 0.34 + lift, Z_PIL);
    });

    const x0 = pillars[0].x;
    const x1 = pillars[1].x;
    const x2 = pillars[2].x;
    const isMaj = mode === 'major';
    const topL = isMaj ? 2.55 : 2.25;
    const topR = isMaj ? 2.25 : 2.55;

    const archKey = `${x0.toFixed(3)},${x1.toFixed(3)},${x2.toFixed(3)},${mode}`;
    if (archKey !== lastArchKey) {
      updateArch(archL, x0, x1, topL);
      updateArch(archR, x1, x2, topR);
      lastArchKey = archKey;
    }

    brickLblL.position.set((x0 + x1) / 2, topL + 0.18, Z_PIL);
    brickLblR.position.set((x1 + x2) / 2, topR + 0.18, Z_PIL);

    const span = Math.max(0.2, x2 - x0);
    frameBar.scale.x = span;
    frameBar.position.set((x0 + x2) / 2, 3.15, Z_PIL);
    frameLbl.position.set((x0 + x2) / 2, 3.48, Z_PIL);

    first = false;
  });

  buildRoots();
  refresh();
  return { stage };
}
