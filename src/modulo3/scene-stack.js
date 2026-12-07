import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Stage, damp } from '../lib/stage.js';
import { playTone, claimAudio, audio, midiToFreq } from '../lib/audio.js';
import { buildPiano } from '../lib/piano.js';
import { makeSprite } from '../lib/label.js';
import { SHARPS } from '../lib/notes.js';
import { t } from '../lib/i18n.js';
import { MAJOR, MAJOR_ROOTS, buildScale, spell, pcOfNote } from '../lib/theory.js';

/**
 * 01 · O que é um acorde?
 * Mostra os 7 graus da escala como uma linha horizontal (melodia) que se reorganiza
 * em uma torre vertical empilhando 1ª + 3ª + 5ª (ou 1ª + 5ª no power chord).
 */
const AMBER = new THREE.Color('#c8861f');
const VIOLET = new THREE.Color('#6a58b0');
const TEAL = new THREE.Color('#2f8a7c');
const MUTED = new THREE.Color('#bfb093');

export default function init(card) {
  const stage = new Stage(card.querySelector('[data-stage]'), {
    position: [0, 4.9, 9.8],
    target: [0, 1.0, -0.4],
    maxPolar: 1.45,
  });
  const { scene } = stage;
  const readout = card.querySelector('[data-readout]');

  const piano = buildPiano({ startMidi: 48, endMidi: 72, whiteW: 0.5, whiteL: 2.35, labels: 'solfege' });
  piano.group.position.set(0, 0, 1.0);
  scene.add(piano.group);
  const keyX = (m) => piano.keys.get(m).position.x;

  // 7 blocos para os 7 graus da escala
  const items = [];
  for (let i = 0; i < 7; i++) {
    const roleColor = i === 0 ? AMBER : i === 2 ? VIOLET : i === 4 ? TEAL : MUTED;
    const mat = new THREE.MeshStandardMaterial({
      color: roleColor.clone(),
      roughness: 0.4,
      transparent: true,
      opacity: 1,
      emissive: new THREE.Color(0),
    });
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.56, 0.78, 3, 0.08), mat);
    scene.add(mesh);

    const lbl = makeSprite(' ', 0.34, { color: '#fbf4e2', weight: 700, stroke: '#2e2014' });
    const degLbl = makeSprite(`${i + 1}ª`, 0.24, { color: '#7a6448', weight: 600, font: '"IBM Plex Mono", monospace' });
    scene.add(lbl, degLbl);

    // linha guia ligando o bloco na torre à sua tecla no piano
    const lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const lineMat = new THREE.LineBasicMaterial({ color: roleColor.clone(), transparent: true, opacity: 0.45 });
    const guide = new THREE.Line(lineGeo, lineMat);
    scene.add(guide);

    items.push({
      deg: i,
      roleColor,
      mesh,
      mat,
      lbl,
      degLbl,
      guide,
      x: 0,
      y: 0.4,
      z: -1.6,
      tx: 0,
      ty: 0.4,
      tz: -1.6,
      op: 1,
      top: 1,
      sc: 1,
      tsc: 1,
      hop: 0,
    });
  }

  let mode = 'chord'; // 'melody' | 'arp' | 'chord' | 'power'
  let rootIdx = 0;
  let scale = [];
  let midis = [];

  const rootsWrap = card.querySelector('[data-roots]');
  MAJOR_ROOTS.forEach((r, i) => {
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

  const modeBtns = [...card.querySelectorAll('[data-mode]')];
  modeBtns.forEach((b) =>
    b.addEventListener('click', () => {
      mode = b.dataset.mode;
      modeBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      refresh();
      play();
    }),
  );

  const MAJ_SEMIS = [0, 2, 4, 5, 7, 9, 11];

  function refresh() {
    const root = MAJOR_ROOTS[rootIdx];
    const pc = pcOfNote(root);
    const rootMidi = 48 + pc;
    scale = buildScale(root, MAJOR);
    midis = MAJ_SEMIS.map((s) => rootMidi + s);

    const towerX = keyX(midis[2]); // centralizado sobre a 3ª

    items.forEach((it, i) => {
      const nName = spell(scale[i]);
      it.lbl.userData.setText(nName);
      const kx = keyX(midis[i]);

      if (mode === 'melody') {
        it.tx = kx;
        it.ty = 0.48;
        it.tz = -1.65;
        it.top = 1;
        it.tsc = 0.56;
      } else {
        const isTriad = i === 0 || i === 2 || i === 4;
        const omitThird = mode === 'power' && i === 2;
        if (isTriad && !omitThird) {
          const rank = i === 0 ? 0 : i === 2 ? 1 : 2;
          it.tx = towerX;
          it.ty = 0.52 + rank * 0.78;
          it.tz = -1.55;
          it.top = 1;
          it.tsc = 1.08;
        } else if (omitThird) {
          it.tx = towerX + 1.8;
          it.ty = 1.3;
          it.tz = -2.3;
          it.top = 0.14;
          it.tsc = 0.7;
        } else {
          it.tx = kx;
          it.ty = 0.18;
          it.tz = -2.25;
          it.top = 0.22;
          it.tsc = 0.42;
        }
      }
    });

    piano.clearGlow();
    if (mode === 'melody') {
      midis.forEach((m, i) => piano.setGlow(m, i === 0 ? AMBER : TEAL, 0.45));
    } else {
      piano.setGlow(midis[0], AMBER, 0.75);
      if (mode !== 'power') piano.setGlow(midis[2], VIOLET, 0.8);
      piano.setGlow(midis[4], TEAL, 0.75);
    }

    const vars = {
      root: spell(root),
      sym: SHARPS[pc],
      n1: spell(scale[0]),
      n3: spell(scale[2]),
      n5: spell(scale[4]),
    };
    const keyMap = {
      chord: 'acorde.readoutChord',
      arp: 'acorde.readoutArp',
      melody: 'acorde.readoutMelody',
      power: 'acorde.readoutPower',
    };
    readout.textContent = t(keyMap[mode], vars);
  }

  let timers = [];
  const clearTimers = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };

  function play() {
    clearTimers();
    claimAudio('m3-stack', clearTimers);
    const t0 = audio().currentTime + 0.04;

    if (mode === 'melody') {
      midis.forEach((m, i) => {
        playTone(midiToFreq(m), { timbre: 'piano', when: t0 + i * 0.24, duration: 0.35, gain: 0.25 });
        timers.push(
          setTimeout(() => {
            items[i].hop = 1;
            piano.press(m);
          }, i * 240 + 40),
        );
      });
      return;
    }

    if (mode === 'arp') {
      const idxs = [0, 2, 4];
      idxs.forEach((deg, k) => {
        const m = midis[deg];
        playTone(midiToFreq(m), { timbre: 'piano', when: t0 + k * 0.34, duration: 0.9, gain: 0.26 });
        timers.push(
          setTimeout(() => {
            items[deg].hop = 1;
            piano.press(m);
          }, k * 340 + 40),
        );
      });
      return;
    }

    const activeDegs = mode === 'power' ? [0, 4] : [0, 2, 4];
    activeDegs.forEach((deg) => {
      const m = midis[deg];
      playTone(midiToFreq(m), { timbre: 'piano', when: t0, duration: 1.25, gain: 0.24 });
    });
    timers.push(
      setTimeout(() => {
        activeDegs.forEach((deg) => {
          items[deg].hop = 1;
          piano.press(midis[deg]);
        });
      }, 40),
    );
  }

  card.querySelector('[data-act="play"]').addEventListener('click', play);

  stage.onClick(
    items.map((it) => it.mesh),
    (hit) => {
      const it = items.find((x) => x.mesh === hit.object);
      if (!it) return;
      claimAudio('m3-stack', clearTimers);
      const m = midis[it.deg];
      playTone(midiToFreq(m), { timbre: 'piano', duration: 0.85, gain: 0.26 });
      it.hop = 1;
      piano.press(m);
    },
  );
  stage.onClick(piano.meshes, (hit) => {
    const m = hit.object.userData.midi ?? hit.object.parent?.userData.midi;
    if (m == null) return;
    claimAudio('m3-stack', clearTimers);
    playTone(midiToFreq(m), { timbre: 'piano', duration: 0.8, gain: 0.26 });
    piano.press(m);
  });
  stage.hoverCursor(() => [...items.map((it) => it.mesh), ...piano.meshes]);

  let first = true;
  stage.onUpdate((dt) => {
    piano.update(dt);
    items.forEach((it, i) => {
      if (first) {
        it.x = it.tx;
        it.y = it.ty;
        it.z = it.tz;
        it.op = it.top;
        it.sc = it.tsc;
      }
      it.x = damp(it.x, it.tx, 8, dt);
      it.y = damp(it.y, it.ty, 8, dt);
      it.z = damp(it.z, it.tz, 8, dt);
      it.op = damp(it.op, it.top, 8, dt);
      it.sc = damp(it.sc, it.tsc, 8, dt);
      it.hop = damp(it.hop, 0, 7, dt);

      const lift = it.hop * 0.22;
      it.mesh.position.set(it.x, it.y + lift, it.z);
      it.mesh.scale.set(it.sc, 1, 1);
      it.mat.opacity = it.op;
      it.mat.emissive.copy(it.roleColor).multiplyScalar(0.1 + it.hop * 0.55);

      it.lbl.position.set(it.x, it.y + lift, it.z + 0.46);
      it.lbl.material.opacity = Math.min(1, it.op * 1.2);
      it.degLbl.position.set(it.x - 0.68 * it.sc - 0.18, it.y + lift, it.z + 0.2);
      it.degLbl.material.opacity = mode !== 'melody' && it.op > 0.5 ? 0.9 : 0;

      // guia até a tecla nas notas ativas da torre
      const kx = keyX(midis[i]);
      const showGuide = mode !== 'melody' && it.op > 0.6;
      it.guide.visible = showGuide;
      if (showGuide) {
        const pos = it.guide.geometry.attributes.position;
        pos.setXYZ(0, it.x, it.y - 0.25 + lift, it.z + 0.35);
        pos.setXYZ(1, kx, 0.2, 0.1);
        pos.needsUpdate = true;
      }
    });
    first = false;
  });

  refresh();
  return { stage };
}
