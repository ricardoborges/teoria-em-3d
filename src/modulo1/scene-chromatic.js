import * as THREE from 'three';
import { Stage, damp } from '../lib/stage.js';
import { playTone, claimAudio, midiToFreq } from '../lib/audio.js';
import { makeSprite } from '../lib/label.js';
import { name, flatName, fullName, isNatural, pcOf, semitoneWord } from '../lib/notes.js';
import { t } from '../lib/i18n.js';

const R = 3;
const angleOf = (i) => Math.PI / 2 - (i * Math.PI * 2) / 12; // sentido horário, Dó no topo
const posOf = (i, r = R) => new THREE.Vector3(Math.cos(angleOf(i)) * r, Math.sin(angleOf(i)) * r, 0);

export default function init(card) {
  const stage = new Stage(card.querySelector('[data-stage]'), {
    position: [0, -1.2, 10.5],
    target: [0, 0, 0],
    minPolar: 0.6,
    maxPolar: 2.4,
  });
  const { scene } = stage;
  const readout = card.querySelector('[data-readout]');

  const ring = new THREE.Group();
  ring.rotation.x = -0.28;
  scene.add(ring);

  ring.add(
    new THREE.Mesh(new THREE.TorusGeometry(R, 0.035, 10, 160), new THREE.MeshStandardMaterial({ color: 0x3a4357, roughness: 0.5 })),
  );

  // arcos especiais Mi–Fá e Si–Dó
  for (const [a] of [[4, 5], [11, 12]]) {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(R, 0.09, 10, 32, (Math.PI * 2) / 12),
      new THREE.MeshStandardMaterial({ color: 0x5ad1c4, emissive: 0x5ad1c4, emissiveIntensity: 0.6 }),
    );
    arc.rotation.z = angleOf(a + 1);
    ring.add(arc);
    const lab = makeSprite(t('alteracoes.noBlack'), 0.3, { color: '#5ad1c4', weight: 500 });
    lab.position.copy(posOf(a + 0.5, R - 1.15));
    ring.add(lab);
  }

  // nós das 12 notas
  const nodes = [];
  const natGeo = new THREE.SphereGeometry(0.42, 32, 20);
  const accGeo = new THREE.SphereGeometry(0.32, 32, 20);
  for (let pc = 0; pc < 12; pc++) {
    const nat = isNatural(pc);
    const mat = new THREE.MeshStandardMaterial({
      color: nat ? 0xf3eee3 : 0x1b1a20,
      roughness: nat ? 0.35 : 0.2,
      metalness: nat ? 0 : 0.3,
      emissive: new THREE.Color(0),
    });
    const m = new THREE.Mesh(nat ? natGeo : accGeo, mat);
    m.position.copy(posOf(pc));
    m.userData = { pc, bump: 0, glow: 0 };
    ring.add(m);
    nodes.push(m);
    const label = nat
      ? makeSprite(name(pc), 0.46, { color: '#f4efe4', weight: 600 })
      : makeSprite(`${name(pc)}\n${flatName(pc)}`, 0.5, { color: '#b9b2a4', weight: 500 });
    label.position.copy(posOf(pc, R + (nat ? 0.95 : 1.05)));
    ring.add(label);
  }

  const center = makeSprite(t('alteracoes.center'), 0.42, { color: '#9aa1b2', weight: 500 });
  ring.add(center);

  // marcador
  const markerMat = new THREE.MeshStandardMaterial({ color: 0xf2b84b, emissive: 0xf2b84b, emissiveIntensity: 1.2 });
  const marker = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 12, 48), markerMat);
  marker.visible = false;
  ring.add(marker);
  const markerLight = new THREE.PointLight(0xf2b84b, 8, 3);
  marker.add(markerLight);

  // rastros dos passos
  const trails = [];
  function addTrail(from, to) {
    const lo = Math.min(from, to);
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(R, 0.075, 10, 24, (Math.PI * 2) / 12),
      new THREE.MeshBasicMaterial({ color: to > from ? 0xf2b84b : 0x5ad1c4, transparent: true, opacity: 0.95, toneMapped: false }),
    );
    arc.rotation.z = angleOf(lo + 1);
    arc.position.z = 0.02;
    arc.userData.life = 1;
    ring.add(arc);
    trails.push(arc);
  }

  // ---------- estado ----------
  let start = null; // pc inicial
  let ops = []; // '#' | 'b'
  let idx = 0; // índice alvo (inteiro, pode passar de 0..11)
  let markIdx = 0; // posição animada

  function render() {
    if (start == null) {
      readout.innerHTML = `<span class="mut">${t('alteracoes.pick')}</span>`;
      return;
    }
    const res = pcOf(idx);
    const startName = name(start);
    if (!ops.length) {
      readout.innerHTML = `${fullName(start)}`;
      return;
    }
    const resName = isNatural(res) ? name(res) : fullName(res);
    const net = ops.reduce((a, o) => a + (o === '#' ? 1 : -1), 0);
    readout.innerHTML = `${startName}<span class="eq">${ops.join('')}</span> = <strong>${resName}</strong> <span class="mut">· ${
      net > 0 ? '+' : net < 0 ? '−' : ''
    }${semitoneWord(Math.abs(net))}</span>`;
  }

  function sound(i) {
    claimAudio('chromatic', () => {});
    playTone(midiToFreq(60 + i), { timbre: 'piano', duration: 0.6, gain: 0.28 });
    const n = nodes[pcOf(i)];
    n.userData.bump = 1;
    n.userData.glow = 1;
  }

  function choose(pc) {
    start = pc;
    ops = [];
    // escolhe o equivalente mais próximo do marcador atual, para animar pelo caminho curto
    let best = pc;
    for (const c of [pc - 12, pc, pc + 12]) if (Math.abs(c - markIdx) < Math.abs(best - markIdx)) best = c;
    if (!marker.visible) markIdx = best;
    idx = best;
    marker.visible = true;
    sound(idx);
    render();
  }

  function step(dir) {
    if (start == null) choose(0);
    if (ops.length >= 6) return;
    const from = idx;
    idx += dir;
    ops.push(dir > 0 ? '#' : 'b');
    addTrail(from, idx);
    sound(idx);
    render();
  }

  card.querySelector('[data-act="sharp"]').addEventListener('click', () => step(1));
  card.querySelector('[data-act="flat"]').addEventListener('click', () => step(-1));
  card.querySelector('[data-act="reset"]').addEventListener('click', () => {
    if (start == null) return;
    choose(start);
  });
  stage.onClick(nodes, (hit) => choose(hit.object.userData.pc));
  stage.hoverCursor(nodes);

  // ---------- animação ----------
  const amber = new THREE.Color(0xf2b84b);
  stage.onUpdate((dt, tt) => {
    markIdx = damp(markIdx, idx, 7, dt);
    marker.position.copy(posOf(markIdx));
    marker.rotation.z = tt * 0.8;
    marker.scale.setScalar(1 + Math.sin(tt * 4) * 0.04);

    for (const n of nodes) {
      const u = n.userData;
      u.bump = damp(u.bump, 0, 6, dt);
      u.glow = damp(u.glow, 0, 2.5, dt);
      n.scale.setScalar(1 + u.bump * 0.35);
      n.material.emissive.copy(amber).multiplyScalar(u.glow * (isNatural(u.pc) ? 0.5 : 1));
    }
    for (let i = trails.length - 1; i >= 0; i--) {
      const tr = trails[i];
      tr.userData.life -= dt * 0.45;
      tr.material.opacity = Math.max(0, tr.userData.life) * 0.95;
      if (tr.userData.life <= 0) {
        ring.remove(tr);
        tr.geometry.dispose();
        tr.material.dispose();
        trails.splice(i, 1);
      }
    }
    ring.rotation.y = Math.sin(tt * 0.3) * 0.08;
  });

  render();
  return { stage };
}
