import * as THREE from 'three';
import { Stage, damp } from '../lib/stage.js';
import { playTone, claimAudio, TIMBRES } from '../lib/audio.js';
import { makeSprite } from '../lib/label.js';
import { name } from '../lib/notes.js';
import { t } from '../lib/i18n.js';

const NH = 12; // harmônicos exibidos
const N = 480; // amostras da onda
const XW = 5.2; // meia largura da onda
const PERIODS = 3;
const WAVE_Y = 1.45;
const WAVE_A = 1.05;
const BAR_Z = -2.6;
const BAR_Y = -2.5;
const BAR_H = 2.1;
const ORDER = ['diapasao', 'clarineta', 'trompete', 'violao', 'flauta'];
const FREQ = 220; // Lá 3

export default function init(card) {
  const stage = new Stage(card.querySelector('[data-stage]'), {
    position: [0, 2.2, 12.5],
    target: [0, -0.1, -0.8],
    maxPolar: 1.6,
  });
  const { scene } = stage;
  const readout = card.querySelector('[data-readout]');

  const amps = new Float32Array(NH); // atual (animado)
  const target = new Float32Array(NH);
  let current = 'diapasao';

  // ---------- onda ----------
  const ribbonGeo = new THREE.BufferGeometry();
  const rPos = new Float32Array(N * 2 * 3);
  const idx = [];
  for (let i = 0; i < N - 1; i++) {
    const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
    idx.push(a, b, c, b, d, c);
  }
  ribbonGeo.setIndex(idx);
  ribbonGeo.setAttribute('position', new THREE.BufferAttribute(rPos, 3));
  const ribbon = new THREE.Mesh(
    ribbonGeo,
    new THREE.MeshStandardMaterial({ color: 0xf2b84b, emissive: 0xf2b84b, emissiveIntensity: 0.55, side: THREE.DoubleSide, roughness: 0.4 }),
  );
  scene.add(ribbon);

  // área sob a curva
  const fillGeo = new THREE.BufferGeometry();
  const fPos = new Float32Array(N * 2 * 3);
  fillGeo.setIndex(idx);
  fillGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
  const fill = new THREE.Mesh(
    fillGeo,
    new THREE.MeshBasicMaterial({ color: 0xf2b84b, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false }),
  );
  scene.add(fill);

  // eixo
  const axis = new THREE.Mesh(
    new THREE.BoxGeometry(XW * 2 + 0.4, 0.015, 0.015),
    new THREE.MeshBasicMaterial({ color: 0x4a5368 }),
  );
  axis.position.y = WAVE_Y;
  scene.add(axis);

  // senoide de referência (fantasma)
  const ghostPts = [];
  for (let i = 0; i < N; i++) {
    const x = -XW + (i / (N - 1)) * XW * 2;
    const p = (i / (N - 1)) * PERIODS;
    ghostPts.push(new THREE.Vector3(x, WAVE_Y + Math.sin(p * Math.PI * 2) * WAVE_A, -0.05));
  }
  const ghost = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(ghostPts),
    new THREE.LineDashedMaterial({ color: 0x5ad1c4, dashSize: 0.08, gapSize: 0.08, transparent: true, opacity: 0.45 }),
  );
  ghost.computeLineDistances();
  scene.add(ghost);

  // faixas de período
  const periodW = (XW * 2) / PERIODS;
  for (let k = 0; k < PERIODS; k++) {
    const band = new THREE.Mesh(
      new THREE.PlaneGeometry(periodW - 0.04, WAVE_A * 2 + 0.7),
      new THREE.MeshBasicMaterial({ color: k % 2 ? 0x5ad1c4 : 0xa58bff, transparent: true, opacity: 0.045, depthWrite: false }),
    );
    band.position.set(-XW + periodW * (k + 0.5), WAVE_Y, -0.3);
    scene.add(band);
  }
  const perLabel = makeSprite(`↔ ${t('timbre.period')}`, 0.32, { color: '#9aa1b2', weight: 500 });
  perLabel.position.set(-XW + periodW * 0.5, WAVE_Y + WAVE_A + 0.55, -0.3);
  scene.add(perLabel);

  // caneta que percorre a onda
  const pen = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  scene.add(pen);
  const penLight = new THREE.PointLight(0xf2b84b, 6, 3);
  pen.add(penLight);

  // ---------- barras dos harmônicos ----------
  const bars = [];
  const barGeo = new THREE.BoxGeometry(0.5, 1, 0.5);
  barGeo.translate(0, 0.5, 0);
  const barsGroup = new THREE.Group();
  scene.add(barsGroup);
  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(NH * 0.72 + 0.4, 0.08, 1.0),
    new THREE.MeshStandardMaterial({ color: 0x1a2030, roughness: 0.8 }),
  );
  plate.position.set(0, BAR_Y - 0.05, BAR_Z);
  scene.add(plate);
  for (let n = 0; n < NH; n++) {
    const c = new THREE.Color().setHSL(0.11 - n * 0.008, 0.85, 0.6 - n * 0.015);
    const m = new THREE.Mesh(barGeo, new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.25, roughness: 0.45 }));
    m.position.set((n - (NH - 1) / 2) * 0.72, BAR_Y, BAR_Z);
    m.userData.n = n;
    // alça invisível maior, para facilitar o arrasto
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.68, BAR_H + 0.4, 0.8), new THREE.MeshBasicMaterial({ visible: false }));
    handle.position.set(m.position.x, BAR_Y + BAR_H / 2, BAR_Z);
    handle.userData.n = n;
    scene.add(m, handle);
    bars.push({ mesh: m, handle });
    const lab = makeSprite(`${n + 1}×`, 0.3, { color: '#9aa1b2', weight: 500 });
    lab.position.set(m.position.x, BAR_Y - 0.32, BAR_Z + 0.55);
    scene.add(lab);
  }

  // ---------- UI ----------
  const names = t('timbre.names');
  const seg = card.querySelector('[data-timbres]');
  const buttons = {};
  for (const key of [...ORDER, 'custom']) {
    const b = document.createElement('button');
    b.textContent = key === 'custom' ? t('timbre.custom') : names[key];
    b.addEventListener('click', () => {
      if (key !== 'custom') select(key);
      listen();
    });
    if (key === 'custom') b.hidden = true;
    seg.appendChild(b);
    buttons[key] = b;
  }

  function select(key) {
    current = key;
    if (key !== 'custom') {
      const h = TIMBRES[key].harmonics;
      const max = Math.max(...h);
      for (let n = 0; n < NH; n++) target[n] = (h[n] ?? 0) / max;
    }
    for (const k in buttons) buttons[k].setAttribute('aria-pressed', String(k === key));
    buttons.custom.hidden = key !== 'custom';
    readout.textContent = `${key === 'custom' ? t('timbre.custom') : names[key]} · ${name(9)} ${FREQ} Hz`;
  }

  function listen() {
    claimAudio('timbre', () => {});
    const timbre = current === 'custom' ? 'flauta' : current;
    const harmonics = Array.from(target);
    if (harmonics.every((a) => a < 0.01)) harmonics[0] = 1;
    playTone(FREQ, { timbre, harmonics, duration: 1.4, gain: 0.3 });
  }
  card.querySelector('[data-act="listen"]').addEventListener('click', listen);

  // ---------- arrastar barras ----------
  const el = stage.renderer.domElement;
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -BAR_Z);
  const hitPt = new THREE.Vector3();
  let dragging = null;
  const handles = bars.map((b) => b.handle);
  const setFromEvent = (e) => {
    stage.pick(e, []); // atualiza o raycaster com o ponteiro
    if (stage._raycaster.ray.intersectPlane(plane, hitPt)) {
      const a = THREE.MathUtils.clamp((hitPt.y - BAR_Y) / BAR_H, 0, 1);
      target[dragging] = a;
      amps[dragging] = a;
    }
  };
  el.addEventListener('pointerdown', (e) => {
    const hit = stage.pick(e, handles);
    if (!hit) return;
    dragging = hit.object.userData.n;
    stage.controls.enabled = false;
    el.setPointerCapture(e.pointerId);
    select('custom');
    setFromEvent(e);
  });
  el.addEventListener('pointermove', (e) => {
    if (dragging != null) setFromEvent(e);
  });
  const end = () => {
    if (dragging == null) return;
    dragging = null;
    stage.controls.enabled = true;
    listen();
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  stage.hoverCursor(handles, (obj, last) => {
    if (last) bars[last.userData.n].mesh.material.emissiveIntensity = 0.25;
    if (obj) bars[obj.userData.n].mesh.material.emissiveIntensity = 0.7;
  });

  // ---------- animação ----------
  const samples = new Float32Array(N);
  stage.onUpdate((dt, tt) => {
    for (let n = 0; n < NH; n++) {
      amps[n] = damp(amps[n], target[n], 7, dt);
      bars[n].mesh.scale.y = Math.max(amps[n], 0.015) * BAR_H;
    }
    let max = 1e-6;
    for (let i = 0; i < N; i++) {
      const p = (i / (N - 1)) * PERIODS;
      let y = 0;
      for (let n = 0; n < NH; n++) if (amps[n] > 0.002) y += amps[n] * Math.sin(Math.PI * 2 * (n + 1) * p);
      samples[i] = y;
      max = Math.max(max, Math.abs(y));
    }
    const s = WAVE_A / max;
    for (let i = 0; i < N; i++) {
      const x = -XW + (i / (N - 1)) * XW * 2;
      const y = WAVE_Y + samples[i] * s;
      rPos.set([x, y + 0.025, -0.14, x, y - 0.025, 0.14], i * 6);
      fPos.set([x, WAVE_Y, 0, x, y, 0], i * 6);
    }
    ribbonGeo.attributes.position.needsUpdate = true;
    ribbonGeo.computeVertexNormals();
    ribbonGeo.computeBoundingSphere();
    fillGeo.attributes.position.needsUpdate = true;
    fillGeo.computeBoundingSphere();

    const u = (tt * 0.18) % 1;
    const i = Math.floor(u * (N - 1));
    pen.position.set(-XW + u * XW * 2, WAVE_Y + samples[i] * s, 0);
  });

  select('diapasao');
  for (let n = 0; n < NH; n++) amps[n] = target[n];
  return { stage };
}
