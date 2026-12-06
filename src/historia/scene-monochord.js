import * as THREE from 'three';
import { Stage, damp } from '../lib/stage.js';
import { playTone, claimAudio, audio } from '../lib/audio.js';
import { makeSprite, makePlaneLabel } from '../lib/label.js';
import { t, lang, LANGS } from '../lib/i18n.js';

const L = 8;
const XA = -L / 2;
const STR_Y = 0.62;
const F0 = 130.81; // Dó3
const F_VIS = 0.8;
const FRACTIONS = [
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [8, 9],
];

const fmt = (n, d = 2) => new Intl.NumberFormat(LANGS[lang], { maximumFractionDigits: d }).format(n);

export default function init(card) {
  const stage = new Stage(card.querySelector('[data-stage]'), {
    position: [0.3, 7.4, 5.6],
    target: [0.3, 0.35, 0.3],
    maxPolar: 1.4,
  });
  const { scene } = stage;
  const readout = card.querySelector('[data-readout]');
  const ratioNames = t('pitagoras.ratios');

  // caixa de ressonância
  const wood = new THREE.MeshStandardMaterial({ color: 0x8a5a33, roughness: 0.65 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(L + 0.9, 0.6, 2.6), wood);
  box.position.y = 0.0;
  scene.add(box);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.22, 32), new THREE.MeshBasicMaterial({ color: 0x1a0f08 }));
  hole.rotation.x = -Math.PI / 2;
  hole.position.set(2.9, 0.301, 0);
  scene.add(hole);
  const boneMat = new THREE.MeshStandardMaterial({ color: 0xece3cf, roughness: 0.4 });
  for (const x of [XA, -XA]) {
    const nut = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 2.0), boneMat);
    nut.position.set(x, 0.45, 0);
    scene.add(nut);
  }

  // marcas das frações (na borda da frente)
  for (const [a, b] of FRACTIONS) {
    const x = XA + (a / b) * L;
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.01, 0.25), new THREE.MeshBasicMaterial({ color: 0xf2e2c4 }));
    tick.position.set(x, 0.305, 1.15);
    scene.add(tick);
    const lab = makePlaneLabel(`${a}/${b}`, 0.28, { color: '#f7ecd6', weight: 600 });
    lab.rotation.x = -Math.PI / 2;
    lab.position.set(x, 0.306, 0.92);
    scene.add(lab);
  }

  // cordas
  function makeString(z) {
    const geo = new THREE.CylinderGeometry(0.02, 0.02, L, 8, 240);
    geo.rotateZ(Math.PI / 2);
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xe0d4b8, metalness: 0.8, roughness: 0.25, emissive: new THREE.Color(0) }));
    mesh.position.set(0, STR_Y, z);
    mesh.userData.base = geo.attributes.position.array.slice();
    scene.add(mesh);
    return mesh;
  }
  const ref = makeString(-0.6);
  const part = makeString(0.6);
  const lblRef = makeSprite(t('pitagoras.whole'), 0.32, { color: '#6b5539', weight: 500 });
  lblRef.position.set(0, STR_Y + 0.35, -1.0);
  scene.add(lblRef);
  const lblPart = makeSprite(t('pitagoras.part'), 0.32, { color: '#c8861f', weight: 500 });
  scene.add(lblPart);

  // cavalete móvel (prisma triangular)
  const bridgeGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.5, 3);
  bridgeGeo.rotateX(Math.PI / 2);
  bridgeGeo.rotateZ(Math.PI / 2);
  const bridgeMat = new THREE.MeshStandardMaterial({ color: 0xc8861f, emissive: 0xc8861f, emissiveIntensity: 0.25, roughness: 0.4 });
  const bridge = new THREE.Mesh(bridgeGeo, bridgeMat);
  bridge.position.set(0, 0.45, 0.6);
  scene.add(bridge);
  const bridgeHit = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.8, 0.9), new THREE.MeshBasicMaterial({ visible: false }));
  scene.add(bridgeHit);
  const dragHint = makeSprite(`↔ ${t('pitagoras.drag')}`, 0.28, { color: '#4a3826', weight: 500 });
  scene.add(dragHint);

  // ---------- estado ----------
  let p = 2 / 3; // posição alvo do cavalete (fração da corda que vibra)
  let pVis = p;
  let ampRef = 0, ampPart = 0;
  let phRef = 0, phPart = 0;

  const ratioWrap = card.querySelector('[data-ratios]');
  const ratioBtns = FRACTIONS.map(([a, b], i) => {
    const btn = document.createElement('button');
    btn.textContent = `${a}/${b} · ${ratioNames[i][1]}`;
    btn.addEventListener('click', () => {
      p = a / b;
      describe();
      together();
    });
    ratioWrap.appendChild(btn);
    return btn;
  });

  function snapped() {
    return FRACTIONS.findIndex(([a, b]) => Math.abs(a / b - p) < 0.004);
  }

  function describe() {
    const i = snapped();
    ratioBtns.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    const cents = Math.round(1200 * Math.log2(1 / p));
    readout.textContent = t('pitagoras.readout', {
      pos: i >= 0 ? `${FRACTIONS[i][0]}/${FRACTIONS[i][1]}` : `${Math.round(p * 100)}%`,
      mult: fmt(1 / p, 3),
      interval: `${i >= 0 ? ratioNames[i][1] : t('pitagoras.irregular')} (${cents}¢)`,
    });
  }

  function together() {
    claimAudio('mono', () => {});
    playTone(F0, { timbre: 'violao', duration: 2.4, gain: 0.26 });
    playTone(F0 / p, { timbre: 'violao', duration: 2.4, gain: 0.26 });
    ampRef = 1;
    ampPart = 1;
  }
  function apart() {
    claimAudio('mono', () => {});
    const c = audio();
    playTone(F0, { timbre: 'violao', duration: 1.2, gain: 0.28 });
    ampRef = 1;
    playTone(F0 / p, { timbre: 'violao', when: c.currentTime + 0.8, duration: 1.4, gain: 0.28 });
    setTimeout(() => (ampPart = 1), 800);
  }
  card.querySelector('[data-act="together"]').addEventListener('click', together);
  card.querySelector('[data-act="apart"]').addEventListener('click', apart);

  // arrastar o cavalete
  const el = stage.renderer.domElement;
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.45);
  const hitPt = new THREE.Vector3();
  let dragging = false;
  const fromEvent = (e) => {
    stage.pick(e, []);
    if (!stage._raycaster.ray.intersectPlane(plane, hitPt)) return;
    let np = THREE.MathUtils.clamp((hitPt.x - XA) / L, 0.25, 0.95);
    for (const [a, b] of FRACTIONS) if (Math.abs(np - a / b) < 0.012) np = a / b;
    p = np;
    pVis = np;
    describe();
  };
  el.addEventListener('pointerdown', (e) => {
    if (!stage.pick(e, [bridgeHit])) return;
    dragging = true;
    stage.controls.enabled = false;
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove', (e) => dragging && fromEvent(e));
  const end = () => {
    if (!dragging) return;
    dragging = false;
    stage.controls.enabled = true;
    together();
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  stage.hoverCursor([bridgeHit], (obj) => (bridgeMat.emissiveIntensity = obj ? 0.8 : 0.25));

  // ---------- animação ----------
  const amber = new THREE.Color(0xc8861f);
  stage.onUpdate((dt, tt) => {
    pVis = damp(pVis, p, 10, dt);
    const xb = XA + pVis * L;
    bridge.position.x = xb;
    bridgeHit.position.set(xb, 0.5, 0.6);
    dragHint.position.set(xb, 1.35, 0.6);
    dragHint.material.opacity = 0.5 + Math.sin(tt * 2.5) * 0.3;
    lblPart.position.set(XA + (pVis * L) / 2, STR_Y + 0.4, 0.2);

    ampRef = damp(ampRef, 0, 0.9, dt);
    ampPart = damp(ampPart, 0, 0.9, dt);
    phRef += dt * Math.PI * 2 * F_VIS;
    phPart += (dt * Math.PI * 2 * F_VIS) / pVis;

    // corda inteira: modo fundamental
    {
      const b = ref.userData.base, pos = ref.geometry.attributes.position;
      const d = Math.cos(phRef) * ampRef * 0.22;
      for (let k = 0; k < pos.count; k++) {
        const x = b[k * 3];
        pos.array[k * 3 + 1] = b[k * 3 + 1] + Math.sin((Math.PI * (x - XA)) / L) * d;
      }
      pos.needsUpdate = true;
      ref.material.emissive.copy(amber).multiplyScalar(ampRef * 0.4);
    }
    // corda dividida: só a parte à esquerda do cavalete vibra
    {
      const b = part.userData.base, pos = part.geometry.attributes.position;
      const len = pVis * L;
      const d = Math.cos(phPart) * ampPart * 0.22 * pVis;
      for (let k = 0; k < pos.count; k++) {
        const x = b[k * 3];
        const u = (x - XA) / len;
        pos.array[k * 3 + 1] = b[k * 3 + 1] + (u >= 0 && u <= 1 ? Math.sin(Math.PI * u) * d : 0);
      }
      pos.needsUpdate = true;
      part.material.emissive.copy(amber).multiplyScalar(ampPart * 0.6);
    }
  });

  describe();
  return { stage };
}
