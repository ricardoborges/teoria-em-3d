import * as THREE from 'three';
import { Stage, damp } from '../lib/stage.js';
import { playTone, claimAudio, midiToFreq, audio } from '../lib/audio.js';
import { buildPiano } from '../lib/piano.js';
import { makeSprite } from '../lib/label.js';
import { name, describeDistance, semitoneWord, isNatural, pcOf } from '../lib/notes.js';
import { t } from '../lib/i18n.js';

const EXAMPLES = [
  [60, 62],
  [67, 71],
  [62, 65],
  [64, 65],
  [71, 72],
  [60, 72],
];

export default function init(card) {
  const stage = new Stage(card.querySelector('[data-stage]'), {
    position: [0, 5.4, 5.6],
    target: [0, 0, 0.2],
    maxPolar: 1.25,
  });
  const { scene } = stage;
  const readout = card.querySelector('[data-readout]');

  const piano = buildPiano({ startMidi: 60, endMidi: 83, whiteW: 0.52, labels: 'solfege' });
  scene.add(piano.group);

  const keyTop = (m) => {
    const k = piano.keys.get(m);
    return new THREE.Vector3(k.position.x, isNatural(pcOf(m)) ? 0.22 : 0.46, isNatural(pcOf(m)) ? 0.55 : -0.25);
  };

  // ---------- arcos ----------
  const fx = new THREE.Group();
  scene.add(fx);
  const arcs = [];
  let timers = [];
  function clearFx() {
    timers.forEach(clearTimeout);
    timers = [];
    for (const a of arcs) {
      fx.remove(a);
      a.traverse((o) => {
        o.geometry?.dispose();
        o.material?.map?.dispose();
        o.material?.dispose();
      });
    }
    arcs.length = 0;
    piano.clearGlow();
  }

  function addArc(m0, m1, n) {
    const p0 = keyTop(m0), p1 = keyTop(m1);
    const mid = p0.clone().add(p1).multiplyScalar(0.5);
    mid.y += 0.75;
    mid.z = Math.max(p0.z, p1.z) + 0.1;
    const origin = p0.clone().add(p1).multiplyScalar(0.5);
    const curve = new THREE.QuadraticBezierCurve3(p0.sub(origin), mid.sub(origin), p1.sub(origin));
    const g = new THREE.Group();
    g.position.copy(origin);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 24, 0.035, 8),
      new THREE.MeshBasicMaterial({ color: 0xf2b84b, toneMapped: false }),
    );
    const label = makeSprite(String(n), 0.34, { color: '#1a1205', bg: '#f2b84b', weight: 700, padding: 0.3 });
    label.position.copy(curve.getPoint(0.5)).add(new THREE.Vector3(0, 0.28, 0));
    g.add(tube, label);
    g.userData.born = stage.elapsed;
    g.scale.setScalar(0.001);
    fx.add(g);
    arcs.push(g);
  }

  // ---------- lógica ----------
  let first = null;
  function prompt(key) {
    readout.innerHTML = `<span class="mut">${t(key)}</span>`;
  }

  function measure(a, b) {
    clearFx();
    claimAudio('intervals', clearFx);
    piano.setGlow(a, '#f2b84b', 0.9);
    piano.setGlow(b, '#5ad1c4', 0.9);
    const dir = b >= a ? 1 : -1;
    const steps = Math.abs(b - a);
    const c = audio();
    const t0 = c.currentTime + 0.05;
    const dt = 0.26;
    playTone(midiToFreq(a), { timbre: 'piano', when: t0, duration: 0.4, gain: 0.26 });
    piano.press(a);
    for (let i = 1; i <= steps; i++) {
      const m0 = a + dir * (i - 1), m1 = a + dir * i;
      playTone(midiToFreq(m1), { timbre: 'piano', when: t0 + i * dt, duration: 0.25, gain: i === steps ? 0.26 : 0.12 });
      timers.push(
        setTimeout(() => {
          addArc(m0, m1, i);
          piano.press(m1);
          if (i < steps) piano.setGlow(m1, '#f2b84b', 0.35);
        }, i * dt * 1000 + 50),
      );
    }
    // as duas notas juntas no final
    const tEnd = t0 + (steps + 1) * dt + 0.1;
    playTone(midiToFreq(a), { timbre: 'piano', when: tEnd, duration: 0.9, gain: 0.2 });
    if (steps) playTone(midiToFreq(b), { timbre: 'piano', when: tEnd, duration: 0.9, gain: 0.2 });

    readout.innerHTML = t('tons.result', {
      a: name(a),
      b: name(b),
      semis: semitoneWord(steps),
      dist: `<span class="eq">${describeDistance(steps)}</span>`,
    });
  }

  stage.onClick(piano.meshes, (hit) => {
    const m = hit.object.userData.midi ?? hit.object.parent?.userData.midi;
    if (m == null) return;
    if (first == null) {
      clearFx();
      first = m;
      piano.setGlow(m, '#f2b84b', 0.9);
      piano.press(m);
      claimAudio('intervals', clearFx);
      playTone(midiToFreq(m), { timbre: 'piano', duration: 0.5, gain: 0.26 });
      prompt('tons.pickSecond');
    } else {
      measure(first, m);
      first = null;
    }
  });
  stage.hoverCursor(piano.meshes);

  // exemplos
  const ex = card.querySelector('[data-examples]');
  for (const [a, b] of EXAMPLES) {
    const btn = document.createElement('button');
    btn.textContent = `${name(a)} → ${name(b)}`;
    btn.addEventListener('click', () => {
      first = null;
      measure(a, b);
    });
    ex.appendChild(btn);
  }

  stage.onUpdate((dt) => {
    piano.update(dt);
    for (const g of arcs) g.scale.setScalar(damp(g.scale.x, 1, 12, dt));
  });

  prompt('tons.pickFirst');
  return { stage };
}
