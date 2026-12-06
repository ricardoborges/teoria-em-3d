import * as THREE from 'three';
import { Stage, damp } from '../lib/stage.js';
import { createDrone, claimAudio, releaseAudio, midiToFreq } from '../lib/audio.js';
import { makeSprite } from '../lib/label.js';
import { name } from '../lib/notes.js';
import { t, lang, LANGS } from '../lib/i18n.js';

/**
 * Altura × intensidade: um painel onde o eixo vertical muda a frequência
 * (grave ↔ agudo) e o horizontal muda só o volume (fraco ↔ forte).
 */
const W = 9;
const H = 5.2;
const LOW = 45; // Lá2
const HIGH = 93; // Lá6
const WAVE_Y = H / 2 + 1.05;
const N = 700;

const midiOf = (y) => LOW + ((y + H / 2) / H) * (HIGH - LOW);
const yOf = (m) => ((m - LOW) / (HIGH - LOW)) * H - H / 2;
const gainOf = (i) => 0.012 + 0.34 * Math.pow(i, 1.7);

export default function init(card) {
  const stage = new Stage(card.querySelector('[data-stage]'), {
    position: [-0.35, 0.8, 11.9],
    target: [-0.35, 0.8, 0],
    controls: false,
  });
  const { scene } = stage;
  const readout = card.querySelector('[data-readout]');
  const fmtHz = new Intl.NumberFormat(LANGS[lang], { maximumFractionDigits: 0 });

  // ---------- painel ----------
  const pad = new THREE.Mesh(
    new THREE.PlaneGeometry(W, H),
    new THREE.MeshBasicMaterial({ color: 0xf3ead4, transparent: true, opacity: 0.92 }),
  );
  scene.add(pad);
  // gradiente: cores das alturas (grave = quente escuro, agudo = claro)
  const border = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.PlaneGeometry(W, H)),
    new THREE.LineBasicMaterial({ color: 0xa8936c }),
  );
  scene.add(border);

  // linhas das notas Lá (oitavas) e rótulos
  const gridMat = new THREE.MeshBasicMaterial({ color: 0xd2c19c });
  for (let m = LOW; m <= HIGH; m += 12) {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(W, 0.012), gridMat);
    line.position.set(0, yOf(m), 0.001);
    scene.add(line);
    const s = makeSprite(`${name(m)}${Math.floor(m / 12) - 1} · ${fmtHz.format(midiToFreq(m))} Hz`, 0.3, {
      color: '#8a7556',
      weight: 500,
    });
    s.position.set(-W / 2 - 1.15, yOf(m), 0);
    scene.add(s);
  }
  for (let k = 1; k < 4; k++) {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(0.012, H), gridMat);
    line.position.set(-W / 2 + (k * W) / 4, 0, 0.001);
    scene.add(line);
  }

  // eixos com setas
  const axisMat = new THREE.MeshBasicMaterial({ color: 0x5a4630 });
  const arrow = (x, y, rot) => {
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.24, 12), axisMat);
    c.position.set(x, y, 0.01);
    c.rotation.z = rot;
    scene.add(c);
  };
  arrow(-W / 2, H / 2 + 0.12, 0);
  arrow(W / 2 + 0.12, -H / 2, -Math.PI / 2);
  const lbl = (txt, x, y, color = '#4a3826') => {
    const s = makeSprite(txt, 0.36, { color, weight: 600 });
    s.position.set(x, y, 0.02);
    scene.add(s);
    return s;
  };
  lbl(t('conceitos.pv.high'), -W / 2 + 0.1, H / 2 + 0.42, '#23695f');
  lbl(t('conceitos.pv.low'), -W / 2 + 0.1, -H / 2 - 0.3, '#a8521f');
  lbl(t('conceitos.pv.soft'), -W / 2 + 0.75, -H / 2 - 0.62);
  lbl(t('conceitos.pv.loud'), W / 2 - 0.55, -H / 2 - 0.62);
  lbl(t('conceitos.pv.axisPitch'), -W / 2 - 1.15, H / 2 + 0.42, '#6b5539');
  lbl(t('conceitos.pv.axisVol'), 0, -H / 2 - 0.62, '#6b5539');

  // ---------- onda ----------
  const waveFrame = new THREE.Mesh(
    new THREE.PlaneGeometry(W, 1.5),
    new THREE.MeshBasicMaterial({ color: 0xe9dcbc, transparent: true, opacity: 0.9 }),
  );
  waveFrame.position.set(0, WAVE_Y, -0.01);
  scene.add(waveFrame);
  const wavePos = new Float32Array(N * 2 * 3);
  const waveIdx = [];
  for (let i = 0; i < N - 1; i++) {
    const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
    waveIdx.push(a, b, c, b, d, c);
  }
  const waveGeo = new THREE.BufferGeometry();
  waveGeo.setAttribute('position', new THREE.BufferAttribute(wavePos, 3));
  waveGeo.setIndex(waveIdx);
  const waveMat = new THREE.MeshBasicMaterial({ color: 0xc8861f, toneMapped: false, side: THREE.DoubleSide });
  const wave = new THREE.Mesh(waveGeo, waveMat);
  wave.position.y = WAVE_Y;
  scene.add(wave);
  const waveLbl = makeSprite(' ', 0.3, { color: '#6b5539', weight: 500 });
  waveLbl.position.set(W / 2 - 1.7, WAVE_Y - 0.56, 0.02);
  scene.add(waveLbl);

  // ---------- marcador ----------
  const orbColor = new THREE.Color();
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 32, 20),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.6, roughness: 0.3 }),
  );
  orb.position.z = 0.2;
  scene.add(orb);
  const rings = [0, 1, 2].map((k) => {
    const r = new THREE.Mesh(
      new THREE.RingGeometry(0.24, 0.27, 48),
      new THREE.MeshBasicMaterial({ color: 0xc8861f, transparent: true, opacity: 0, toneMapped: false }),
    );
    r.position.z = 0.15;
    r.userData.phase = k / 3;
    scene.add(r);
    return r;
  });
  const guideMat = new THREE.MeshBasicMaterial({ color: 0x3b2a1a, transparent: true, opacity: 0.18 });
  const hGuide = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.02), guideMat);
  const vGuide = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 1), guideMat);
  scene.add(hGuide, vGuide);
  const noteTag = makeSprite(' ', 0.36, { color: '#fbf4e2', bg: '#c8861f', weight: 700 });
  const volTag = makeSprite(' ', 0.32, { color: '#fbf4e2', bg: '#4a3826', weight: 700 });
  scene.add(noteTag, volTag);

  // estado: intensidade 0..1, altura em midi (contínuo)
  const state = { i: 0.5, m: 69 };
  const shown = { x: 0, y: 0 };
  let drone = null;
  let anim = null;
  const playBtn = card.querySelector('[data-act="play"]');

  const freq = () => midiToFreq(state.m);
  function stop() {
    drone?.stop();
    drone = null;
    anim = null;
    playBtn.textContent = t('common.play');
    releaseAudio('pitchvol');
  }
  function start() {
    if (drone) return;
    claimAudio('pitchvol', stop);
    drone = createDrone(freq(), gainOf(state.i));
    playBtn.textContent = t('common.stop');
  }
  playBtn.addEventListener('click', () => (drone ? stop() : start()));
  stage.onHide = () => drone && stop();

  function apply() {
    drone?.setFreq(freq());
    drone?.setGain(gainOf(state.i));
    const r = Math.round(state.m);
    const alt = state.m < 57 ? t('conceitos.pv.lowWord') : state.m > 79 ? t('conceitos.pv.highWord') : t('conceitos.pv.midWord');
    const vol = state.i < 0.33 ? t('conceitos.pv.softWord') : state.i > 0.7 ? t('conceitos.pv.loudWord') : t('conceitos.pv.midVol');
    readout.textContent = t('conceitos.pv.readout', {
      note: `${name(r)}${Math.floor(r / 12) - 1}`,
      hz: fmtHz.format(freq()),
      alt,
      vol: Math.round(state.i * 100),
      volw: vol,
    });
    noteTag.userData.setText(`${name(r)}${Math.floor(r / 12) - 1}`);
    volTag.userData.setText(`${Math.round(state.i * 100)}%`);
    waveLbl.userData.setText(t('conceitos.pv.waveLbl', { hz: fmtHz.format(freq()) }));
  }

  // ---------- arrastar ----------
  const el = stage.renderer.domElement;
  let dragging = false;
  function setFromEvent(e) {
    const hit = stage.pick(e, [pad], false);
    if (!hit) return;
    state.i = THREE.MathUtils.clamp((hit.point.x + W / 2) / W, 0, 1);
    state.m = THREE.MathUtils.clamp(midiOf(hit.point.y), LOW, HIGH);
    apply();
  }
  el.addEventListener('pointerdown', (e) => {
    if (!stage.pick(e, [pad], false)) return;
    dragging = true;
    anim = null;
    el.setPointerCapture(e.pointerId);
    start();
    setFromEvent(e);
  });
  el.addEventListener('pointermove', (e) => {
    if (dragging) setFromEvent(e);
    else el.style.cursor = stage.pick(e, [pad], false) ? 'crosshair' : 'default';
  });
  el.addEventListener('pointerup', () => (dragging = false));
  el.addEventListener('pointercancel', () => (dragging = false));

  // demonstrações: só uma das grandezas muda
  card.querySelector('[data-act="onlyvol"]').addEventListener('click', () => {
    start();
    state.m = 69;
    anim = { kind: 'vol', t: 0 };
  });
  card.querySelector('[data-act="onlypitch"]').addEventListener('click', () => {
    start();
    state.i = 0.55;
    anim = { kind: 'pitch', t: 0 };
  });

  // ---------- animação ----------
  stage.onUpdate((dt, tt) => {
    if (anim) {
      anim.t += dt;
      const p = 0.5 - 0.5 * Math.cos((anim.t / 4) * Math.PI * 2); // vai e volta em 4 s
      if (anim.kind === 'vol') state.i = 0.08 + p * 0.9;
      else state.m = 52 + p * 34;
      apply();
      if (anim.t >= 8) {
        anim = null;
      }
    }

    const tx = -W / 2 + state.i * W;
    const ty = yOf(state.m);
    shown.x = damp(shown.x, tx, 18, dt);
    shown.y = damp(shown.y, ty, 18, dt);
    orb.position.x = shown.x;
    orb.position.y = shown.y;
    const hue = 0.07 + ((state.m - LOW) / (HIGH - LOW)) * 0.42;
    orbColor.setHSL(hue, 0.75, 0.62);
    orb.material.color.copy(orbColor);
    orb.material.emissive.copy(orbColor);
    orb.scale.setScalar(0.8 + state.i * 0.7);

    // anéis: tamanho = intensidade, ritmo = altura
    const speed = 0.4 + ((state.m - LOW) / (HIGH - LOW)) * 2.2;
    for (const r of rings) {
      const ph = (tt * speed + r.userData.phase) % 1;
      r.position.set(shown.x, shown.y, 0.15);
      r.scale.setScalar(1 + ph * (1.5 + state.i * 4));
      r.material.color.copy(orbColor);
      r.material.opacity = (drone ? 0.55 : 0.18) * (1 - ph) * (0.3 + state.i);
    }

    // guias até os eixos
    hGuide.scale.x = shown.x + W / 2;
    hGuide.position.set((shown.x - W / 2) / 2, shown.y, 0.01);
    vGuide.scale.y = shown.y + H / 2;
    vGuide.position.set(shown.x, (shown.y - H / 2) / 2, 0.01);
    noteTag.position.set(-W / 2 + 0.5, shown.y + 0.3, 0.05);
    volTag.position.set(shown.x, -H / 2 + 0.3, 0.05);

    // onda: ciclos ∝ frequência, altura ∝ intensidade
    const cycles = 1.5 * Math.pow(2, (state.m - LOW) / 12);
    const amp = 0.06 + state.i * 0.6;
    const ph = tt * (drone ? 3 : 0.6);
    for (let k = 0; k < N; k++) {
      const u = k / (N - 1);
      const x = -W / 2 + u * W;
      const y = Math.sin(u * cycles * Math.PI * 2 - ph) * amp;
      wavePos.set([x, y + 0.022, 0, x, y - 0.022, 0], k * 6);
    }
    waveGeo.attributes.position.needsUpdate = true;
    waveMat.color.copy(orbColor);
  });

  apply();
  readout.textContent = t('conceitos.pv.hint');
  return { stage };
}
