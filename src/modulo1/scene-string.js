import * as THREE from 'three';
import { Stage, damp } from '../lib/stage.js';
import { playTone, claimAudio, midiToFreq } from '../lib/audio.js';
import { makeSprite } from '../lib/label.js';
import { name, altName } from '../lib/notes.js';
import { t } from '../lib/i18n.js';

const NATURALS = [0, 2, 4, 5, 7, 9, 11];
const L = 5; // comprimento da corda

export default function init(card) {
  const stage = new Stage(card.querySelector('[data-stage]'), {
    position: [-0.6, 3.6, 12.5],
    target: [0.9, -0.2, 0],
    maxPolar: 1.5,
  });
  const { scene } = stage;
  const readout = card.querySelector('[data-readout]');

  // ---------- corda (eixo Z) ----------
  const STRING_X = -3.6;
  const strGeo = new THREE.CylinderGeometry(0.035, 0.035, L, 8, 120);
  strGeo.rotateX(Math.PI / 2);
  const strBase = strGeo.attributes.position.array.slice();
  const strMat = new THREE.MeshStandardMaterial({ color: 0xe8d7b0, metalness: 0.8, roughness: 0.25, emissive: new THREE.Color(0) });
  const string = new THREE.Mesh(strGeo, strMat);
  string.position.x = STRING_X;
  scene.add(string);

  // cavaletes
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x3a281c, roughness: 0.7 });
  for (const z of [-L / 2, L / 2]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.2), woodMat);
    b.position.set(STRING_X, -0.25, z);
    scene.add(b);
  }
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.15, L + 0.6), woodMat);
  board.position.set(STRING_X, -0.55, 0);
  scene.add(board);

  // ---------- ar (partículas) ----------
  const NX = 46, NY = 9, NZ = 9;
  const X0 = -2.9, X1 = 5.2;
  const count = NX * NY * NZ;
  const airGeo = new THREE.BufferGeometry();
  const airBase = new Float32Array(count * 3);
  const airPos = new Float32Array(count * 3);
  const airCol = new Float32Array(count * 3);
  let i = 0;
  for (let ix = 0; ix < NX; ix++)
    for (let iy = 0; iy < NY; iy++)
      for (let iz = 0; iz < NZ; iz++) {
        const jitter = () => (Math.random() - 0.5) * 0.12;
        airBase[i * 3] = X0 + (ix / (NX - 1)) * (X1 - X0) + jitter();
        airBase[i * 3 + 1] = -1.3 + (iy / (NY - 1)) * 2.6 + jitter();
        airBase[i * 3 + 2] = -2.2 + (iz / (NZ - 1)) * 4.4 + jitter();
        i++;
      }
  airPos.set(airBase);
  airGeo.setAttribute('position', new THREE.BufferAttribute(airPos, 3));
  airGeo.setAttribute('color', new THREE.BufferAttribute(airCol, 3));
  const dot = document.createElement('canvas');
  dot.width = dot.height = 64;
  const g = dot.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.4, 'rgba(255,255,255,0.8)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  const air = new THREE.Points(
    airGeo,
    new THREE.PointsMaterial({
      size: 0.14, map: new THREE.CanvasTexture(dot), vertexColors: true, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  scene.add(air);

  // ouvido
  const ear = makeSprite('👂', 1.1, { font: 'system-ui, "Segoe UI Emoji", "Apple Color Emoji", sans-serif', weight: 400 });
  ear.position.set(X1 + 0.9, 0.1, 0);
  const earBase = ear.scale.clone();
  scene.add(ear);
  const earLabel = makeSprite(t('notas.ear'), 0.3, { color: '#9aa1b2', weight: 500 });
  earLabel.position.set(X1 + 0.9, -0.85, 0);
  scene.add(earLabel);
  const noteSprite = makeSprite(' ', 0.55, { color: '#1a1205', bg: '#f2b84b', weight: 700, padding: 0.45 });
  noteSprite.position.set(X1 + 0.9, 1.3, 0);
  noteSprite.material.opacity = 0;
  scene.add(noteSprite);

  // ---------- estado ----------
  let amp = 0; // amplitude atual (0..1)
  let freq = 261.63;
  let visF = 1.2; // frequência visual (Hz) — muito mais lenta que a real
  let phase = 0;
  let octave = 4;
  let lastPc = 0;
  const SPEED = 3.2; // velocidade visual da onda
  const cA = new THREE.Color('#f2b84b');
  const cB = new THREE.Color('#4f8fc9');
  const tmp = new THREE.Color();

  // botões das notas
  const btnWrap = card.querySelector('[data-notes]');
  const btns = NATURALS.map((pc) => {
    const b = document.createElement('button');
    b.innerHTML = `${name(pc)}<small>${altName(pc)}</small>`;
    b.addEventListener('click', () => playPc(pc));
    btnWrap.appendChild(b);
    return b;
  });
  card.querySelectorAll('[data-oct]').forEach((b) =>
    b.addEventListener('click', () => {
      octave = Number(b.dataset.oct);
      card.querySelectorAll('[data-oct]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      playPc(lastPc);
    }),
  );

  function playPc(pc) {
    lastPc = pc;
    const midi = 12 * (octave + 1) + pc;
    freq = midiToFreq(midi);
    visF = 0.7 + Math.log2(freq / 110) * 0.85;
    amp = 1;
    claimAudio('string', () => {});
    playTone(freq, { timbre: 'violao', duration: 2.2, gain: 0.32 });
    btns.forEach((b, k) => b.classList.toggle('on', NATURALS[k] === pc));
    const label = `${name(pc)} (${altName(pc)})`;
    readout.innerHTML = t('notas.readout', { name: label, freq: freq.toFixed(1) });
    noteSprite.userData.setText(name(pc));
    noteSprite.userData.shown = 0;
    noteSprite.userData.delay = (X1 - STRING_X) / SPEED; // chega ao ouvido depois de viajar
  }

  stage.onClick([string], () => playPc(lastPc));
  stage.hoverCursor([string]);

  // ---------- animação ----------
  const sp = strGeo.attributes.position;
  const ap = airGeo.attributes.position;
  const ac = airGeo.attributes.color;
  let sinceStart = 99;
  stage.onUpdate((dt) => {
    amp = damp(amp, 0, 0.9, dt);
    phase += dt * visF * Math.PI * 2;
    sinceStart = amp > 0.98 ? 0 : sinceStart + dt;

    // onda estacionária na corda (modo fundamental)
    const disp = Math.cos(phase) * amp * 0.45;
    for (let k = 0; k < sp.count; k++) {
      const z = strBase[k * 3 + 2];
      sp.array[k * 3] = strBase[k * 3] + Math.sin((Math.PI * (z + L / 2)) / L) * disp;
    }
    sp.needsUpdate = true;
    strMat.emissive.copy(cA).multiplyScalar(amp * 0.6);

    // onda longitudinal no ar: viaja a partir da corda
    const k = (Math.PI * 2 * visF) / SPEED;
    for (let n = 0; n < count; n++) {
      const bx = airBase[n * 3];
      const dist = bx - STRING_X;
      const t0 = dist / SPEED; // tempo para a frente de onda chegar
      // a amplitude local acompanha o "passado" da corda (decaimento)
      const local = sinceStart > t0 ? amp * Math.exp(0.9 * t0) : 0;
      const a = Math.min(local, 1);
      const arg = phase - k * dist;
      ap.array[n * 3] = bx + Math.sin(arg) * a * 0.22;
      // compressão ≈ -derivada do deslocamento
      const comp = -Math.cos(arg) * a;
      tmp.copy(cB).lerp(cA, Math.max(0, comp)).multiplyScalar(0.9 + Math.max(0, comp) * 0.9 - Math.max(0, -comp) * 0.45);
      ac.array[n * 3] = tmp.r;
      ac.array[n * 3 + 1] = tmp.g;
      ac.array[n * 3 + 2] = tmp.b;
    }
    ap.needsUpdate = true;
    ac.needsUpdate = true;

    // rótulo da nota aparece quando a onda chega ao ouvido
    const u = noteSprite.userData;
    if (u.delay != null) {
      u.delay -= dt;
      const show = u.delay <= 0 && amp > 0.08;
      noteSprite.material.opacity = damp(noteSprite.material.opacity, show ? 1 : 0, 6, dt);
      ear.scale.copy(earBase).multiplyScalar(1 + (show ? Math.max(0, Math.sin(phase)) * amp * 0.1 : 0));
    }
  });

  // estado inicial
  readout.textContent = t('common.soundHint');
  for (let n = 0; n < count; n++) {
    ac.array[n * 3] = cB.r * 0.9;
    ac.array[n * 3 + 1] = cB.g * 0.9;
    ac.array[n * 3 + 2] = cB.b * 0.9;
  }

  return { stage, playPc };
}
