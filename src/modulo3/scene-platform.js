import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Stage, damp } from '../lib/stage.js';
import { playTone, claimAudio, releaseAudio, StepClock, click, midiToFreq } from '../lib/audio.js';
import { makeSprite } from '../lib/label.js';
import { name } from '../lib/notes.js';
import { t } from '../lib/i18n.js';

/**
 * 05 · Acordes como plataforma da melodia.
 * 4 plataformas 3D (C -> Am -> F -> G) sustentando uma esfera melódica no tempo.
 * Permite comparar:
 * - Melodia + Acordes
 * - Mesma nota (Dó) sobre os 4 acordes (mostrando a mudança de papel harmônico!)
 * - Só acordes
 */
const PLATFORMS = [
  { sym: 'C', notesLbl: 'Dó · Mi · Sol', enNotes: 'C · E · G', midis: [48, 55, 60, 64], color: '#2f8a7c', sameRole: 'r1' },
  { sym: 'Am', notesLbl: 'Lá · Dó · Mi', enNotes: 'A · C · E', midis: [45, 52, 60, 64], color: '#6a58b0', sameRole: 'r3m' },
  { sym: 'F', notesLbl: 'Fá · Lá · Dó', enNotes: 'F · A · C', midis: [41, 53, 57, 60], color: '#c8861f', sameRole: 'r5' },
  { sym: 'G', notesLbl: 'Sol · Si · Ré', enNotes: 'G · B · D', midis: [43, 55, 59, 62], color: '#c0492f', sameRole: 'r4' },
];

// 16 passos (4 compassos de 4 tempos): melodia cantável sobre C -> Am -> F -> G
const SONG_MELODY = [
  72, null, 76, 79, // sobre C: Dó5, Mi5, Sol5
  76, null, 72, 69, // sobre Am: Mi5, Dó5, Lá4
  69, null, 72, 77, // sobre F: Lá4, Dó5, Fá5
  76, 74, 71, null, // sobre G: Mi5, Ré5, Si4
];

// Mesma nota (Dó5 = 72) repetida sobre cada plataforma
const SAME_MELODY = [
  72, null, 72, null,
  72, null, 72, null,
  72, null, 72, null,
  72, null, 72, null,
];

export default function init(card) {
  const stage = new Stage(card.querySelector('[data-stage]'), {
    position: [0, 4.6, 12.2],
    target: [0, 0.9, 0],
    maxPolar: 1.48,
  });
  const { scene } = stage;
  const readout = card.querySelector('[data-readout]');

  const platX = [-4.65, -1.55, 1.55, 4.65];

  // 4 plataformas em 3 camadas (1ª, 3ª, 5ª empilhadas)
  const platforms = PLATFORMS.map((p, i) => {
    const group = new THREE.Group();
    group.position.set(platX[i], 0, 0);
    scene.add(group);

    const baseCol = new THREE.Color(p.color);
    const slabs = [0, 1, 2].map((layer) => {
      const w = 2.65 - layer * 0.22;
      const d = 2.2 - layer * 0.18;
      const mat = new THREE.MeshStandardMaterial({
        color: baseCol.clone().lerp(new THREE.Color('#efe3c5'), 0.35 - layer * 0.1),
        roughness: 0.42,
        emissive: baseCol.clone().multiplyScalar(0.08),
      });
      const m = new THREE.Mesh(new RoundedBoxGeometry(w, 0.24, d, 3, 0.06), mat);
      m.position.y = layer * 0.28;
      group.add(m);
      return { mesh: m, mat };
    });

    const symLbl = makeSprite(p.sym, 0.56, {
      color: '#2e2014',
      bg: '#fbf4e2ee',
      weight: 700,
      font: '"Fraunces", Georgia, serif',
    });
    symLbl.position.set(0, -0.52, 1.25);
    group.add(symLbl);

    return { data: p, group, slabs, baseCol, x: platX[i], glow: 0 };
  });

  // 16 nós da melodia no ar + esfera viajante
  const stepX = (step) => {
    const bar = Math.floor(step / 4);
    const sub = (step % 4) - 1.5;
    return platX[bar] + sub * 0.58;
  };
  const pitchY = (midi) => 1.75 + ((midi ?? 72) - 67) * 0.17;

  const stepNodes = Array.from({ length: 16 }, (_, s) => {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xd9a548,
      roughness: 0.3,
      transparent: true,
      opacity: 0.85,
      emissive: new THREE.Color('#c8861f').multiplyScalar(0.15),
    });
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 14), mat);
    scene.add(m);
    return { mesh: m, mat, s, y: 2.4, ty: 2.4, op: 1, top: 1, pulse: 0 };
  });

  const orbMat = new THREE.MeshStandardMaterial({
    color: 0xfff4dc,
    roughness: 0.2,
    emissive: new THREE.Color('#c8861f'),
    emissiveIntensity: 0.9,
  });
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 18), orbMat);
  orb.position.set(stepX(0), pitchY(72), 0);
  scene.add(orb);
  const orbLbl = makeSprite(name(0), 0.34, { color: '#fbf4e2', bg: '#c8861f', weight: 700 });
  scene.add(orbLbl);

  let mode = 'song'; // 'song' | 'same' | 'chords'
  let playing = false;
  let orbTargetX = stepX(0);
  let orbTargetY = pitchY(72);

  const playBtn = card.querySelector('[data-act="play"]');
  const modeBtns = [...card.querySelectorAll('[data-pmode]')];

  function melodyArray() {
    if (mode === 'same') return SAME_MELODY;
    if (mode === 'chords') return Array(16).fill(null);
    return SONG_MELODY;
  }

  function refreshNodes() {
    const mel = melodyArray();
    let lastValid = 72;
    stepNodes.forEach((nd, i) => {
      const m = mel[i];
      if (m != null) lastValid = m;
      nd.ty = pitchY(m ?? lastValid);
      nd.top = m == null ? 0.12 : 0.9;
    });
    orbLbl.visible = mode !== 'chords';
  }

  const clock = new StepClock({
    bpm: 92,
    stepsPerBeat: 1,
    steps: 16,
    onStep(step, when) {
      const bar = Math.floor(step / 4);
      const beatInBar = step % 4;
      click(when, beatInBar === 0);

      if (beatInBar === 0) {
        const p = PLATFORMS[bar];
        p.midis.forEach((m) => {
          playTone(midiToFreq(m), { timbre: 'piano', when, duration: 2.3, gain: 0.16 });
          playTone(midiToFreq(m), { timbre: 'pad', when, duration: 2.2, gain: 0.08 });
        });
      }

      const mel = melodyArray()[step];
      if (mel != null) {
        const dur = mode === 'same' ? 1.1 : 0.55;
        playTone(midiToFreq(mel), { timbre: 'flauta', when, duration: dur, gain: 0.24 });
      }
    },
    onVisual(step) {
      const bar = Math.floor(step / 4);
      const p = platforms[bar];
      if (step % 4 === 0) p.glow = 1;

      orbTargetX = stepX(step);
      const mel = melodyArray()[step];
      if (mel != null) {
        orbTargetY = pitchY(mel);
        stepNodes[step].pulse = 1;
        orbLbl.userData.setText(name(mel));
      }

      const isEn = document.documentElement.lang.startsWith('en');
      const notesTxt = isEn ? p.data.enNotes : p.data.notesLbl;
      const roleKey = mode === 'same' ? `plataforma.roles.${p.data.sameRole}` : 'plataforma.roles.mel';
      const shownMel = mel != null ? name(mel) : mode === 'same' ? name(0) : '—';
      readout.textContent = t('plataforma.readout', {
        chord: p.data.sym,
        notes: notesTxt,
        mel: shownMel,
        role: t(roleKey),
      });
    },
  });

  function stop() {
    playing = false;
    clock.stop();
    playBtn.textContent = t('plataforma.play');
    playBtn.setAttribute('aria-pressed', 'false');
    releaseAudio('m3-platform');
  }

  function togglePlay() {
    if (playing) {
      stop();
      return;
    }
    claimAudio('m3-platform', stop);
    playing = true;
    playBtn.textContent = t('plataforma.stop');
    playBtn.setAttribute('aria-pressed', 'true');
    clock.start();
  }

  playBtn.addEventListener('click', togglePlay);

  modeBtns.forEach((b) =>
    b.addEventListener('click', () => {
      mode = b.dataset.pmode;
      modeBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      refreshNodes();
      if (!playing) togglePlay();
    }),
  );

  // clicar diretamente numa plataforma toca aquele acorde
  stage.onClick(
    () => platforms.flatMap((p) => p.slabs.map((s) => s.mesh)),
    (hit) => {
      const p = platforms.find((pl) => pl.slabs.some((s) => s.mesh === hit.object));
      if (!p) return;
      if (playing) stop();
      claimAudio('m3-platform', () => {});
      p.data.midis.forEach((m) => playTone(midiToFreq(m), { timbre: 'piano', duration: 1.2, gain: 0.2 }));
      p.glow = 1;
    },
  );
  stage.hoverCursor(() => platforms.flatMap((p) => p.slabs.map((s) => s.mesh)));

  stage.onHide = () => {
    if (playing) stop();
  };

  let first = true;
  stage.onUpdate((dt) => {
    platforms.forEach((p) => {
      p.glow = damp(p.glow, 0, 3.2, dt);
      p.group.position.y = p.glow * 0.14;
      p.slabs.forEach((s, idx) => {
        s.mat.emissive.copy(p.baseCol).multiplyScalar(0.08 + p.glow * (0.45 + idx * 0.08));
      });
    });

    stepNodes.forEach((nd) => {
      if (first) {
        nd.y = nd.ty;
        nd.op = nd.top;
      }
      nd.y = damp(nd.y, nd.ty, 8, dt);
      nd.op = damp(nd.op, nd.top, 8, dt);
      nd.pulse = damp(nd.pulse, 0, 6, dt);
      nd.mesh.position.set(stepX(nd.s), nd.y, 0);
      nd.mesh.scale.setScalar(1 + nd.pulse * 0.7);
      nd.mat.opacity = mode === 'chords' ? 0.05 : nd.op;
    });

    orb.visible = mode !== 'chords';
    orb.position.x = damp(orb.position.x, orbTargetX, 11, dt);
    orb.position.y = damp(orb.position.y, orbTargetY, 11, dt);
    orbLbl.position.set(orb.position.x, orb.position.y + 0.5, 0);

    first = false;
  });

  refreshNodes();
  readout.textContent = t('common.soundHint');
  return { stage };
}
