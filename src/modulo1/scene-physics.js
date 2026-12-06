import * as THREE from 'three';
import { Stage, damp } from '../lib/stage.js';
import { createDrone, claimAudio, releaseAudio } from '../lib/audio.js';
import { makeSprite } from '../lib/label.js';
import { name } from '../lib/notes.js';
import { t, lang, LANGS } from '../lib/i18n.js';

const V_SOUND = 343; // m/s no ar
const S = 2.2; // unidades de cena por metro (régua em escala real)
const METERS = 4;
const X0 = -4.2;
const X1 = X0 + METERS * S;
const GRAPH_Y = 1.45;
const V_VIS = 1.4; // velocidade visual da onda (a real seria rápida demais para ver)

const fmt = (n, d) => new Intl.NumberFormat(LANGS[lang], { maximumFractionDigits: d, minimumFractionDigits: d }).format(n);

/** Nota mais próxima de uma frequência: "Lá4" ou "≈ Lá4 (+12¢)". */
function nearestNote(f) {
  const m = 69 + 12 * Math.log2(f / 440);
  const r = Math.round(m);
  const cents = Math.round((m - r) * 100);
  const label = `${name(r)}${Math.floor(r / 12) - 1}`;
  if (Math.abs(cents) < 3) return label;
  return `≈ ${label} (${cents > 0 ? '+' : '−'}${Math.abs(cents)}¢)`;
}

export default function init(card) {
  const stage = new Stage(card.querySelector('[data-stage]'), {
    position: [0.2, 1.6, 10.9],
    target: [0.2, 0.1, 0],
    maxPolar: 1.75,
  });
  const { scene } = stage;
  const readout = card.querySelector('[data-readout]');
  const freqIn = card.querySelector('[data-freq]');
  const ampIn = card.querySelector('[data-amp]');
  const freqOut = card.querySelector('[data-freq-out]');
  const ampOut = card.querySelector('[data-amp-out]');

  let freq = 440;
  let amp = 0.6;
  let ampVis = 0.6;
  let lambdaVis = (V_SOUND / freq) * S; // λ suavizado (para animar transições)
  let phase = 0;

  // ---------- alto-falante ----------
  const speaker = new THREE.Group();
  speaker.position.set(X0 - 0.75, -0.8, 0);
  scene.add(speaker);
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 2.0, 2.0),
    new THREE.MeshStandardMaterial({ color: 0x1c2130, roughness: 0.6 }),
  );
  box.position.x = -0.2;
  speaker.add(box);
  const coneGeo = new THREE.CylinderGeometry(0.75, 0.25, 0.35, 32, 1, true);
  coneGeo.rotateZ(-Math.PI / 2);
  const cone = new THREE.Mesh(
    coneGeo,
    new THREE.MeshStandardMaterial({ color: 0x3a4255, roughness: 0.8, side: THREE.DoubleSide }),
  );
  cone.position.x = 0.3;
  speaker.add(cone);
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xf2b84b, emissive: 0xf2b84b, emissiveIntensity: 0.2 }),
  );
  cap.rotation.z = -Math.PI / 2;
  cap.position.x = 0.15;
  speaker.add(cap);

  // ---------- partículas de ar ----------
  const NX = 110, NY = 8, NZ = 8;
  const count = NX * NY * NZ;
  const base = new Float32Array(count * 3);
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  let i = 0;
  for (let ix = 0; ix < NX; ix++)
    for (let iy = 0; iy < NY; iy++)
      for (let iz = 0; iz < NZ; iz++) {
        const j = () => (Math.random() - 0.5) * 0.05;
        base[i * 3] = X0 + (ix / (NX - 1)) * (X1 - X0) + j();
        base[i * 3 + 1] = -1.55 + (iy / (NY - 1)) * 1.5 + j();
        base[i * 3 + 2] = -0.9 + (iz / (NZ - 1)) * 1.8 + j();
        i++;
      }
  pos.set(base);
  const airGeo = new THREE.BufferGeometry();
  airGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  airGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const dot = document.createElement('canvas');
  dot.width = dot.height = 32;
  const g = dot.getContext('2d');
  const grd = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  grd.addColorStop(0, '#fff');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 32, 32);
  scene.add(
    new THREE.Points(
      airGeo,
      new THREE.PointsMaterial({
        size: 0.1, map: new THREE.CanvasTexture(dot), vertexColors: true, transparent: true,
        depthWrite: false, blending: THREE.AdditiveBlending,
      }),
    ),
  );

  // ---------- gráfico de pressão (fita) ----------
  const N = 600;
  const rib = new Float32Array(N * 2 * 3);
  const ribGeo = new THREE.BufferGeometry();
  const idx = [];
  for (let k = 0; k < N - 1; k++) {
    const a = k * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  ribGeo.setIndex(idx);
  ribGeo.setAttribute('position', new THREE.BufferAttribute(rib, 3));
  scene.add(
    new THREE.Mesh(
      ribGeo,
      new THREE.MeshStandardMaterial({ color: 0xf2b84b, emissive: 0xf2b84b, emissiveIntensity: 0.6, side: THREE.DoubleSide }),
    ),
  );
  const axis = new THREE.Mesh(new THREE.BoxGeometry(X1 - X0, 0.012, 0.012), new THREE.MeshBasicMaterial({ color: 0x4a5368 }));
  axis.position.set((X0 + X1) / 2, GRAPH_Y, 0);
  scene.add(axis);

  const lblGraph = makeSprite(t('fisica.graph'), 0.34, { color: '#f2b84b', weight: 500 });
  lblGraph.position.set(X1 - 1.2, GRAPH_Y + 1.3, 0);
  scene.add(lblGraph);
  const lblAir = makeSprite(t('fisica.air'), 0.34, { color: '#7fb3e0', weight: 500 });
  lblAir.position.set(X0 + 1.2, 0.3, 1.0);
  scene.add(lblAir);

  // ---------- régua (metros, escala real) ----------
  const rulerY = -2.0;
  const rulerMat = new THREE.MeshBasicMaterial({ color: 0x8b93a6 });
  const ruler = new THREE.Mesh(new THREE.BoxGeometry(X1 - X0, 0.02, 0.02), rulerMat);
  ruler.position.set((X0 + X1) / 2, rulerY, 0.9);
  scene.add(ruler);
  for (let k = 0; k <= METERS * 10; k++) {
    const big = k % 10 === 0, mid = k % 5 === 0;
    const h = big ? 0.22 : mid ? 0.14 : 0.07;
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.015, h, 0.015), rulerMat);
    tick.position.set(X0 + (k / 10) * S, rulerY + h / 2, 0.9);
    scene.add(tick);
    if (big) {
      const lab = makeSprite(`${k / 10} m`, 0.3, { color: '#9aa1b2', weight: 500 });
      lab.position.set(X0 + (k / 10) * S, rulerY - 0.25, 0.9);
      scene.add(lab);
    }
  }

  // ---------- marcador de λ ----------
  const lam = new THREE.Group();
  scene.add(lam);
  const lamMat = new THREE.MeshBasicMaterial({ color: 0x5ad1c4, toneMapped: false });
  const lamBar = new THREE.Mesh(new THREE.BoxGeometry(1, 0.025, 0.025), lamMat);
  const lamL = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.2, 0.025), lamMat);
  const lamR = lamL.clone();
  const guideMat = new THREE.MeshBasicMaterial({ color: 0x5ad1c4, transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide });
  const guideL = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 1), guideMat);
  const guideR = guideL.clone();
  const lamLabel = makeSprite('λ', 0.34, { color: '#5ad1c4', weight: 600 });
  lam.add(lamBar, lamL, lamR, guideL, guideR, lamLabel);

  // ---------- áudio ----------
  let drone = null;
  const playBtn = card.querySelector('[data-act="play"]');
  const gainOf = (a) => 0.28 * a * a;
  function stop() {
    drone?.stop();
    drone = null;
    playBtn.textContent = t('common.play');
    releaseAudio('physics');
  }
  playBtn.addEventListener('click', () => {
    if (drone) return stop();
    claimAudio('physics', stop);
    drone = createDrone(freq, gainOf(amp));
    playBtn.textContent = t('common.stop');
  });
  stage.onHide = () => drone && stop();

  // ---------- controles ----------
  const sliderToFreq = (v) => 55 * Math.pow(2, (v / 1000) * 5); // 55 Hz … 1760 Hz
  function update() {
    freq = sliderToFreq(Number(freqIn.value));
    amp = Number(ampIn.value) / 100;
    freqOut.textContent = `${fmt(freq, freq < 100 ? 1 : 0)} Hz`;
    ampOut.textContent = `${Math.round(amp * 100)}%`;
    const lambda = V_SOUND / freq;
    readout.textContent = t('fisica.readout', {
      f: fmt(freq, freq < 100 ? 1 : 0),
      note: nearestNote(freq),
      T: fmt(1000 / freq, 2),
      lambda: fmt(lambda, lambda < 1 ? 2 : 1),
    });
    drone?.setFreq(freq);
    drone?.setGain(gainOf(amp));
  }
  freqIn.addEventListener('input', update);
  ampIn.addEventListener('input', update);
  card.querySelector('[data-act="up"]').addEventListener('click', () => {
    freqIn.value = Math.min(1000, Number(freqIn.value) + 200);
    update();
  });
  card.querySelector('[data-act="down"]').addEventListener('click', () => {
    freqIn.value = Math.max(0, Number(freqIn.value) - 200);
    update();
  });
  update();

  // ---------- animação ----------
  const cHi = new THREE.Color('#f2b84b');
  const cLo = new THREE.Color('#4f8fc9');
  const tmp = new THREE.Color();
  const ap = airGeo.attributes.position;
  const ac = airGeo.attributes.color;
  stage.onUpdate((dt) => {
    // suaviza mudanças (λ em escala log para a transição parecer natural)
    const target = (V_SOUND / freq) * S;
    lambdaVis = Math.exp(damp(Math.log(lambdaVis), Math.log(target), 8, dt));
    ampVis = damp(ampVis, amp, 8, dt);
    const k = (Math.PI * 2) / lambdaVis;
    phase += dt * k * V_VIS;

    // ar: deslocamento s = sin(arg); pressão ∝ −∂s/∂x ∝ −cos(arg)
    const dispA = Math.min(0.16, lambdaVis * 0.11) * ampVis;
    for (let n = 0; n < count; n++) {
      const bx = base[n * 3];
      const arg = k * (bx - X0) - phase;
      ap.array[n * 3] = bx + Math.sin(arg) * dispA;
      const p = -Math.cos(arg) * ampVis;
      tmp.copy(cLo).lerp(cHi, Math.max(0, p)).multiplyScalar(0.75 + p * 0.6);
      ac.array[n * 3] = tmp.r;
      ac.array[n * 3 + 1] = tmp.g;
      ac.array[n * 3 + 2] = tmp.b;
    }
    ap.needsUpdate = true;
    ac.needsUpdate = true;

    // gráfico de pressão
    const H = 0.95 * ampVis;
    for (let n = 0; n < N; n++) {
      const x = X0 + (n / (N - 1)) * (X1 - X0);
      const y = GRAPH_Y - Math.cos(k * (x - X0) - phase) * H;
      rib.set([x, y + 0.03, -0.12, x, y - 0.03, 0.12], n * 6);
    }
    ribGeo.attributes.position.needsUpdate = true;
    ribGeo.computeVertexNormals();
    ribGeo.computeBoundingSphere();

    // alto-falante empurra o ar
    cone.position.x = 0.3 + Math.sin(-phase) * dispA * 0.9;
    cap.position.x = 0.15 + Math.sin(-phase) * dispA * 0.9;

    // λ entre duas cristas consecutivas (cristas onde −cos(arg) = 1)
    const m = Math.ceil((k * 0.25 - Math.PI - phase) / (Math.PI * 2));
    const xc = X0 + (Math.PI + phase + Math.PI * 2 * m) / k;
    const fits = xc + lambdaVis <= X1 + 0.01;
    lam.visible = fits && ampVis > 0.03;
    if (lam.visible) {
      const yTop = GRAPH_Y + H + 0.35;
      lamBar.scale.x = lambdaVis;
      lamBar.position.set(xc + lambdaVis / 2, yTop, 0);
      lamL.position.set(xc, yTop, 0);
      lamR.position.set(xc + lambdaVis, yTop, 0);
      const gh = yTop - -1.6;
      for (const [gd, x] of [[guideL, xc], [guideR, xc + lambdaVis]]) {
        gd.scale.y = gh;
        gd.position.set(x, -1.6 + gh / 2, 0);
      }
      lamLabel.position.set(xc + lambdaVis / 2, yTop + 0.25, 0);
    }
  });

  return { stage };
}
