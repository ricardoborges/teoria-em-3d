import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Stage, damp } from '../lib/stage.js';
import { playTone, claimAudio, midiToFreq } from '../lib/audio.js';
import { buildPiano } from '../lib/piano.js';
import { makeSprite, makePlaneLabel } from '../lib/label.js';
import { name, fullName, isNatural, pcOf } from '../lib/notes.js';
import { t } from '../lib/i18n.js';

const SCALE_L = 17; // comprimento de escala (casa 12 na metade)
const FRETS = 12;
const TUNING = [64, 59, 55, 50, 45, 40]; // E B G D A E (aguda → grave)
const STRING_SP = 0.3;
const fretX = (n) => SCALE_L * (1 - Math.pow(2, -n / 12));
const AMBER = new THREE.Color('#c8861f');
const TEAL = new THREE.Color('#2f8a7c');
const NEUTRAL = new THREE.Color('#7a6448');

export default function init(card) {
  const stage = new Stage(card.querySelector('[data-stage]'), {
    position: [-0.6, 10.2, 6.6],
    target: [-0.6, -0.2, 0.7],
    maxPolar: 1.2,
  });
  const { scene } = stage;
  const readout = card.querySelector('[data-readout]');

  // ---------- braço ----------
  const neck = new THREE.Group();
  const neckLen = fretX(FRETS) + 0.9;
  neck.position.set(-neckLen / 2 + 0.2, 0, -1.1);
  scene.add(neck);
  const boardW = STRING_SP * 5 + 0.5;
  const board = new THREE.Mesh(
    new RoundedBoxGeometry(neckLen + 0.4, 0.2, boardW, 2, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.75 }),
  );
  board.position.set(neckLen / 2 - 0.4, 0, 0);
  neck.add(board);
  const head = new THREE.Mesh(
    new RoundedBoxGeometry(1.4, 0.18, boardW + 0.2, 2, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x2a1a10, roughness: 0.6 }),
  );
  head.position.set(-1.25, -0.02, 0);
  neck.add(head);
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
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.01, 20), inlayMat);
    d.position.set((fretX(n - 1) + fretX(n)) / 2, 0.105, z);
    neck.add(d);
  };
  [3, 5, 7, 9].forEach((n) => inlay(n, 0));
  inlay(12, -STRING_SP * 1.5);
  inlay(12, STRING_SP * 1.5);

  const zOf = (s) => (s - 2.5) * STRING_SP;
  const strMat = new THREE.MeshStandardMaterial({ color: 0xd9cfb8, metalness: 0.85, roughness: 0.3 });
  TUNING.forEach((open, s) => {
    const r = 0.011 + s * 0.0035;
    const str = new THREE.Mesh(new THREE.CylinderGeometry(r, r, neckLen + 0.7, 8), strMat);
    str.rotation.z = Math.PI / 2;
    str.position.set(neckLen / 2 - 0.45, 0.16, zOf(s));
    neck.add(str);
    const lab = makeSprite(name(open), 0.32, { color: '#4a3826', weight: 600 });
    lab.position.set(-2.15, 0.2, zOf(s));
    neck.add(lab);
  });
  for (let n = 0; n <= FRETS; n++) {
    const x = n === 0 ? -0.35 : (fretX(n - 1) + fretX(n)) / 2;
    const lab = makeSprite(String(n), 0.3, { color: '#8a7556', weight: 500 });
    lab.position.set(x, 0.1, boardW / 2 + 0.3);
    neck.add(lab);
  }

  // pontos clicáveis das notas
  const dots = [];
  const dotGeo = new THREE.CylinderGeometry(0.135, 0.135, 0.04, 24);
  TUNING.forEach((open, s) => {
    for (let n = 0; n <= FRETS; n++) {
      const midi = open + n;
      const x = n === 0 ? -0.35 : (fretX(n - 1) + fretX(n)) / 2;
      const mat = new THREE.MeshBasicMaterial({ color: NEUTRAL.clone(), transparent: true, opacity: 0, toneMapped: false });
      const d = new THREE.Mesh(dotGeo, mat);
      d.position.set(x, 0.2, zOf(s));
      const lab = makePlaneLabel(name(midi % 12), 0.17, { color: '#fbf4e2', weight: 700 });
      lab.rotation.x = -Math.PI / 2;
      lab.position.y = 0.025;
      lab.material.opacity = 0;
      d.add(lab);
      d.userData = { midi, pc: pcOf(midi), lab, vis: 0, s, n };
      neck.add(d);
      dots.push(d);
    }
  });

  // ---------- piano ----------
  const piano = buildPiano({ startMidi: 48, endMidi: 71, whiteW: 0.5, whiteL: 2.2, labels: 'solfege' });
  piano.group.position.set(0, 0, 2.3);
  scene.add(piano.group);

  // ---------- seleção ----------
  let selPc = null;
  let exact = null;
  let showAll = false;

  const chipsWrap = card.querySelector('[data-chips]');
  const chips = [];
  for (let pc = 0; pc < 12; pc++) {
    const b = document.createElement('button');
    b.textContent = name(pc);
    if (!isNatural(pc)) b.classList.add('acc');
    b.addEventListener('click', () => select(pc, null, true));
    chipsWrap.appendChild(b);
    chips.push(b);
  }
  card.querySelector('[data-showall]').addEventListener('change', (e) => (showAll = e.target.checked));

  function select(pc, midi, play) {
    selPc = pc;
    exact = midi;
    chips.forEach((b, i) => b.setAttribute('aria-pressed', String(i === pc)));
    piano.clearGlow();
    let p = 0;
    for (const k of piano.meshes) {
      if (k.userData.pc !== pc) continue;
      p++;
      piano.setGlow(k.userData.midi, k.userData.midi === midi ? AMBER : midi == null ? AMBER : TEAL, 0.9);
    }
    const g = dots.filter((d) => d.userData.pc === pc).length;
    readout.textContent = t('instrumentos.count', { name: fullName(pc), g, p });
    if (play) {
      claimAudio('instruments', () => {});
      playTone(midiToFreq(midi ?? 60 + pc), { timbre: 'piano', duration: 0.8, gain: 0.26 });
    }
  }

  stage.onClick(dots, (hit) => {
    const d = hit.object.userData.midi != null ? hit.object : hit.object.parent;
    const { midi, pc } = d.userData;
    select(pc, midi, false);
    claimAudio('instruments', () => {});
    playTone(midiToFreq(midi), { timbre: 'violao', duration: 1.4, gain: 0.32 });
    d.userData.pop = 1;
  });
  stage.onClick(piano.meshes, (hit) => {
    const k = hit.object.userData.midi != null ? hit.object : hit.object.parent;
    const { midi, pc } = k.userData;
    piano.press(midi);
    select(pc, midi, false);
    claimAudio('instruments', () => {});
    playTone(midiToFreq(midi), { timbre: 'piano', duration: 0.9, gain: 0.28 });
  });
  stage.hoverCursor(() => [...dots, ...piano.meshes]);

  // ---------- animação ----------
  stage.onUpdate((dt, tt) => {
    piano.update(dt);
    for (const d of dots) {
      const u = d.userData;
      let target = 0;
      let color = NEUTRAL;
      if (selPc != null && u.pc === selPc) {
        target = 1;
        color = exact == null || u.midi === exact ? AMBER : TEAL;
      } else if (showAll) {
        target = 0.75;
      }
      u.vis = damp(u.vis, target, 10, dt);
      u.pop = damp(u.pop ?? 0, 0, 6, dt);
      d.material.color.lerp(color, 1 - Math.exp(-10 * dt));
      d.material.opacity = u.vis;
      u.lab.material.opacity = u.vis;
      const pulse = target === 1 ? 1 + Math.sin(tt * 4 + u.n * 0.3) * 0.05 : 1;
      d.scale.setScalar((0.6 + 0.4 * u.vis) * pulse * (1 + u.pop * 0.5));
    }
  });

  readout.textContent = t('instrumentos.pick');
  return { stage };
}
