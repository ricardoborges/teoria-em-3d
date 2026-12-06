import * as THREE from 'three';
import { Stage, damp } from '../lib/stage.js';
import { playTone, click, StepClock, claimAudio, releaseAudio, midiToFreq } from '../lib/audio.js';
import { makeSprite } from '../lib/label.js';
import { name, pcOf } from '../lib/notes.js';
import { t } from '../lib/i18n.js';
import { CHORDS, MELODY, BPM } from './song.js';

const STEPS = MELODY.length; // 32
const DX = 0.31;
const DY = 0.21;
const LOW = 55, HIGH = 79; // faixa de alturas mostrada
const MID = 67;
const xOf = (s) => (s - (STEPS - 1) / 2) * DX;
const yOf = (m) => (m - MID) * DY;
const BOTTOM = yOf(LOW) - 0.35;
const TOP = yOf(HIGH) + 0.25;
const TEAL = new THREE.Color('#5ad1c4');
const AMBER = new THREE.Color('#f2b84b');

export default function init(card) {
  const stage = new Stage(card.querySelector('[data-stage]'), {
    position: [1.3, 0.8, 11.6],
    target: [0, 0.05, 0],
    minPolar: 1.0,
    maxPolar: 1.9,
  });
  const { scene } = stage;
  const readout = card.querySelector('[data-readout]');

  // ---------- eixos ----------
  const axisMat = new THREE.MeshBasicMaterial({ color: 0x8b93a6 });
  const xEnd = xOf(STEPS - 1) + 0.6, xStart = xOf(0) - 0.45;
  const tAxis = new THREE.Mesh(new THREE.BoxGeometry(xEnd - xStart, 0.02, 0.02), axisMat);
  tAxis.position.set((xStart + xEnd) / 2, BOTTOM, 0);
  const tArrow = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 12), axisMat);
  tArrow.rotation.z = -Math.PI / 2;
  tArrow.position.set(xEnd, BOTTOM, 0);
  const pAxis = new THREE.Mesh(new THREE.BoxGeometry(0.02, TOP - BOTTOM, 0.02), axisMat);
  pAxis.position.set(xStart, (TOP + BOTTOM) / 2, 0);
  const pArrow = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 12), axisMat);
  pArrow.position.set(xStart, TOP, 0);
  scene.add(tAxis, tArrow, pAxis, pArrow);
  const lblT = makeSprite(t('musica.math.axisT'), 0.36, { color: '#9aa1b2', weight: 500 });
  lblT.position.set(xEnd - 0.5, BOTTOM - 0.55, 0);
  const lblP = makeSprite(t('musica.math.axisP'), 0.36, { color: '#9aa1b2', weight: 500 });
  lblP.position.set(xStart - 0.2, TOP + 0.45, 0);
  scene.add(lblT, lblP);

  // nomes das notas Dó no eixo vertical, como referência
  for (const m of [60, 72]) {
    const s = makeSprite(`${name(m)}${Math.floor(m / 12) - 1}`, 0.3, { color: '#7d8597', weight: 500 });
    s.position.set(xStart - 0.55, yOf(m), 0);
    scene.add(s);
  }

  // ---------- ritmo: grade de tempos ----------
  const ticks = [];
  for (let s = 0; s < STEPS; s += 2) {
    const bar = s % 8 === 0;
    const mat = new THREE.MeshBasicMaterial({ color: bar ? 0x6b7489 : 0x3a4357, transparent: true, opacity: 1 });
    const line = new THREE.Mesh(new THREE.PlaneGeometry(bar ? 0.025 : 0.012, TOP - BOTTOM), mat);
    line.position.set(xOf(s) - DX / 2, (TOP + BOTTOM) / 2, -0.12);
    scene.add(line);
    const tick = new THREE.Mesh(
      new THREE.SphereGeometry(bar ? 0.075 : 0.05, 12, 8),
      new THREE.MeshBasicMaterial({ color: 0xf2d14b, toneMapped: false }),
    );
    tick.position.set(xOf(s), BOTTOM, 0.02);
    scene.add(tick);
    ticks.push({ s, tick, line, pulse: 0 });
  }

  // ---------- harmonia: faixas H(t) ----------
  const bands = CHORDS.map((ch, b) => {
    const group = new THREE.Group();
    const color = new THREE.Color(ch.color);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.22, depthWrite: false, toneMapped: false });
    const w = 8 * DX - 0.06;
    const cx = xOf(b * 8 + 3.5);
    for (let m = LOW; m <= HIGH; m++) {
      if (!ch.pcs.includes(pcOf(m))) continue;
      const lane = new THREE.Mesh(new THREE.PlaneGeometry(w, DY * 0.78), mat);
      lane.position.set(cx, yOf(m), -0.08);
      group.add(lane);
    }
    const label = makeSprite(`H(t) = ${ch.name}`, 0.42, { color: ch.color, weight: 600 });
    label.position.set(cx, TOP + 0.12, 0);
    group.add(label);
    scene.add(group);
    return { group, mat, label, glow: 0 };
  });

  // ---------- melodia: pontos m(t) ----------
  const points = [];
  const linePts = [];
  MELODY.forEach((m, s) => {
    if (m == null) return;
    const ch = CHORDS[Math.floor(s / 8)];
    const inside = ch.pcs.includes(pcOf(m));
    const color = inside ? TEAL : AMBER;
    const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.35, roughness: 0.3 });
    const dot = new THREE.Mesh(new THREE.SphereGeometry(inside ? 0.12 : 0.14, 20, 14), mat);
    dot.position.set(xOf(s), yOf(m), 0.05);
    dot.userData = { s, m, inside, pop: 0, mat };
    scene.add(dot);
    points.push(dot);
    linePts.push(dot.position.clone());
    if (!inside) {
      // anel destacando a nota de passagem
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.22, 0.018, 8, 32),
        new THREE.MeshBasicMaterial({ color: AMBER, toneMapped: false }),
      );
      ring.position.copy(dot.position);
      scene.add(ring);
      dot.userData.ring = ring;
    }
  });
  const path = new THREE.CurvePath();
  for (let i = 0; i < linePts.length - 1; i++) path.add(new THREE.LineCurve3(linePts[i], linePts[i + 1]));
  const pathMat = new THREE.MeshBasicMaterial({ color: 0xff9f6b, transparent: true, opacity: 0.55, toneMapped: false });
  const melodyLine = new THREE.Mesh(new THREE.TubeGeometry(path, 400, 0.018, 6), pathMat);
  scene.add(melodyLine);

  // cabeçote de leitura (o instante t atual)
  const head = new THREE.Mesh(
    new THREE.PlaneGeometry(DX * 0.9, TOP - BOTTOM),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }),
  );
  head.position.set(xOf(0), (TOP + BOTTOM) / 2, -0.1);
  scene.add(head);
  let headStep = 0;

  // ---------- estado / áudio ----------
  const layers = { melody: true, harmony: true, rhythm: true };
  let playing = false;
  const setName = (ch) => ch.pcs.map((pc) => name(pc)).join(', ');

  const clockSeq = new StepClock({
    bpm: BPM,
    stepsPerBeat: 2,
    steps: STEPS,
    onStep: (step, when) => {
      const dur = clockSeq.stepDur;
      if (layers.harmony && step % 8 === 0) {
        for (const n of CHORDS[step / 8].notes) playTone(midiToFreq(n), { timbre: 'pad', when, duration: dur * 7.5, gain: 0.07 });
      }
      if (layers.melody && MELODY[step] != null) {
        playTone(midiToFreq(MELODY[step]), { timbre: 'flauta', when, duration: dur * 0.9, gain: 0.2 });
      }
      if (layers.rhythm && step % 2 === 0) click(when, step % 8 === 0);
    },
    onVisual: (step) => {
      headStep = step;
      if (step % 2 === 0) {
        const tk = ticks.find((x) => x.s === step);
        if (tk && layers.rhythm) tk.pulse = 1;
      }
      if (step % 8 === 0 && layers.harmony) bands[step / 8].glow = 1;
      const m = MELODY[step];
      if (m != null) {
        const ch = CHORDS[Math.floor(step / 8)];
        const dot = points.find((p) => p.userData.s === step);
        if (layers.melody) dot.userData.pop = 1;
        const key = dot.userData.inside ? 'musica.math.readIn' : 'musica.math.readOut';
        readout.textContent = t(key, { n: step + 1, note: name(m), set: setName(ch) });
      }
    },
  });

  const playBtn = card.querySelector('[data-act="play"]');
  function stop() {
    playing = false;
    clockSeq.stop();
    playBtn.textContent = t('common.play');
    releaseAudio('graph');
  }
  playBtn.addEventListener('click', () => {
    if (playing) return stop();
    claimAudio('graph', stop);
    playing = true;
    clockSeq.start();
    playBtn.textContent = t('common.stop');
  });
  card.querySelectorAll('[data-layer]').forEach((b) =>
    b.addEventListener('click', () => {
      const k = b.dataset.layer;
      layers[k] = !layers[k];
      b.setAttribute('aria-pressed', String(layers[k]));
    }),
  );
  stage.onHide = () => playing && stop();

  // clicar num ponto toca a nota e explica
  stage.onClick(points, (hit) => {
    const { s, m } = hit.object.userData;
    const ch = CHORDS[Math.floor(s / 8)];
    claimAudio('graph', stop);
    playTone(midiToFreq(m), { timbre: 'flauta', duration: 0.6, gain: 0.22 });
    hit.object.userData.pop = 1;
    const key = hit.object.userData.inside ? 'musica.math.readIn' : 'musica.math.readOut';
    readout.textContent = t(key, { n: s + 1, note: name(m), set: setName(ch) });
  });
  stage.hoverCursor(points);

  // ---------- animação ----------
  stage.onUpdate((dt, tt) => {
    head.position.x = damp(head.position.x, xOf(headStep), 30, dt);
    head.material.opacity = damp(head.material.opacity, playing ? 0.06 : 0, 6, dt);

    for (const tk of ticks) {
      tk.pulse = damp(tk.pulse, 0, 6, dt);
      tk.tick.scale.setScalar(1 + tk.pulse * 1.4);
      const vis = layers.rhythm ? 1 : 0.15;
      tk.tick.material.opacity = vis;
      tk.tick.material.transparent = true;
      tk.line.material.opacity = layers.rhythm ? 0.9 : 0.15;
    }
    for (const b of bands) {
      b.glow = damp(b.glow, 0, 1.4, dt);
      const vis = layers.harmony ? 1 : 0.08;
      b.mat.opacity = (0.2 + b.glow * 0.25) * vis;
      b.label.material.opacity = vis;
    }
    const mvis = layers.melody ? 1 : 0.12;
    pathMat.opacity = 0.55 * mvis;
    for (const p of points) {
      const u = p.userData;
      u.pop = damp(u.pop, 0, 5, dt);
      p.scale.setScalar(1 + u.pop * 0.9);
      u.mat.emissiveIntensity = 0.35 + u.pop * 1.4;
      u.mat.transparent = true;
      u.mat.opacity = mvis;
      if (u.ring) {
        u.ring.rotation.z = tt;
        u.ring.material.transparent = true;
        u.ring.material.opacity = mvis * (0.6 + Math.sin(tt * 4) * 0.3);
      }
    }
  });

  readout.textContent = t('common.soundHint');
  return { stage };
}
