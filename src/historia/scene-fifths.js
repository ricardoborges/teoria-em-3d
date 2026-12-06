import * as THREE from 'three';
import { Stage, damp } from '../lib/stage.js';
import { playTone, claimAudio } from '../lib/audio.js';
import { makeSprite } from '../lib/label.js';
import { t, lang, LANGS } from '../lib/i18n.js';

const FIFTH = 1200 * Math.log2(3 / 2); // 701,955¢
const R0 = 2.0;
const DR = 0.13;
const C4 = 261.63;

const angleOf = (cents) => Math.PI / 2 - (cents / 1200) * Math.PI * 2;
const polar = (cents, r) => new THREE.Vector3(Math.cos(angleOf(cents)) * r, Math.sin(angleOf(cents)) * r, 0);
const fmt = (n, d = 1) => new Intl.NumberFormat(LANGS[lang], { maximumFractionDigits: d, minimumFractionDigits: d }).format(n);

/** Razão da k-ésima quinta reduzida à oitava: 3^k / 2^m. */
function ratioOf(k) {
  const num = 3 ** k;
  const m = Math.floor(Math.log2(num));
  return { num, den: 2 ** m, value: num / 2 ** m };
}

export default function init(card) {
  const stage = new Stage(card.querySelector('[data-stage]'), {
    position: [0, -1.2, 11.8],
    target: [0, 0.45, 0],
    minPolar: 0.7,
    maxPolar: 2.4,
  });
  const { scene } = stage;
  const readout = card.querySelector('[data-readout]');
  const names = t('quintas.names');

  const disk = new THREE.Group();
  disk.rotation.x = -0.22;
  scene.add(disk);

  // referência: as 12 posições do temperamento igual
  const ghost = new THREE.Mesh(
    new THREE.TorusGeometry(R0 + 12 * DR + 0.45, 0.012, 6, 200),
    new THREE.MeshBasicMaterial({ color: 0xa8936c }),
  );
  disk.add(ghost);
  for (let i = 0; i < 12; i++) {
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.25, 0.02), new THREE.MeshBasicMaterial({ color: 0x7a6448 }));
    const p = polar(i * 100, R0 + 12 * DR + 0.45);
    tick.position.copy(p);
    tick.rotation.z = angleOf(i * 100) - Math.PI / 2;
    disk.add(tick);
  }

  // ---------- passos ----------
  const nodes = [];
  const arcs = [];
  let gapArc = null;
  let gapLabel = null;
  let k = 0;
  let timer = null;

  function addNode(i) {
    const r = R0 + i * DR;
    const cents = (i * FIFTH) % 1200;
    const color = new THREE.Color().setHSL(0.11 - i * 0.012, 0.8, 0.6);
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(i === 0 ? 0.22 : 0.17, 24, 16),
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.4 }),
    );
    m.position.copy(polar(cents, r));
    m.scale.setScalar(0.001);
    m.userData.pop = 1;
    disk.add(m);
    const lab = makeSprite(names[i], 0.32, { color: '#2e2014', weight: 600 });
    lab.position.copy(polar(cents, r + (i === 12 ? 0.55 : -0.45)));
    disk.add(lab);
    nodes.push({ m, lab });
  }

  function addArc(i) {
    const startC = ((i - 1) * FIFTH) % 1200;
    const r0 = R0 + (i - 1) * DR, r1 = R0 + i * DR;
    // corda reta entre as duas notas: o conjunto forma a estrela do ciclo de quintas
    const a = polar(startC, r0), b = polar((i * FIFTH) % 1200, r1);
    const geo = new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 32, 0.025, 6);
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xc8861f, transparent: true, opacity: 0.75, toneMapped: false }));
    geo.setDrawRange(0, 0);
    mesh.userData.grow = 0;
    disk.add(mesh);
    arcs.push(mesh);
  }

  function addGap() {
    const comma = 12 * FIFTH - 7 * 1200; // ≈ 23,46¢
    const pts = [];
    const r = R0 + 12 * DR + 0.2;
    for (let s = 0; s <= 16; s++) pts.push(polar((s / 16) * comma, r));
    gapArc = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.06, 8),
      new THREE.MeshBasicMaterial({ color: 0xc0492f, toneMapped: false }),
    );
    disk.add(gapArc);
    gapLabel = makeSprite(`${t('quintas.commaLabel')} ≈ ${fmt(comma, 2)}¢`, 0.34, { color: '#fbf4e2', bg: '#c0492f', weight: 700, padding: 0.4 });
    gapLabel.position.copy(polar(comma / 2, r + 0.75));
    disk.add(gapLabel);
  }

  function describe() {
    if (k === 0) {
      readout.textContent = t('quintas.start');
      return;
    }
    const { num, den, value } = ratioOf(k);
    if (k === 12) {
      readout.textContent = t('quintas.comma', { note: names[12], ratio: `${num}/${den}` });
      return;
    }
    let txt = t('quintas.readout', { k, note: names[k], ratio: `${num}/${den}`, cents: fmt(1200 * Math.log2(value)) });
    if (k === 4) txt += t('quintas.penta');
    if (k === 6) txt += t('quintas.dia');
    if (k === 11) txt += t('quintas.all12');
    readout.textContent = txt;
  }

  function step() {
    if (k >= 12) return false;
    claimAudio('fifths', stopAuto);
    k++;
    addArc(k);
    addNode(k);
    const { value } = ratioOf(k);
    if (k === 12) {
      // Si# e Dó juntos: a coma vira batimento audível
      playTone(C4, { timbre: 'trompete', duration: 2.6, gain: 0.2 });
      playTone(C4 * value, { timbre: 'trompete', duration: 2.6, gain: 0.2 });
      addGap();
    } else {
      playTone(C4 * value, { timbre: 'piano', duration: 0.6, gain: 0.26 });
    }
    describe();
    stepBtn.disabled = k >= 12;
    return k < 12;
  }

  function stopAuto() {
    clearInterval(timer);
    timer = null;
  }

  function reset() {
    stopAuto();
    for (const { m, lab } of nodes.splice(1)) disk.remove(m, lab);
    for (const a of arcs.splice(0)) disk.remove(a);
    if (gapArc) disk.remove(gapArc, gapLabel);
    gapArc = gapLabel = null;
    k = 0;
    stepBtn.disabled = false;
    describe();
  }

  const stepBtn = card.querySelector('[data-act="step"]');
  stepBtn.addEventListener('click', () => {
    stopAuto();
    step();
  });
  card.querySelector('[data-act="all"]').addEventListener('click', () => {
    reset();
    playTone(C4, { timbre: 'piano', duration: 0.6, gain: 0.26 });
    timer = setInterval(() => {
      if (!step()) stopAuto();
    }, 520);
  });
  card.querySelector('[data-act="reset"]').addEventListener('click', reset);
  stage.onHide = stopAuto;

  addNode(0);
  nodes[0].m.scale.setScalar(1);

  stage.onUpdate((dt, tt) => {
    for (const { m } of nodes) {
      m.userData.pop = damp(m.userData.pop, 0, 5, dt);
      m.scale.setScalar(damp(m.scale.x, 1 + m.userData.pop * 0.6, 12, dt));
    }
    for (const a of arcs) {
      a.userData.grow = damp(a.userData.grow, 1, 7, dt);
      a.geometry.setDrawRange(0, Math.floor(a.geometry.index.count * Math.min(1, a.userData.grow + 0.01)));
    }
    if (gapArc) gapArc.material.color.setHSL(0.02, 1, 0.6 + Math.sin(tt * 5) * 0.1);
    disk.rotation.y = Math.sin(tt * 0.25) * 0.1;
  });

  describe();
  return { stage };
}
