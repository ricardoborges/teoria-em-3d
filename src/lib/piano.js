import * as THREE from 'three';
import { isNatural, pcOf, SHARPS, name } from './notes.js';
import { makePlaneLabel } from './label.js';
import { damp } from './stage.js';

/**
 * Teclado 3D.
 * @returns {{group, keys: Map<number, THREE.Mesh>, meshes, width, update, press, setGlow, clearGlow}}
 */
export function buildPiano({
  startMidi = 60,
  endMidi = 83,
  whiteW = 0.52,
  whiteL = 2.6,
  labels = 'solfege', // 'solfege' | 'letter' | null
  labelBlack = false,
} = {}) {
  const group = new THREE.Group();
  const keys = new Map();
  const meshes = [];

  const whites = [];
  for (let m = startMidi; m <= endMidi; m++) if (isNatural(pcOf(m))) whites.push(m);
  const width = whites.length * whiteW;
  const x0 = -width / 2 + whiteW / 2;

  const whiteGeo = new RoundedKey(whiteW * 0.93, 0.32, whiteL);
  const blackGeo = new RoundedKey(whiteW * 0.56, 0.34, whiteL * 0.62);

  const whiteX = new Map();
  whites.forEach((m, i) => whiteX.set(m, x0 + i * whiteW));

  for (let m = startMidi; m <= endMidi; m++) {
    const pc = pcOf(m);
    const natural = isNatural(pc);
    const mat = new THREE.MeshStandardMaterial({
      color: natural ? 0xf3eee3 : 0x16151a,
      roughness: natural ? 0.45 : 0.3,
      metalness: 0.0,
      emissive: 0x000000,
    });
    const mesh = new THREE.Mesh(natural ? whiteGeo : blackGeo, mat);
    let x;
    if (natural) {
      x = whiteX.get(m);
      mesh.position.set(x, 0, 0);
    } else {
      x = whiteX.get(m - 1) + whiteW / 2;
      mesh.position.set(x, 0.24, -whiteL * 0.19);
    }
    mesh.userData = {
      midi: m,
      pc,
      natural,
      baseY: mesh.position.y,
      press: 0,
      glow: new THREE.Color(0, 0, 0),
      glowTarget: new THREE.Color(0, 0, 0),
    };

    if (labels && (natural || labelBlack)) {
      const txt = labels === 'letter' ? SHARPS[pc] : name(pc);
      const lab = makePlaneLabel(txt, natural ? 0.2 : 0.14, {
        color: natural ? '#3a3328' : '#d9d2c4',
        weight: 600,
      });
      lab.rotation.x = -Math.PI / 2;
      lab.position.set(0, natural ? 0.19 : 0.2,natural ? whiteL / 2 - 0.3 : whiteL * 0.31 - 0.22);
      mesh.add(lab);
    }

    keys.set(m, mesh);
    meshes.push(mesh);
    group.add(mesh);
  }

  // base / moldura
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.3, 0.3, whiteL + 0.25),
    new THREE.MeshStandardMaterial({ color: 0x2a2018, roughness: 0.6 }),
  );
  frame.position.set(0, -0.2, -0.05);
  group.add(frame);
  const back = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.3, 0.55, 0.35),
    new THREE.MeshStandardMaterial({ color: 0x2a2018, roughness: 0.55 }),
  );
  back.position.set(0, 0.05, -whiteL / 2 - 0.2);
  group.add(back);

  const tmp = new THREE.Color();
  function update(dt) {
    for (const k of meshes) {
      const u = k.userData;
      u.press = damp(u.press, 0, 9, dt);
      k.position.y = u.baseY - u.press * 0.1;
      k.rotation.x = u.press * 0.05;
      u.glow.lerp(u.glowTarget, 1 - Math.exp(-10 * dt));
      tmp.copy(u.glow);
      k.material.emissive.copy(tmp);
    }
  }

  function press(midi) {
    const k = keys.get(midi);
    if (k) k.userData.press = 1;
  }

  function setGlow(midi, color, intensity = 1) {
    const k = keys.get(midi);
    if (!k) return;
    k.userData.glowTarget.set(color).multiplyScalar(k.userData.natural ? intensity * 0.55 : intensity);
  }

  function clearGlow() {
    for (const k of meshes) k.userData.glowTarget.setRGB(0, 0, 0);
  }

  return { group, keys, meshes, width, update, press, setGlow, clearGlow, whiteW, whiteL };
}

/** Caixa com cantos levemente arredondados (Extrude de um retângulo arredondado). */
class RoundedKey extends THREE.BufferGeometry {
  constructor(w, h, l) {
    super();
    const r = Math.min(w, l) * 0.08;
    const s = new THREE.Shape();
    const x = -w / 2, y = -l / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + l - r);
    s.quadraticCurveTo(x + w, y + l, x + w - r, y + l);
    s.lineTo(x + r, y + l);
    s.quadraticCurveTo(x, y + l, x, y + l - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: h,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.015,
      bevelSegments: 2,
      curveSegments: 4,
    });
    // extrusão sai em +Z; deitar a tecla: comprimento ao longo de Z, altura em Y
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, -h / 2, 0);
    geo.computeVertexNormals();
    this.copy(geo);
  }
}
