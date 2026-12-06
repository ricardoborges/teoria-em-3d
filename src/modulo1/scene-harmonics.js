import * as THREE from 'three';
import { Stage, damp } from '../lib/stage.js';
import { playTone, claimAudio, audio, midiToFreq } from '../lib/audio.js';
import { makeSprite } from '../lib/label.js';
import { name, flatName } from '../lib/notes.js';
import { t, lang, LANGS } from '../lib/i18n.js';

const NH = 8;
const L = 7; // comprimento das cordas na cena
const GAP = 0.66;
const Y0 = -3.0;
const SUM_Y = Y0 + NH * GAP + 0.55;
const A = 0.2; // amplitude visual de cada modo
const F_VIS = 0.5; // frequência visual da fundamental (Hz)
const FUNDAMENTALS = [36, 33, 40]; // Dó2, Lá1, Mi2
// família de cada harmônico em relação à fundamental (vale para qualquer fundamental)
const FAMILY = { 1: 'root', 2: 'root', 4: 'root', 8: 'root', 3: 'fifth', 6: 'fifth', 5: 'third', 7: 'other' };
const FAM_COLOR = { root: '#c8861f', fifth: '#2f8a7c', third: '#6a58b0', other: '#8a7556' };

const fmt = (n) => new Intl.NumberFormat(LANGS[lang], { maximumFractionDigits: n < 100 ? 1 : 0 }).format(n);
const noteLabel = (midi, flat = false) => `${flat ? flatName(midi) : name(midi)}${Math.floor(midi / 12) - 1}`;

/** Nota temperada mais próxima do harmônico n e o desvio em cents. */
function harmonicNote(base, n) {
  const m = base + 12 * Math.log2(n);
  const r = Math.round(m);
  return { midi: r, cents: Math.round((m - r) * 100) };
}
const centsText = (c) => (c === 0 ? '' : ` ${c > 0 ? '+' : '−'}${Math.abs(c)}¢`);

export default function init(card) {
  const stage = new Stage(card.querySelector('[data-stage]'), {
    position: [0.6, 0.6, 13.2],
    target: [0.6, 0.35, 0],
    minPolar: 0.9,
    maxPolar: 2.0,
  });
  const { scene } = stage;
  const readout = card.querySelector('[data-readout]');

  let base = FUNDAMENTALS[0];

  // ---------- cordas ----------
  function makeString(radius, color, emissive = 0) {
    const geo = new THREE.CylinderGeometry(radius, radius, L, 8, 220);
    geo.rotateZ(Math.PI / 2);
    const mat = new THREE.MeshStandardMaterial({ color, metalness: 0.6, roughness: 0.3, emissive: new THREE.Color(emissive) });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.userData.base = geo.attributes.position.array.slice();
    return mesh;
  }

  const pegMat = new THREE.MeshStandardMaterial({ color: 0x3a281c, roughness: 0.7 });
  const nodeGeo = new THREE.SphereGeometry(0.05, 12, 8);
  const nodeMat = new THREE.MeshBasicMaterial({ color: 0x2f8a7c, toneMapped: false });
  const strings = [];
  const hitboxes = [];
  for (let n = 1; n <= NH; n++) {
    const y = Y0 + (n - 1) * GAP;
    const s = makeString(0.022, 0xd9cfb8);
    s.position.y = y;
    scene.add(s);
    for (const x of [-L / 2, L / 2]) {
      const peg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.3, 0.3), pegMat);
      peg.position.set(x, y, 0);
      scene.add(peg);
    }
    // nós: pontos que ficam parados
    for (let k = 1; k < n; k++) {
      const nd = new THREE.Mesh(nodeGeo, nodeMat);
      nd.position.set(-L / 2 + (k * L) / n, y, 0);
      scene.add(nd);
    }
    const hb = new THREE.Mesh(new THREE.BoxGeometry(L, GAP * 0.9, 0.6), new THREE.MeshBasicMaterial({ visible: false }));
    hb.position.y = y;
    hb.userData.n = n;
    scene.add(hb);
    hitboxes.push(hb);

    const famColor = FAM_COLOR[FAMILY[n]];
    const left = makeSprite(`${n}×`, 0.38, { color: famColor, weight: 600 });
    left.position.set(-L / 2 - 0.55, y, 0);
    scene.add(left);
    const right = makeSprite(' ', 0.34, { color: famColor, weight: 500 });
    right.position.set(L / 2 + 1.45, y, 0);
    scene.add(right);
    strings.push({ n, mesh: s, right, glow: 0, hold: 0, color: new THREE.Color(famColor) });
  }

  // corda-soma
  const sum = makeString(0.04, 0xc8861f, 0x6b4a10);
  sum.position.y = SUM_Y;
  scene.add(sum);
  for (const x of [-L / 2, L / 2]) {
    const peg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.4, 0.4), pegMat);
    peg.position.set(x, SUM_Y, 0);
    scene.add(peg);
  }
  const sumLabel = makeSprite(t('harmonicos.sum'), 0.36, { color: '#c8861f', weight: 600 });
  sumLabel.position.set(0, SUM_Y + 0.62, 0);
  scene.add(sumLabel);
  let sumGlow = 0;
  const sep = new THREE.Mesh(new THREE.BoxGeometry(L + 1.5, 0.01, 0.01), new THREE.MeshBasicMaterial({ color: 0xa8936c }));
  sep.position.y = (Y0 + (NH - 1) * GAP + SUM_Y) / 2;
  scene.add(sep);

  function relabel() {
    for (const s of strings) {
      const { midi, cents } = harmonicNote(base, s.n);
      const f = midiToFreq(base) * s.n;
      s.right.userData.setText(`${noteLabel(midi, s.n === 7)}${centsText(cents)} · ${fmt(f)} Hz`);
    }
  }

  // fundamentais
  const fundWrap = card.querySelector('[data-fund]');
  const fundBtns = FUNDAMENTALS.map((m) => {
    const b = document.createElement('button');
    b.textContent = noteLabel(m);
    b.addEventListener('click', () => {
      base = m;
      fundBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      relabel();
      playHarmonic(1);
    });
    fundWrap.appendChild(b);
    return b;
  });
  fundBtns[0].setAttribute('aria-pressed', 'true');

  // ---------- áudio ----------
  let timers = [];
  const clearTimers = () => {
    timers.forEach(clearTimeout);
    timers = [];
    for (const s of strings) s.hold = 0;
  };

  function describe(n) {
    const { midi, cents } = harmonicNote(base, n);
    const f = midiToFreq(base) * n;
    let txt = t('harmonicos.readout', { n, f: fmt(f), note: noteLabel(midi, n === 7), cents: centsText(cents) });
    if (n >= 2) txt += t('harmonicos.ratio', { r: `${n}:${n - 1}`, name: t('harmonicos.intervals')[n] });
    const fret = t('harmonicos.frets')[n];
    if (fret) txt += t('harmonicos.guitar', { where: fret });
    readout.textContent = txt;
  }

  function playHarmonic(n, when) {
    playTone(midiToFreq(base) * n, { timbre: 'diapasao', when, duration: 1.0, gain: 0.26 });
  }

  function single(n) {
    clearTimers();
    claimAudio('harmonics', clearTimers);
    playHarmonic(n);
    strings[n - 1].glow = 1;
    describe(n);
  }

  function arpeggio() {
    clearTimers();
    claimAudio('harmonics', clearTimers);
    const c = audio();
    const t0 = c.currentTime + 0.05;
    const step = 0.42;
    for (let n = 1; n <= NH; n++) {
      playHarmonic(n, t0 + (n - 1) * step);
      timers.push(
        setTimeout(() => {
          strings[n - 1].glow = 1;
          describe(n);
        }, (n - 1) * step * 1000 + 50),
      );
    }
    timers.push(setTimeout(() => together(true), NH * step * 1000 + 250));
  }

  function together(keepTimers) {
    if (!keepTimers) {
      clearTimers();
      claimAudio('harmonics', clearTimers);
    }
    const f0 = midiToFreq(base);
    for (let n = 1; n <= NH; n++) {
      playTone(f0 * n, { timbre: 'diapasao', duration: 2.4, gain: 0.24 / n });
      strings[n - 1].glow = Math.max(strings[n - 1].glow, 1 / Math.sqrt(n));
    }
    sumGlow = 1;
    readout.textContent = t('harmonicos.allReadout');
  }

  /**
   * "O acorde escondido": toca a nota, depois cada família de harmônicos
   * (oitavas, quinta, terça) e por fim o acorde maior aberto.
   */
  function hiddenChord() {
    clearTimers();
    claimAudio('harmonics', clearTimers);
    const c = audio();
    const t0 = c.currentTime + 0.05;
    const f0 = midiToFreq(base);
    const vars = { r: name(base), f: name(base + 7), t: name(base + 4) };
    const steps = t('harmonicos.hiddenSteps');
    const hold = (ns, secs) => {
      const until = performance.now() + secs * 1000;
      for (const n of ns) strings[n - 1].hold = until;
    };
    const at = (sec, fn) => timers.push(setTimeout(fn, sec * 1000 + 50));

    // 1. a nota inteira (todos os harmônicos juntos)
    for (let n = 1; n <= NH; n++) playTone(f0 * n, { timbre: 'diapasao', when: t0, duration: 1.9, gain: 0.24 / n });
    at(0, () => {
      sumGlow = 1;
      hold([1, 2, 3, 4, 5, 6, 7, 8], 0.4);
      readout.textContent = t('harmonicos.hiddenSteps')[0].replaceAll('{r}', vars.r);
    });
    // 2–4. cada família, separada
    const fams = [[1, 2, 4, 8], [3, 6], [5]];
    fams.forEach((ns, i) => {
      const start = 2.6 + i * 2.1;
      for (const n of ns) playTone(f0 * n, { timbre: 'diapasao', when: t0 + start, duration: 1.6, gain: 0.2 / Math.sqrt(ns.length) });
      at(start, () => {
        hold(ns, 1.8);
        readout.textContent = steps[i + 1].replace(/\{(\w)\}/g, (_, k) => vars[k]);
      });
    });
    // 5. o acorde maior, aberto
    const chordAt = 2.6 + 3 * 2.1 + 0.2;
    for (const m of [base + 12, base + 16, base + 19, base + 24]) {
      playTone(midiToFreq(m), { timbre: 'piano', when: t0 + chordAt, duration: 2.6, gain: 0.2 });
    }
    playTone(f0, { timbre: 'piano', when: t0 + chordAt, duration: 2.6, gain: 0.22 });
    at(chordAt, () => {
      hold([1, 2, 3, 4, 5, 6, 8], 2.4);
      sumGlow = 1;
      readout.textContent = steps[4].replace(/\{(\w)\}/g, (_, k) => vars[k]);
    });
  }

  card.querySelector('[data-act="hidden"]').addEventListener('click', hiddenChord);
  card.querySelector('[data-act="arp"]').addEventListener('click', arpeggio);
  card.querySelector('[data-act="all"]').addEventListener('click', () => together(false));
  stage.onClick(hitboxes, (hit) => single(hit.object.userData.n));
  stage.hoverCursor(hitboxes);
  stage.onClick([sum], () => together(false));

  // ---------- animação ----------
  const sumBase = sum.userData.base;
  const sumPos = sum.geometry.attributes.position;
  stage.onUpdate((dt, tt) => {
    for (const s of strings) {
      const { n, mesh } = s;
      const b = mesh.userData.base;
      const p = mesh.geometry.attributes.position;
      const c = Math.cos(Math.PI * 2 * n * F_VIS * tt);
      for (let k = 0; k < p.count; k++) {
        const x = b[k * 3];
        p.array[k * 3 + 1] = b[k * 3 + 1] + A * Math.sin((n * Math.PI * (x + L / 2)) / L) * c;
      }
      p.needsUpdate = true;
      if (performance.now() < s.hold) s.glow = 1;
      else s.glow = damp(s.glow, 0, 1.6, dt);
      mesh.material.emissive.copy(s.color).multiplyScalar(s.glow * 0.9);
      s.right.material.opacity = 0.65 + s.glow * 0.35;
    }
    // soma: cada modo com amplitude 1/n, como numa corda real
    for (let k = 0; k < sumPos.count; k++) {
      const x = sumBase[k * 3];
      let y = 0;
      for (let n = 1; n <= NH; n++) {
        y += (Math.sin((n * Math.PI * (x + L / 2)) / L) * Math.cos(Math.PI * 2 * n * F_VIS * tt)) / n;
      }
      sumPos.array[k * 3 + 1] = sumBase[k * 3 + 1] + y * 0.26;
    }
    sumPos.needsUpdate = true;
    sumGlow = damp(sumGlow, 0, 1.2, dt);
    sum.material.emissiveIntensity = 1 + sumGlow * 2.5;
  });

  relabel();
  readout.textContent = t('common.soundHint');
  return { stage };
}
