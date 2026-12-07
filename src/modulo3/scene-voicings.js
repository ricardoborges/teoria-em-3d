import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Stage, damp } from '../lib/stage.js';
import { playTone, claimAudio, audio, midiToFreq } from '../lib/audio.js';
import { buildPiano } from '../lib/piano.js';
import { makeSprite } from '../lib/label.js';
import { name, pcOf } from '../lib/notes.js';
import { t, lang } from '../lib/i18n.js';
import { note, noteAt, spell, pcOfNote } from '../lib/theory.js';

/**
 * 04 · Por que 6 cordas tocam apenas 3 notas?
 * Braço 3D do violão (acordes abertos clássicos) + teclado 3D (E2 a A4),
 * mostrando que todas as cordas tocadas são repetições de 1ª, 3ª e 5ª em oitavas diferentes.
 */
const SCALE_L = 13.5;
const FRETS = 5;
const TUNING = [64, 59, 55, 50, 45, 40]; // 1ª (Mi4) -> 6ª (Mi2)
const STRING_SP = 0.34;
const fretX = (n) => SCALE_L * (1 - Math.pow(2, -n / 12));
const fretCenter = (n) => (n === 0 ? -0.36 : (fretX(n - 1) + fretX(n)) / 2);

const AMBER = new THREE.Color('#c8861f');
const VIOLET = new THREE.Color('#6a58b0');
const TEAL = new THREE.Color('#2f8a7c');

// frets por corda [1ª..6ª]; -1 = abafada (×), 0 = solta (○)
const OPEN_CHORDS = [
  { sym: 'C', root: note(0), min: false, frets: [0, 1, 0, 2, 3, -1] },
  { sym: 'D', root: note(1), min: false, frets: [2, 3, 2, 0, -1, -1] },
  { sym: 'Dm', root: note(1), min: true, frets: [1, 3, 2, 0, -1, -1] },
  { sym: 'E', root: note(2), min: false, frets: [0, 0, 1, 2, 2, 0] },
  { sym: 'Em', root: note(2), min: true, frets: [0, 0, 0, 2, 2, 0] },
  { sym: 'G', root: note(4), min: false, frets: [3, 0, 0, 0, 2, 3] },
  { sym: 'A', root: note(5), min: false, frets: [0, 2, 2, 2, 0, -1] },
  { sym: 'Am', root: note(5), min: true, frets: [0, 1, 2, 2, 0, -1] },
];

export default function init(card) {
  const stage = new Stage(card.querySelector('[data-stage]'), {
    position: [0, 10.2, 6.8],
    target: [0, -0.2, 0.55],
    maxPolar: 1.25,
  });
  const { scene } = stage;
  const readout = card.querySelector('[data-readout]');

  // ---------- braço 3D (casas 0 a 5) ----------
  const neck = new THREE.Group();
  const neckLen = fretX(FRETS) + 0.55;
  neck.position.set(-neckLen / 2 + 0.35, 0, -1.45);
  scene.add(neck);

  const boardW = STRING_SP * 5 + 0.54;
  const board = new THREE.Mesh(
    new RoundedBoxGeometry(neckLen + 0.4, 0.22, boardW, 2, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.75 }),
  );
  board.position.set(neckLen / 2 - 0.35, 0, 0);
  neck.add(board);

  const headstock = new THREE.Mesh(
    new RoundedBoxGeometry(1.15, 0.18, boardW + 0.2, 2, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x2a1a10, roughness: 0.6 }),
  );
  headstock.position.set(-1.12, -0.02, 0);
  neck.add(headstock);

  const nut = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.13, boardW),
    new THREE.MeshStandardMaterial({ color: 0xece3cf }),
  );
  nut.position.set(0, 0.15, 0);
  neck.add(nut);

  const fretMat = new THREE.MeshStandardMaterial({ color: 0xc9ccd3, metalness: 0.9, roughness: 0.25 });
  for (let n = 1; n <= FRETS; n++) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, boardW - 0.04), fretMat);
    f.position.set(fretX(n), 0.125, 0);
    neck.add(f);
    const lab = makeSprite(String(n), 0.28, { color: '#8a7556', weight: 600 });
    lab.position.set(fretCenter(n), 0.1, boardW / 2 + 0.28);
    neck.add(lab);
  }

  const inlayMat = new THREE.MeshStandardMaterial({ color: 0xe9e2d0, roughness: 0.4 });
  [3, 5].forEach((n) => {
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.01, 20), inlayMat);
    d.position.set(fretCenter(n), 0.115, 0);
    neck.add(d);
  });

  const zOf = (s) => (s - 2.5) * STRING_SP;
  const strMat = new THREE.MeshStandardMaterial({ color: 0xd9cfb8, metalness: 0.85, roughness: 0.3 });
  const strings = TUNING.map((open, s) => {
    const r = 0.012 + s * 0.0035;
    const str = new THREE.Mesh(new THREE.CylinderGeometry(r, r, neckLen + 0.45, 8), strMat.clone());
    str.rotation.z = Math.PI / 2;
    str.position.set(neckLen / 2 - 0.4, 0.17, zOf(s));
    neck.add(str);
    const lab = makeSprite(name(open), 0.28, { color: '#4a3826', weight: 600 });
    lab.position.set(-1.92, 0.2, zOf(s));
    neck.add(lab);
    return str;
  });

  // 6 marcadores (um por corda)
  const dotGeo = new THREE.CylinderGeometry(0.145, 0.145, 0.05, 24);
  const markers = TUNING.map((_, s) => {
    const mat = new THREE.MeshBasicMaterial({ color: AMBER.clone(), toneMapped: false });
    const mesh = new THREE.Mesh(dotGeo, mat);
    const lab = makeSprite(' ', 0.25, { color: '#fbf4e2', weight: 700, depthTest: false });
    lab.renderOrder = 2;
    neck.add(mesh, lab);
    return {
      s,
      fret: 0,
      midi: null,
      roleColor: AMBER.clone(),
      mesh,
      mat,
      lab,
      x: fretCenter(0),
      tx: fretCenter(0),
      glow: 0,
    };
  });

  // ---------- piano de E2 (40) até A4 (69) ----------
  const piano = buildPiano({ startMidi: 40, endMidi: 69, whiteW: 0.42, whiteL: 2.05, labels: 'solfege' });
  piano.group.position.set(0, 0, 2.1);
  scene.add(piano.group);

  let chordIdx = 0;
  const chipsWrap = card.querySelector('[data-chords]');
  OPEN_CHORDS.forEach((ch, i) => {
    const b = document.createElement('button');
    b.textContent = ch.sym;
    b.setAttribute('aria-pressed', String(i === chordIdx));
    b.addEventListener('click', () => {
      chordIdx = i;
      [...chipsWrap.children].forEach((x, j) => x.setAttribute('aria-pressed', String(j === i)));
      refresh();
      playStrum();
    });
    chipsWrap.appendChild(b);
  });

  function refresh() {
    const ch = OPEN_CHORDS[chordIdx];
    const rootPc = pcOfNote(ch.root);
    const thirdSemis = ch.min ? 3 : 4;
    const n1 = ch.root;
    const n3 = noteAt(ch.root, 2, thirdSemis);
    const n5 = noteAt(ch.root, 4, 7);

    piano.clearGlow();
    let soundingCount = 0;

    markers.forEach((mk, s) => {
      const f = ch.frets[s];
      mk.fret = f;
      if (f < 0) {
        mk.midi = null;
        mk.tx = fretCenter(0);
        mk.roleColor.set('#8a7556');
        mk.mesh.visible = false;
        mk.lab.userData.setText('×', { color: '#b2412b', bg: null });
        strings[s].material.opacity = 0.35;
        strings[s].material.transparent = true;
        return;
      }

      soundingCount++;
      strings[s].material.opacity = 1;
      const m = TUNING[s] + f;
      mk.midi = m;
      mk.tx = fretCenter(f);
      mk.mesh.visible = true;

      const rel = pcOf(m - rootPc);
      let col = TEAL;
      let spelled = n5;
      if (rel === 0) {
        col = AMBER;
        spelled = n1;
      } else if (rel === thirdSemis) {
        col = VIOLET;
        spelled = n3;
      }
      mk.roleColor.copy(col);
      mk.lab.userData.setText(f === 0 ? `○ ${spell(spelled)}` : spell(spelled), {
        color: '#fbf4e2',
        bg: f === 0 ? col.getStyle() : null,
      });
      piano.setGlow(m, col, 0.8);
    });

    const qualWord = ch.min ? (lang === 'pt' ? 'menor' : 'minor') : lang === 'pt' ? 'maior' : 'major';
    readout.textContent = t('instrumentos.readout', {
      sym: ch.sym,
      fullName: `${spell(n1)} ${qualWord}`,
      strings: soundingCount,
      notes: `${spell(n1)} · ${spell(n3)} · ${spell(n5)}`,
    });
  }

  let timers = [];
  const clearTimers = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };

  function orderedSounding() {
    // da corda mais grave (s=5) para a mais aguda (s=0)
    return [...markers].reverse().filter((mk) => mk.midi != null);
  }

  function playSequence(stepSec) {
    clearTimers();
    claimAudio('m3-voicings', clearTimers);
    const list = orderedSounding();
    const t0 = audio().currentTime + 0.04;
    list.forEach((mk, i) => {
      playTone(midiToFreq(mk.midi), { timbre: 'violao', when: t0 + i * stepSec, duration: 1.25, gain: 0.24 });
      timers.push(
        setTimeout(() => {
          mk.glow = 1;
          piano.press(mk.midi);
        }, i * stepSec * 1000 + 40),
      );
    });
  }

  const playStrum = () => playSequence(0.05);
  const playArp = () => playSequence(0.28);

  card.querySelector('[data-act="strum"]').addEventListener('click', playStrum);
  card.querySelector('[data-act="arp"]').addEventListener('click', playArp);

  stage.onClick(
    () => markers.filter((mk) => mk.mesh.visible).map((mk) => mk.mesh),
    (hit) => {
      const mk = markers.find((x) => x.mesh === hit.object);
      if (!mk || mk.midi == null) return;
      claimAudio('m3-voicings', clearTimers);
      playTone(midiToFreq(mk.midi), { timbre: 'violao', duration: 1.1, gain: 0.28 });
      mk.glow = 1;
      piano.press(mk.midi);
    },
  );
  stage.onClick(piano.meshes, (hit) => {
    const m = hit.object.userData.midi ?? hit.object.parent?.userData.midi;
    if (m == null) return;
    claimAudio('m3-voicings', clearTimers);
    playTone(midiToFreq(m), { timbre: 'piano', duration: 0.85, gain: 0.26 });
    piano.press(m);
  });
  stage.hoverCursor(() => [...markers.filter((mk) => mk.mesh.visible).map((mk) => mk.mesh), ...piano.meshes]);

  let first = true;
  stage.onUpdate((dt) => {
    piano.update(dt);
    markers.forEach((mk) => {
      if (first) mk.x = mk.tx;
      mk.x = damp(mk.x, mk.tx, 9, dt);
      mk.glow = damp(mk.glow, 0, 5, dt);
      const y = 0.21 + mk.glow * 0.12;
      mk.mesh.position.set(mk.x, y, zOf(mk.s));
      mk.mesh.scale.setScalar(mk.fret === 0 ? 0.72 + mk.glow * 0.35 : 1 + mk.glow * 0.45);
      mk.mat.color.copy(mk.roleColor).lerp(new THREE.Color(1, 1, 1), mk.glow * 0.45);
      mk.lab.position.set(mk.x, y + 0.09, zOf(mk.s));
    });
    first = false;
  });

  refresh();
  return { stage };
}
