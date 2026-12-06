import * as THREE from 'three';
import { Stage, damp } from '../lib/stage.js';
import { makeSprite } from '../lib/label.js';
import { t } from '../lib/i18n.js';

const ERA = (i) => (i <= 2 ? '#c8861f' : i <= 6 ? '#6a58b0' : i <= 9 ? '#2f8a7c' : '#c0492f');
const SPACING = 3.1;

export default function init(card) {
  const stage = new Stage(card.querySelector('[data-stage]'), { controls: false, position: [0, 2.6, 7], fov: 42 });
  const { scene, camera } = stage;
  scene.fog = new THREE.Fog(0xe6d8b8, 9, 26);
  const eventCard = card.querySelector('[data-event]');
  const events = t('linha.events');

  const pts = events.map((_, i) => new THREE.Vector3(i * SPACING, 0, Math.sin(i * 0.9) * 1.4));

  // chão e caminho
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 60),
    new THREE.MeshStandardMaterial({ color: 0xd9c9a3, roughness: 1 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(events.length * SPACING * 0.5, -0.05, 0);
  scene.add(ground);
  const pathPts = [pts[0].clone().add(new THREE.Vector3(-4, 0, 0)), ...pts, pts.at(-1).clone().add(new THREE.Vector3(4, 0, 0))];
  const path = new THREE.CatmullRomCurve3(pathPts.map((p) => p.clone().setY(0.01)));
  scene.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(path, 300, 0.05, 8),
      new THREE.MeshStandardMaterial({ color: 0x8a7352, emissive: 0x000000, roughness: 0.5 }),
    ),
  );

  // estrelas (céu de fundo)
  const starGeo = new THREE.BufferGeometry();
  const sp = new Float32Array(900 * 3);
  for (let i = 0; i < 900; i++) {
    sp[i * 3] = Math.random() * 60 - 10;
    sp[i * 3 + 1] = 2 + Math.random() * 14;
    sp[i * 3 + 2] = -14 - Math.random() * 10;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0x5a4630, size: 0.06, fog: false })));

  // marcos
  const markers = [];
  const pickables = [];
  events.forEach(([year, title], i) => {
    const color = new THREE.Color(ERA(i));
    const g = new THREE.Group();
    g.position.copy(pts[i]);
    scene.add(g);
    const h = 1.3 + (i % 3) * 0.35;
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.5, 0.08, 32),
      new THREE.MeshStandardMaterial({ color: 0xcbb894, roughness: 0.6 }),
    );
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.08, h, 12),
      new THREE.MeshStandardMaterial({ color: 0x5a4630, roughness: 0.4, metalness: 0.4 }),
    );
    pillar.position.y = h / 2;
    const topMat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.3, roughness: 0.3, flatShading: true });
    const top = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 0), topMat);
    top.position.y = h + 0.3;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.025, 8, 48),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, toneMapped: false }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.06;
    const yearS = makeSprite(year, 0.3, { color: ERA(i), weight: 600 });
    yearS.position.y = h + 1.0;
    const titleS = makeSprite(title, 0.36, { color: '#2e2014', weight: 600 });
    titleS.position.y = h + 1.42;
    g.add(base, pillar, top, ring, yearS, titleS);
    for (const m of [base, pillar, top]) {
      m.userData.i = i;
      pickables.push(m);
    }
    markers.push({ g, top, topMat, ring, h, sel: 0 });
  });

  // seleção
  let current = 0;
  function show(i) {
    current = THREE.MathUtils.clamp(i, 0, events.length - 1);
    const [year, title, text] = events[current];
    eventCard.innerHTML = `<span class="ev-year" style="color:${ERA(current)}">${year}</span><strong>${title}</strong><p>${text}</p>`;
    card.querySelector('[data-act="prev"]').disabled = current === 0;
    card.querySelector('[data-act="next"]').disabled = current === events.length - 1;
  }
  card.querySelector('[data-act="prev"]').addEventListener('click', () => show(current - 1));
  card.querySelector('[data-act="next"]').addEventListener('click', () => show(current + 1));
  stage.onClick(pickables, (hit) => show(hit.object.userData.i));
  stage.hoverCursor(pickables);

  // câmera acompanha o marco atual
  const look = new THREE.Vector3();
  const camTarget = new THREE.Vector3();
  const lookTarget = new THREE.Vector3();
  camera.position.set(pts[0].x + 1.5, 2.8, pts[0].z + 7);
  look.set(pts[0].x + 1.5, 1.3, pts[0].z);
  stage.onUpdate((dt, tt) => {
    const p = pts[current];
    lookTarget.set(p.x + 1.4, 0.75, p.z * 0.5);
    camTarget.set(p.x + 0.4, 2.3, p.z * 0.5 + 7.6);
    camera.position.lerp(camTarget, 1 - Math.exp(-3 * dt));
    look.lerp(lookTarget, 1 - Math.exp(-3 * dt));
    camera.lookAt(look);

    markers.forEach((m, i) => {
      m.sel = damp(m.sel, i === current ? 1 : 0, 6, dt);
      m.top.rotation.y = tt * 0.6 + i;
      m.top.position.y = m.h + 0.3 + Math.sin(tt * 1.5 + i) * 0.06 + m.sel * 0.15;
      m.top.scale.setScalar(1 + m.sel * 0.45);
      m.topMat.emissiveIntensity = 0.3 + m.sel * 1.2;
      m.ring.material.opacity = m.sel * 0.9;
      m.ring.scale.setScalar(1 + Math.sin(tt * 3) * 0.04 * m.sel);
    });
  });

  show(0);
  return { stage };
}
