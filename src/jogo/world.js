import * as THREE from 'three';
import { Stage, damp } from '../lib/stage.js';
import { buildPiano } from '../lib/piano.js';
import { makeSprite } from '../lib/label.js';
import { playTone, midiToFreq, audio } from '../lib/audio.js';

/**
 * O "tabuleiro" do jogo: um teclado de duas oitavas sobre um palco escuro.
 * As fases montam em cima dele:
 *  - notas: esferas que flutuam acima da tecla, em andares (level)
 *  - arcos: pontes coloridas entre duas notas (o intervalo / o bloco de terça)
 *  - molduras: colchetes acima de duas notas (5J, 7M, 7m)
 *  - contagem: fichas numeradas que pulam tecla a tecla (os semitons)
 *  - etiquetas sobre as teclas, brilho, confete e tremida de erro
 */
const PIANO_Z = 0.9;
const NOTE_Z = -0.85;
const BASE_Y = 1.0;
const LEVEL_H = 0.95;
const TUB = 40;
const RAD = 10;

export function createWorld(container) {
  const stage = new Stage(container, {
    fov: 38,
    position: [0, 4.4, 12.4],
    target: [0, 1.75, -0.6],
    minPolar: 0.45,
    maxPolar: 1.48,
  });
  const { scene, camera } = stage;
  stage.renderer.setClearColor(0x000000, 0);
  stage.controls.minAzimuthAngle = -0.9;
  stage.controls.maxAzimuthAngle = 0.9;
  scene.fog = new THREE.Fog(0x1a130d, 22, 46);

  const spot = new THREE.SpotLight(0xffdcae, 2.4, 0, 0.62, 0.7, 0);
  spot.position.set(0, 13, 5);
  scene.add(spot, spot.target);

  // ---------- palco ----------
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(18, 72),
    new THREE.MeshStandardMaterial({ color: 0x2b2017, roughness: 0.95 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.37;
  scene.add(floor);
  for (let i = 1; i <= 5; i++) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(i * 2.7, i * 2.7 + 0.03, 128),
      new THREE.MeshBasicMaterial({ color: 0xc8861f, transparent: true, opacity: 0.2 - i * 0.03 }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -0.36;
    scene.add(ring);
  }

  const DUST = 280;
  const dustPos = new Float32Array(DUST * 3);
  for (let i = 0; i < DUST; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 30;
    dustPos[i * 3 + 1] = Math.random() * 10;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 22 - 3;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({ color: 0xf0c890, size: 0.05, transparent: true, opacity: 0.55, depthWrite: false }),
  );
  scene.add(dust);

  // ---------- teclado ----------
  const piano = buildPiano({ startMidi: 48, endMidi: 72, whiteW: 0.56, whiteL: 2.4, labels: 'solfege' });
  piano.group.position.z = PIANO_Z;
  scene.add(piano.group);
  const keyX = (m) => piano.keys.get(m)?.position.x ?? (m < 48 ? -4.5 : 4.5);
  const levelY = (l) => BASE_Y + l * LEVEL_H;

  // ---------- notas ----------
  const notes = new Map();
  const sphereGeo = new THREE.SphereGeometry(0.26, 32, 20);
  const stemGeo = new THREE.CylinderGeometry(0.022, 0.022, 1, 8);
  stemGeo.translate(0, 0.5, 0);

  function disposeSprite(s) {
    if (!s) return;
    s.parent?.remove(s);
    s.material.map?.dispose();
    s.material.dispose();
  }

  function note(id, midi, o = {}) {
    let n = notes.get(id);
    const color = new THREE.Color(o.color ?? '#e2a43b');
    if (!n) {
      const group = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({
        color,
        emissive: color.clone(),
        emissiveIntensity: 0.35,
        roughness: 0.3,
        metalness: 0.1,
        transparent: true,
      });
      const sphere = new THREE.Mesh(sphereGeo, mat);
      const stemMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.45 });
      const stem = new THREE.Mesh(stemGeo, stemMat);
      group.add(sphere);
      scene.add(group, stem);
      n = { id, group, sphere, mat, stem, stemMat, x: keyX(midi), y: 0.2, s: 0.01, glow: 0, shake: 0, label: null };
      notes.set(id, n);
    }
    n.midi = midi;
    n.level = o.level ?? 0;
    n.tx = keyX(midi) + (o.dx ?? 0); // dx: desloca notas repetidas para não se sobreporem
    n.ty = levelY(n.level);
    n.mat.color.copy(color);
    n.mat.emissive.copy(color);
    n.stemMat.color.copy(color);
    n.ghost = !!o.ghost;
    n.mat.opacity = n.ghost ? 0.3 : 1;
    n.mat.wireframe = n.ghost;
    n.mat.depthWrite = !n.ghost;
    disposeSprite(n.label);
    n.label = null;
    if (o.label) {
      n.label = makeSprite(o.label, 0.3, { bg: '#f4ecd8', color: '#2e2014', weight: 700 });
      n.label.position.y = 0.55;
      if (n.ghost) n.label.material.opacity = 0.65;
      n.group.add(n.label);
    }
    n.glow = Math.max(n.glow, 0.5);
    return n;
  }

  function removeNote(id) {
    const n = notes.get(id);
    if (!n) return;
    disposeSprite(n.label);
    scene.remove(n.group, n.stem);
    n.mat.dispose();
    n.stemMat.dispose();
    notes.delete(id);
    for (const [k, a] of arcs) if (a.a === id || a.b === id) removeArc(k);
    for (const [k, f] of frames) if (f.a === id || f.b === id) removeFrame(k);
  }

  // ---------- arcos (intervalos) e molduras ----------
  const arcs = new Map();
  const frames = new Map();

  function makeLink(o, height) {
    const color = new THREE.Color(o.color ?? '#b9a77f');
    const mat = new THREE.MeshStandardMaterial({
      color,
      emissive: color.clone(),
      emissiveIntensity: 0.3,
      roughness: 0.35,
    });
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
    scene.add(mesh);
    let label = null;
    if (o.label) {
      label = makeSprite(o.label, height, { bg: o.color ?? '#8a7a5a', color: '#fbf4e2', weight: 700 });
      label.material.opacity = 0;
      scene.add(label);
    }
    return { mesh, mat, label, grow: 0, key: '', mid: new THREE.Vector3() };
  }

  function disposeLink(r) {
    scene.remove(r.mesh);
    r.mesh.geometry.dispose();
    r.mat.dispose();
    disposeSprite(r.label);
  }

  function arc(id, aId, bId, o = {}) {
    removeArc(id);
    arcs.set(id, { ...makeLink(o, 0.27), a: aId, b: bId, lift: o.lift ?? 0.6 });
  }
  function removeArc(id) {
    const r = arcs.get(id);
    if (!r) return;
    disposeLink(r);
    arcs.delete(id);
  }

  function frame(id, aId, bId, o = {}) {
    removeFrame(id);
    frames.set(id, { ...makeLink(o, 0.26), a: aId, b: bId, above: o.above ?? 0.95, z: o.z ?? NOTE_Z - 0.55 });
  }
  function removeFrame(id) {
    const r = frames.get(id);
    if (!r) return;
    disposeLink(r);
    frames.delete(id);
  }

  function rebuildArc(r) {
    const A = notes.get(r.a);
    const B = notes.get(r.b);
    if (!A || !B) return;
    const pa = A.group.position;
    const pb = B.group.position;
    const key = `${pa.x.toFixed(3)}|${pa.y.toFixed(3)}|${pb.x.toFixed(3)}|${pb.y.toFixed(3)}`;
    if (key === r.key) return;
    r.key = key;
    const z = NOTE_Z + 0.05;
    const top = Math.max(pa.y, pb.y) + r.lift;
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(pa.x, pa.y, z),
      new THREE.Vector3((pa.x + pb.x) / 2, top, z),
      new THREE.Vector3(pb.x, pb.y, z),
    );
    r.mesh.geometry.dispose();
    r.mesh.geometry = new THREE.TubeGeometry(curve, TUB, 0.065, RAD, false);
    r.mid.copy(curve.getPoint(0.5)).add(new THREE.Vector3(0, 0.3, 0.1));
  }

  function rebuildFrame(r) {
    const A = notes.get(r.a);
    const B = notes.get(r.b);
    if (!A || !B) return;
    const pa = A.group.position;
    const pb = B.group.position;
    const key = `${pa.x.toFixed(3)}|${pb.x.toFixed(3)}|${A.ty}|${B.ty}`;
    if (key === r.key) return;
    r.key = key;
    const top = Math.max(A.ty, B.ty) + r.above;
    const path = new THREE.CurvePath();
    const p0 = new THREE.Vector3(pa.x, A.ty, r.z);
    const p1 = new THREE.Vector3(pa.x, top, r.z);
    const p2 = new THREE.Vector3(pb.x, top, r.z);
    const p3 = new THREE.Vector3(pb.x, B.ty, r.z);
    path.add(new THREE.LineCurve3(p0, p1));
    path.add(new THREE.LineCurve3(p1, p2));
    path.add(new THREE.LineCurve3(p2, p3));
    r.mesh.geometry.dispose();
    r.mesh.geometry = new THREE.TubeGeometry(path, TUB, 0.038, 8, false);
    r.mid.set((pa.x + pb.x) / 2, top + 0.24, r.z + 0.05);
  }

  function updateLink(r, dt, rebuild) {
    rebuild(r);
    r.grow = damp(r.grow, 1.001, 3.2, dt);
    const idx = r.mesh.geometry.index;
    if (idx) {
      const radial = r.mesh.geometry.parameters?.radialSegments ?? RAD;
      r.mesh.geometry.setDrawRange(0, Math.floor(Math.min(1, r.grow) * TUB) * radial * 6);
    }
    if (r.label) {
      r.label.position.copy(r.mid);
      r.label.material.opacity = THREE.MathUtils.clamp((r.grow - 0.55) * 3, 0, 1);
    }
  }

  // ---------- fichas de contagem de semitons ----------
  const tokens = [];
  function steps(from, to, o = {}) {
    clearSteps();
    const dir = Math.sign(to - from);
    const n = Math.abs(to - from);
    const gap = o.gap ?? 0.17;
    const c = audio();
    for (let k = 1; k <= n; k++) {
      const m = from + dir * k;
      const key = piano.keys.get(m);
      if (!key) continue;
      const s = makeSprite(String(k), 0.26, { bg: '#c8861f', color: '#fbf4e2', weight: 700 });
      const nat = key.userData.natural;
      s.position.set(key.position.x, nat ? 0.5 : 0.72, PIANO_Z + (nat ? 0.62 : -0.35));
      s.userData.full = s.scale.clone();
      s.userData.at = stage.elapsed + k * gap;
      s.userData.midi = m;
      s.userData.shown = false;
      s.scale.setScalar(0.0001);
      scene.add(s);
      tokens.push(s);
      if (o.sound !== false) {
        playTone(midiToFreq(m), { when: c.currentTime + k * gap, duration: 0.12, gain: 0.07 });
      }
    }
    return n * gap + 0.15;
  }
  function clearSteps() {
    for (const s of tokens) disposeSprite(s);
    tokens.length = 0;
  }

  // ---------- etiquetas sobre as teclas ----------
  const tagSprites = new Map();
  function tag(midi, text, color) {
    removeTag(midi);
    const key = piano.keys.get(midi);
    if (!key) return;
    const s = makeSprite(text, 0.24, { bg: color, color: '#fbf4e2', weight: 700 });
    const nat = key.userData.natural;
    s.position.set(key.position.x, nat ? 0.5 : 0.74, PIANO_Z + (nat ? 0.62 : -0.35));
    scene.add(s);
    tagSprites.set(midi, s);
  }
  function removeTag(midi) {
    disposeSprite(tagSprites.get(midi));
    tagSprites.delete(midi);
  }
  function clearTags() {
    for (const m of [...tagSprites.keys()]) removeTag(m);
  }

  // ---------- brilho das teclas e clique ----------
  const keyGlows = new Map();
  let hover = null;
  let keyHandler = null;
  function refreshGlow() {
    piano.clearGlow();
    for (const [m, c] of keyGlows) piano.setGlow(m, c, 0.9);
    if (hover != null && keyHandler && !keyGlows.has(hover)) piano.setGlow(hover, '#fff0c8', 0.4);
  }
  function glowKey(midi, color) {
    keyGlows.set(midi, color);
    refreshGlow();
  }
  function clearKeyGlow() {
    keyGlows.clear();
    refreshGlow();
  }
  const midiOf = (obj) => {
    let o = obj;
    while (o && o.userData.midi === undefined) o = o.parent;
    return o?.userData.midi;
  };
  stage.onClick(piano.meshes, (hit) => {
    if (!keyHandler) return;
    const m = midiOf(hit.object);
    if (m == null) return;
    piano.press(m);
    keyHandler(m);
  });
  stage.hoverCursor(
    () => (keyHandler ? piano.meshes : []),
    (obj) => {
      hover = obj ? midiOf(obj) : null;
      refreshGlow();
    },
  );

  // ---------- som sincronizado com brilho ----------
  function pulseMidi(m) {
    for (const n of notes.values()) if (n.midi === m && !n.ghost) n.glow = 1;
    piano.press(m);
  }
  /** mode: 'arp' | 'block' | 'both'. Retorna a duração em segundos. */
  function play(midis, mode = 'both', o = {}) {
    const c = audio();
    const t0 = c.currentTime + 0.06;
    const gap = o.gap ?? 0.36;
    let tt = 0;
    const sched = (m, when, dur, gain) => {
      playTone(midiToFreq(m), { when, duration: dur, gain, timbre: 'piano' });
      setTimeout(() => pulseMidi(m), Math.max(0, (when - c.currentTime) * 1000));
    };
    if (mode !== 'block') {
      midis.forEach((m, i) => sched(m, t0 + i * gap, 0.9, 0.24));
      tt = midis.length * gap + 0.12;
    }
    if (mode !== 'arp') {
      const g = midis.length > 3 ? 0.16 : 0.2;
      midis.forEach((m) => sched(m, t0 + tt, 1.7, g));
      tt += 1.7;
    }
    return tt;
  }

  // ---------- confete ----------
  const parts = [];
  const partGeo = new THREE.PlaneGeometry(0.09, 0.05);
  const PALETTE = ['#e2a43b', '#2f8a7c', '#6a58b0', '#c4622d', '#f4ecd8'];
  function burst(id) {
    const n = notes.get(id);
    const p = n ? n.group.position.clone() : new THREE.Vector3(0, 2, NOTE_Z);
    for (let i = 0; i < 46; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: PALETTE[i % PALETTE.length],
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const m = new THREE.Mesh(partGeo, mat);
      m.position.copy(p);
      const a = Math.random() * Math.PI * 2;
      const sp = 1.6 + Math.random() * 2.4;
      m.userData = {
        v: new THREE.Vector3(Math.cos(a) * sp, 2.5 + Math.random() * 3, Math.sin(a) * sp * 0.6),
        r: new THREE.Vector3(Math.random() * 9, Math.random() * 9, 0),
        life: 1.3 + Math.random() * 0.4,
      };
      scene.add(m);
      parts.push(m);
    }
  }

  function shake(id) {
    const n = notes.get(id);
    if (n) n.shake = 1;
  }
  function pulse(id) {
    const n = notes.get(id);
    if (n) n.glow = 1;
  }

  // ---------- câmera ----------
  let focusX = 0;
  function focus(lo, hi = lo) {
    focusX = THREE.MathUtils.clamp((keyX(lo) + keyX(hi)) / 2, -2.4, 2.4);
  }

  stage.onResize = (w, h) => {
    const a = w / h;
    const wide = w > 900;
    const usable = wide ? 1 - Math.min(0.42, 400 / w) : 1;
    const need = 10.4;
    const d = Math.max(12.6, need / (0.69 * a * usable));
    const off = camera.position.clone().sub(stage.controls.target).setLength(d);
    camera.position.copy(stage.controls.target).add(off);
    if (wide) camera.setViewOffset(w, h, -Math.min(210, w * 0.2), 0, w, h);
    else camera.setViewOffset(w, h, 0, h * 0.2, w, h);
  };
  stage._resize();

  // ---------- laço ----------
  const tmp = new THREE.Vector3();
  stage.onUpdate((dt, t) => {
    piano.update(dt);

    for (const n of notes.values()) {
      n.x = damp(n.x, n.tx, 6, dt);
      n.y = damp(n.y, n.ty, 5, dt);
      n.s = damp(n.s, 1, 7, dt);
      n.glow = Math.max(0, n.glow - dt * 1.3);
      n.shake = Math.max(0, n.shake - dt * 1.8);
      const bob = Math.sin(t * 1.6 + n.tx * 1.3) * 0.035;
      n.group.position.set(n.x + Math.sin(t * 50) * 0.1 * n.shake, n.y + bob, NOTE_Z);
      n.group.scale.setScalar(n.s * (1 + n.glow * 0.35));
      n.mat.emissiveIntensity = (n.ghost ? 0.25 : 0.35) + n.glow * 1.4;
      n.stem.visible = !n.ghost;
      n.stem.position.set(n.group.position.x, -0.3, NOTE_Z);
      n.stem.scale.y = Math.max(0.01, n.group.position.y + 0.3 - 0.26);
    }
    for (const r of arcs.values()) updateLink(r, dt, rebuildArc);
    for (const r of frames.values()) updateLink(r, dt, rebuildFrame);

    for (const s of tokens) {
      const u = s.userData;
      if (stage.elapsed < u.at) continue;
      if (!u.shown) {
        u.shown = true;
        piano.press(u.midi);
      }
      const k = Math.min(1, (stage.elapsed - u.at) * 6);
      const pop = k < 1 ? 1 + Math.sin(k * Math.PI) * 0.4 : 1;
      s.scale.copy(u.full).multiplyScalar(k * pop + 0.0001);
    }

    for (let i = parts.length - 1; i >= 0; i--) {
      const m = parts[i];
      const u = m.userData;
      u.v.y -= 7 * dt;
      m.position.addScaledVector(u.v, dt);
      m.rotation.x += u.r.x * dt;
      m.rotation.y += u.r.y * dt;
      u.life -= dt;
      m.material.opacity = Math.max(0, Math.min(1, u.life));
      if (u.life <= 0) {
        scene.remove(m);
        m.material.dispose();
        parts.splice(i, 1);
      }
    }

    dust.rotation.y = t * 0.015;
    dust.position.y = Math.sin(t * 0.3) * 0.2;

    const target = stage.controls.target;
    const nx = damp(target.x, focusX, 2.5, dt);
    tmp.set(nx - target.x, 0, 0);
    target.add(tmp);
    camera.position.add(tmp);
  });

  function reset() {
    for (const id of [...notes.keys()]) removeNote(id);
    for (const id of [...arcs.keys()]) removeArc(id);
    for (const id of [...frames.keys()]) removeFrame(id);
    clearSteps();
    clearTags();
    clearKeyGlow();
  }

  return {
    stage,
    note,
    removeNote,
    hasNote: (id) => notes.has(id),
    arc,
    removeArc,
    frame,
    removeFrame,
    steps,
    clearSteps,
    tag,
    clearTags,
    glowKey,
    clearKeyGlow,
    setKeyHandler: (fn) => {
      keyHandler = fn;
      refreshGlow();
    },
    play,
    burst,
    shake,
    pulse,
    focus,
    reset,
  };
}
