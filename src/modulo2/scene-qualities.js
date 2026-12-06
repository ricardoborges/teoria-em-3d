import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Stage, damp } from '../lib/stage.js';
import { playTone, claimAudio, audio, midiToFreq } from '../lib/audio.js';
import { makeSprite } from '../lib/label.js';
import { describeDistance, semitoneWord } from '../lib/notes.js';
import { t } from '../lib/i18n.js';
import { INTERVALS, MAJOR_ROOTS, noteAt, spell, pcOfNote, intervalName, intervalShort, Q_COLOR } from '../lib/theory.js';

/**
 * Roda dos intervalos: os 12 semitons acima da tônica, cada um com o nome
 * e a cor da sua qualidade (justa, maior, menor, aumentada/diminuta).
 */
const R = 3.05;
const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);
const angleOf = (semis) => (semis / 12) * Math.PI * 2; // 0 = topo, sentido horário

export default function init(card) {
  const stage = new Stage(card.querySelector('[data-stage]'), {
    position: [0, -0.6, 11.6],
    target: [0, 0, 0],
    minPolar: 1.2,
    maxPolar: 1.95,
  });
  const { scene } = stage;
  const readout = card.querySelector('[data-readout]');

  // trilho circular
  scene.add(
    new THREE.Mesh(
      new THREE.RingGeometry(R - 0.02, R + 0.02, 128),
      new THREE.MeshBasicMaterial({ color: 0xa8936c }),
    ),
  );
  // arco da distância escolhida
  const arcMat = new THREE.MeshBasicMaterial({ color: 0xc8861f, transparent: true, opacity: 0.85, toneMapped: false, side: THREE.DoubleSide });
  const arc = new THREE.Mesh(new THREE.BufferGeometry(), arcMat);
  arc.position.z = 0.02;
  scene.add(arc);
  let arcShown = 0;
  let arcTarget = 0;
  let arcBuilt = -1;

  // centro: a tônica
  const center = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 0.9, 0.2, 48),
    new THREE.MeshStandardMaterial({ color: 0xcdb98f, roughness: 0.4, emissive: new THREE.Color('#c8861f'), emissiveIntensity: 0.08 }),
  );
  center.rotation.x = Math.PI / 2;
  scene.add(center);
  const rootLbl = makeSprite(' ', 0.62, { color: '#c8861f', weight: 700 });
  rootLbl.position.set(0, 0.12, 0.2);
  const rootSub = makeSprite(t('qualidades.rootLbl'), 0.22, { color: '#6b5539', weight: 500 });
  rootSub.position.set(0, -0.4, 0.2);
  scene.add(rootLbl, rootSub);

  // marcador do uníssono / oitava no topo
  const tiles = [];
  for (let s = 1; s <= 12; s++) {
    const iv = INTERVALS[s];
    const a = angleOf(s);
    const color = new THREE.Color(Q_COLOR[iv.q]);
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.4, emissive: color, emissiveIntensity: 0.12, transparent: true });
    const w = iv.alt ? 1.18 : 0.98;
    const tile = new THREE.Mesh(new RoundedBoxGeometry(w, 0.62, 0.2, 2, 0.08), mat);
    const pos = new THREE.Vector3(Math.sin(a) * R, Math.cos(a) * R, 0.05);
    tile.position.copy(pos);
    tile.userData.s = s;
    scene.add(tile);
    const short = iv.alt ? `${intervalShort(iv.deg, iv.q)} / ${intervalShort(iv.alt.deg, iv.alt.q)}` : intervalShort(iv.deg, iv.q);
    const lbl = makeSprite(short, 0.3, { color: '#fbf4e2', weight: 700 });
    lbl.position.copy(pos).setZ(0.25);
    const noteLbl = makeSprite(' ', 0.3, { color: '#2e2014', weight: 600 });
    noteLbl.position.copy(pos.clone().multiplyScalar(1.27)).setZ(0.1);
    const semiLbl = makeSprite(String(s), 0.2, { color: '#8a7556', weight: 500, font: '"IBM Plex Mono", monospace' });
    semiLbl.position.copy(pos.clone().multiplyScalar(0.77)).setZ(0.1);
    scene.add(lbl, noteLbl, semiLbl);
    tiles.push({ s, iv, tile, mat, lbl, noteLbl, pos, glow: 0, dim: 1 });
  }

  // ---------- estado ----------
  let rootIdx = 0;
  let root = MAJOR_ROOTS[0];
  let filter = 'all';
  const rootsWrap = card.querySelector('[data-roots]');
  MAJOR_ROOTS.forEach((n, i) => {
    const b = document.createElement('button');
    b.textContent = spell(n);
    if (n.acc) b.classList.add('acc');
    b.setAttribute('aria-pressed', String(i === rootIdx));
    b.addEventListener('click', () => {
      rootIdx = i;
      [...rootsWrap.children].forEach((x, j) => x.setAttribute('aria-pressed', String(j === i)));
      refresh();
    });
    rootsWrap.appendChild(b);
  });
  const filterBtns = [...card.querySelectorAll('[data-filter]')];
  filterBtns.forEach((b) =>
    b.addEventListener('click', () => {
      filter = b.dataset.filter;
      filterBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      readout.textContent = t(`qualidades.filters.${filter}`);
    }),
  );

  const noteFor = (s, alt = false) => {
    const iv = INTERVALS[s];
    const deg = alt ? iv.alt.deg : iv.deg;
    return noteAt(root, deg - 1, s);
  };

  function refresh() {
    root = MAJOR_ROOTS[rootIdx];
    rootLbl.userData.setText(spell(root));
    for (const tl of tiles) {
      const txt = tl.iv.alt ? `${spell(noteFor(tl.s))} / ${spell(noteFor(tl.s, true))}` : spell(noteFor(tl.s));
      tl.noteLbl.userData.setText(txt);
    }
    readout.textContent = t('qualidades.hint');
  }

  const matches = (iv) => {
    const qs = [iv.q, iv.alt?.q];
    if (filter === 'all') return true;
    if (filter === 'J') return qs.includes('J');
    if (filter === 'M') return qs.includes('M');
    if (filter === 'm') return qs.includes('m');
    return qs.includes('A') || qs.includes('d');
  };

  // ---------- áudio ----------
  let timers = [];
  const clearTimers = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };
  function pick(s) {
    clearTimers();
    claimAudio('qualities', clearTimers);
    const rm = 60 + pcOfNote(root) - (pcOfNote(root) > 6 ? 12 : 0);
    const t0 = audio().currentTime + 0.03;
    const f1 = midiToFreq(rm), f2 = midiToFreq(rm + s);
    playTone(f1, { timbre: 'piano', when: t0, duration: 0.5, gain: 0.24 });
    playTone(f2, { timbre: 'piano', when: t0 + 0.5, duration: 0.5, gain: 0.24 });
    playTone(f1, { timbre: 'piano', when: t0 + 1.1, duration: 1.3, gain: 0.2 });
    playTone(f2, { timbre: 'piano', when: t0 + 1.1, duration: 1.3, gain: 0.2 });
    const tl = tiles[s - 1];
    tl.glow = 1;
    arcTarget = s;
    arcMat.color.set(Q_COLOR[tl.iv.q]);
    const dist = `${describeDistance(s)} (${semitoneWord(s)})`;
    const rootName = spell(root);
    if (tl.iv.alt) {
      readout.textContent = t('qualidades.twoNames', {
        a: cap(intervalName(tl.iv.deg, tl.iv.q)),
        b: intervalName(tl.iv.alt.deg, tl.iv.alt.q),
        na: spell(noteFor(s)),
        nb: spell(noteFor(s, true)),
        root: rootName,
        dist,
      });
    } else {
      readout.textContent = t('qualidades.pick', { name: cap(intervalName(tl.iv.deg, tl.iv.q)), root: rootName, note: spell(noteFor(s)), dist });
    }
  }
  const meshes = tiles.map((x) => x.tile);
  stage.onClick(meshes, (hit) => pick(hit.object.userData.s));
  stage.hoverCursor(meshes);

  // ---------- animação ----------
  stage.onUpdate((dt) => {
    for (const tl of tiles) {
      tl.glow = damp(tl.glow, 0, 1.6, dt);
      tl.dim = damp(tl.dim, matches(tl.iv) ? 1 : 0.15, 8, dt);
      tl.mat.opacity = tl.dim;
      tl.lbl.material.opacity = tl.dim;
      tl.noteLbl.material.opacity = 0.35 + tl.dim * 0.65;
      tl.mat.emissiveIntensity = 0.12 + tl.glow * 0.9;
      const sc = 1 + tl.glow * 0.18;
      tl.tile.scale.setScalar(sc);
    }
    arcShown = damp(arcShown, arcTarget, 6, dt);
    if (Math.abs(arcShown - arcBuilt) > 0.002) {
      arcBuilt = arcShown;
      const len = angleOf(arcShown);
      arc.geometry.dispose();
      arc.geometry = new THREE.RingGeometry(R - 0.07, R + 0.07, 96, 1, Math.PI / 2 - len, len);
    }
  });

  refresh();
  return { stage };
}
