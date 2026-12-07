import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Stage, damp } from '../lib/stage.js';
import { playTone, claimAudio, audio, midiToFreq } from '../lib/audio.js';
import { buildPiano } from '../lib/piano.js';
import { makeSprite } from '../lib/label.js';
import { t } from '../lib/i18n.js';
import { note, noteAt, spell, pcOfNote } from '../lib/theory.js';

/**
 * 03 · Lendo suas primeiras cifras.
 * Decodificador 3D: [Letra] + [Alteração] + [Qualidade] -> cifra montada e teclas no piano.
 */
const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const AMBER = new THREE.Color('#c8861f');
const TEAL = new THREE.Color('#2f8a7c');
const VIOLET = new THREE.Color('#6a58b0');

export default function init(card) {
  const stage = new Stage(card.querySelector('[data-stage]'), {
    position: [0, 4.9, 9.6],
    target: [0, 1.2, -0.3],
    maxPolar: 1.45,
  });
  const { scene } = stage;
  const readout = card.querySelector('[data-readout]');

  const piano = buildPiano({ startMidi: 48, endMidi: 72, whiteW: 0.5, whiteL: 2.35, labels: 'solfege' });
  piano.group.position.set(0, 0, 1.1);
  scene.add(piano.group);
  const keyX = (m) => piano.keys.get(m).position.x;

  // placa principal da cifra montada no topo
  const heroSym = makeSprite('C', 0.95, {
    color: '#2e2014',
    bg: '#fbf4e2',
    weight: 700,
    font: '"Fraunces", Georgia, serif',
    padding: 0.45,
  });
  heroSym.position.set(0, 3.25, -1.6);
  scene.add(heroSym);

  // 3 blocos de campos da cifra: Raiz, Alteração, Qualidade
  const slotColors = [AMBER, TEAL, VIOLET];
  const slotX = [-2.0, 0, 2.0];
  const slots = [0, 1, 2].map((i) => {
    const mat = new THREE.MeshStandardMaterial({
      color: slotColors[i].clone(),
      roughness: 0.4,
      transparent: true,
      opacity: 1,
      emissive: slotColors[i].clone().multiplyScalar(0.14),
    });
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(1.5, 0.72, 0.5, 3, 0.08), mat);
    mesh.position.set(slotX[i], 2.05, -1.6);
    scene.add(mesh);
    const lbl = makeSprite(' ', 0.36, { color: '#fbf4e2', weight: 700 });
    lbl.position.set(slotX[i], 2.05, -1.28);
    scene.add(lbl);
    return { mesh, mat, lbl, op: 1, top: 1 };
  });

  // 3 marcadores sobre as teclas resultantes
  const voiceColors = [AMBER, VIOLET, TEAL];
  const markers = [0, 1, 2].map((i) => {
    const mat = new THREE.MeshStandardMaterial({
      color: voiceColors[i].clone(),
      roughness: 0.35,
      transparent: true,
      opacity: 1,
      emissive: voiceColors[i].clone().multiplyScalar(0.2),
    });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16), mat);
    scene.add(mesh);
    const lbl = makeSprite(' ', 0.3, { color: '#2e2014', bg: '#fbf4e2dd', weight: 700 });
    scene.add(lbl);
    return { mesh, mat, lbl, x: 0, tx: 0, vis: 1, tvis: 1, hop: 0 };
  });

  let letterIdx = 0; // C..B
  let acc = 0; // 0, 1 (#), -1 (b)
  let qual = 'maj'; // 'maj' | 'min' | 'pow'
  let activeMidis = [];

  const lettersWrap = card.querySelector('[data-letters]');
  LETTERS.forEach((L, i) => {
    const b = document.createElement('button');
    b.textContent = L;
    b.setAttribute('aria-pressed', String(i === letterIdx));
    b.addEventListener('click', () => {
      letterIdx = i;
      [...lettersWrap.children].forEach((x, j) => x.setAttribute('aria-pressed', String(j === i)));
      refresh();
      playChord();
    });
    lettersWrap.appendChild(b);
  });

  const accBtns = [...card.querySelectorAll('[data-acc]')];
  accBtns.forEach((b) =>
    b.addEventListener('click', () => {
      acc = Number(b.dataset.acc);
      accBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      refresh();
      playChord();
    }),
  );

  const qualBtns = [...card.querySelectorAll('[data-ctype]')];
  qualBtns.forEach((b) =>
    b.addEventListener('click', () => {
      qual = b.dataset.ctype;
      qualBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      refresh();
      playChord();
    }),
  );

  function buildSymbol() {
    const accStr = acc === 1 ? '#' : acc === -1 ? 'b' : '';
    const qStr = qual === 'min' ? 'm' : qual === 'pow' ? '5' : '';
    return `${LETTERS[letterIdx]}${accStr}${qStr}`;
  }

  function refresh() {
    const sym = buildSymbol();
    heroSym.userData.setText(sym);

    const rootNote = note(letterIdx, acc);
    const pc = pcOfNote(rootNote);
    const rootMidi = 48 + pc;

    slots[0].lbl.userData.setText(`${LETTERS[letterIdx]} (${spell(note(letterIdx, 0))})`);
    slots[1].lbl.userData.setText(acc === 1 ? '#' : acc === -1 ? 'b' : t('cifras.natural'));
    slots[1].top = acc === 0 ? 0.42 : 1;
    slots[2].lbl.userData.setText(qual === 'min' ? 'm' : qual === 'pow' ? '5' : 'Maior / Maj');
    slots[2].top = qual === 'maj' ? 0.55 : 1;

    const m1 = rootMidi;
    const thirdSemis = qual === 'min' ? 3 : 4;
    const m3 = rootMidi + thirdSemis;
    const m5 = rootMidi + 7;

    const n1 = rootNote;
    const n3 = noteAt(rootNote, 2, thirdSemis);
    const n5 = noteAt(rootNote, 4, 7);

    markers[0].tx = keyX(m1);
    markers[0].tvis = 1;
    markers[0].lbl.userData.setText(spell(n1));

    markers[1].tx = keyX(m3);
    markers[1].tvis = qual === 'pow' ? 0 : 1;
    markers[1].lbl.userData.setText(spell(n3));

    markers[2].tx = keyX(m5);
    markers[2].tvis = 1;
    markers[2].lbl.userData.setText(spell(n5));

    activeMidis = qual === 'pow' ? [m1, m5] : [m1, m3, m5];

    piano.clearGlow();
    piano.setGlow(m1, AMBER, 0.8);
    if (qual !== 'pow') piano.setGlow(m3, VIOLET, 0.85);
    piano.setGlow(m5, TEAL, 0.8);

    const key = qual === 'maj' ? 'cifras.explainMaj' : qual === 'min' ? 'cifras.explainMin' : 'cifras.explainPow';
    readout.textContent = t(key, {
      sym,
      root: spell(n1),
      n3: spell(n3),
      n5: spell(n5),
    });
  }

  let timers = [];
  const clearTimers = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };

  function playChord() {
    clearTimers();
    claimAudio('m3-cifra', clearTimers);
    const t0 = audio().currentTime + 0.04;
    activeMidis.forEach((m) => playTone(midiToFreq(m), { timbre: 'piano', when: t0, duration: 1.15, gain: 0.24 }));
    timers.push(
      setTimeout(() => {
        activeMidis.forEach((m) => piano.press(m));
        markers.forEach((mk) => {
          if (mk.tvis > 0.5) mk.hop = 1;
        });
      }, 40),
    );
  }

  function playArp() {
    clearTimers();
    claimAudio('m3-cifra', clearTimers);
    const t0 = audio().currentTime + 0.04;
    const visMarkers = qual === 'pow' ? [markers[0], markers[2]] : markers;
    activeMidis.forEach((m, i) => {
      playTone(midiToFreq(m), { timbre: 'piano', when: t0 + i * 0.3, duration: 0.9, gain: 0.26 });
      timers.push(
        setTimeout(() => {
          piano.press(m);
          visMarkers[i].hop = 1;
        }, i * 300 + 40),
      );
    });
  }

  card.querySelector('[data-act="chord"]').addEventListener('click', playChord);
  card.querySelector('[data-act="arp"]').addEventListener('click', playArp);

  stage.onClick(piano.meshes, (hit) => {
    const m = hit.object.userData.midi ?? hit.object.parent?.userData.midi;
    if (m == null) return;
    claimAudio('m3-cifra', clearTimers);
    playTone(midiToFreq(m), { timbre: 'piano', duration: 0.8, gain: 0.26 });
    piano.press(m);
  });
  stage.hoverCursor(piano.meshes);

  let first = true;
  stage.onUpdate((dt) => {
    piano.update(dt);
    slots.forEach((s) => {
      s.op = damp(s.op, s.top, 8, dt);
      s.mat.opacity = s.op;
    });
    markers.forEach((mk) => {
      if (first) {
        mk.x = mk.tx;
        mk.vis = mk.tvis;
      }
      mk.x = damp(mk.x, mk.tx, 10, dt);
      mk.vis = damp(mk.vis, mk.tvis, 9, dt);
      mk.hop = damp(mk.hop, 0, 7, dt);
      const lift = mk.hop * 0.24;
      mk.mesh.visible = mk.vis > 0.03;
      mk.lbl.visible = mk.vis > 0.1;
      mk.mesh.position.set(mk.x, 0.65 + lift, -0.15);
      mk.mesh.scale.setScalar(Math.max(0.01, mk.vis));
      mk.lbl.position.set(mk.x, 1.12 + lift, -0.15);
      mk.lbl.material.opacity = mk.vis;
    });
    first = false;
  });

  refresh();
  return { stage };
}
