import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Stage, damp } from '../lib/stage.js';
import { playTone, claimAudio, midiToFreq } from '../lib/audio.js';
import { makePlaneLabel } from '../lib/label.js';
import { t, lang } from '../lib/i18n.js';

const MIDI = [60, 62, 64, 65, 67, 69, 71];
const SYL = ['Ut', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const W = 1.12;
const D = 1.7;
const BOTTOM = -1.7;

export default function init(card) {
  const stage = new Stage(card.querySelector('[data-stage]'), {
    position: [3.2, 2.4, 8.6],
    target: [0, -0.1, 0],
    maxPolar: 1.5,
  });
  const { scene } = stage;
  const readout = card.querySelector('[data-readout]');
  const verses = t('guido.verses');

  const floor = new THREE.Mesh(new THREE.CircleGeometry(8, 64), new THREE.MeshStandardMaterial({ color: 0x0f131c, roughness: 1 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = BOTTOM;
  scene.add(floor);

  const steps = [];
  MIDI.forEach((midi, i) => {
    const top = -1.05 + i * 0.42;
    const h = top - BOTTOM;
    const later = i === 6;
    const color = new THREE.Color().setHSL(0.72 - i * 0.09, 0.45, 0.42);
    const mat = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.55,
      emissive: color.clone(),
      emissiveIntensity: 0.08,
      transparent: later,
      opacity: later ? 0.55 : 1,
    });
    const m = new THREE.Mesh(new RoundedBoxGeometry(W - 0.06, h, D, 3, 0.05), mat);
    m.position.set((i - 3) * W, BOTTOM + h / 2, 0);
    m.userData = { i, top, glow: 0 };
    scene.add(m);

    const syl = makePlaneLabel(SYL[i], 0.42, { color: '#fdf6e8', weight: 700, font: '"Fraunces", Georgia, serif' });
    syl.position.set(0, h / 2 - 0.35, D / 2 + 0.01);
    m.add(syl);
    const letter = makePlaneLabel(LETTERS[i], 0.22, { color: '#e8dcc4', weight: 500 });
    letter.position.set(0, h / 2 - 0.72, D / 2 + 0.01);
    m.add(letter);
    steps.push({ m, mat, syl, top });
  });

  // orbe que pula de degrau em degrau
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 24, 16),
    new THREE.MeshStandardMaterial({ color: 0xfff1c8, emissive: 0xf2b84b, emissiveIntensity: 1.6 }),
  );
  const orbLight = new THREE.PointLight(0xf2b84b, 6, 4);
  orb.add(orbLight);
  scene.add(orb);
  let orbFrom = new THREE.Vector3(), orbTo = new THREE.Vector3(), orbT = 1;
  const stepTop = (i) => new THREE.Vector3((i - 3) * W, steps[i].top + 0.22, 0.2);
  orb.position.copy(stepTop(0));
  orbTo.copy(orb.position);

  // ---------- interação ----------
  let utIsDo = false;
  let timers = [];
  const clearTimers = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };

  function sylName(i) {
    if (i === 0 && utIsDo) return lang === 'pt' ? 'Dó' : 'Do';
    return SYL[i];
  }

  function hit(i) {
    const s = steps[i];
    s.m.userData.glow = 1;
    orbFrom.copy(orb.position);
    orbTo.copy(stepTop(i));
    orbT = 0;
    playTone(midiToFreq(MIDI[i]), { timbre: 'flauta', duration: 0.6, gain: 0.26 });
    const [latin, trans] = verses[i];
    const first = latin.split(' ')[0];
    const rest = latin.slice(first.length);
    readout.innerHTML = `<span class="eq">${first}</span>${rest} <span class="mut">— ${trans}${i === 6 ? ` ${t('guido.siNote')}` : ''}</span>`;
  }

  stage.onClick(
    steps.map((s) => s.m),
    (h) => {
      const m = h.object.userData.i != null ? h.object : h.object.parent;
      clearTimers();
      claimAudio('guido', clearTimers);
      hit(m.userData.i);
    },
  );
  stage.hoverCursor(steps.map((s) => s.m));

  card.querySelector('[data-act="sing"]').addEventListener('click', () => {
    clearTimers();
    claimAudio('guido', clearTimers);
    MIDI.forEach((_, i) => timers.push(setTimeout(() => hit(i), i * 720)));
  });

  const utBtn = card.querySelector('[data-act="utdo"]');
  utBtn.addEventListener('click', () => {
    utIsDo = !utIsDo;
    utBtn.setAttribute('aria-pressed', String(utIsDo));
    const s = steps[0];
    const old = s.syl;
    const next = makePlaneLabel(sylName(0), 0.42, { color: '#fdf6e8', weight: 700, font: '"Fraunces", Georgia, serif' });
    next.position.copy(old.position);
    s.m.remove(old);
    old.material.map.dispose();
    s.m.add(next);
    s.syl = next;
    s.m.userData.glow = 1;
  });

  // ---------- animação ----------
  const amber = new THREE.Color(0xf2b84b);
  stage.onUpdate((dt, tt) => {
    orbT = Math.min(1, orbT + dt * 3.2);
    const e = orbT;
    orb.position.lerpVectors(orbFrom, orbTo, e);
    orb.position.y += Math.sin(e * Math.PI) * 0.7;
    if (orbT >= 1) orb.position.y = orbTo.y + Math.sin(tt * 3) * 0.05;

    for (const s of steps) {
      const u = s.m.userData;
      u.glow = damp(u.glow, 0, 2.5, dt);
      s.mat.emissive.copy(amber).multiplyScalar(0.08 + u.glow * 0.6);
      s.m.scale.y = 1 + u.glow * 0.02;
    }
  });

  readout.innerHTML = `<span class="mut">${t('common.soundHint')}</span>`;
  return { stage };
}
