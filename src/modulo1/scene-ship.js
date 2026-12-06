import * as THREE from 'three';
import { Stage, damp } from '../lib/stage.js';
import { playTone, click, StepClock, claimAudio, releaseAudio, midiToFreq } from '../lib/audio.js';
import { makeSprite } from '../lib/label.js';
import { t } from '../lib/i18n.js';

import { CHORDS, MELODY, BPM } from './song.js';

export default function init(card) {
  const stage = new Stage(card.querySelector('[data-stage]'), {
    position: [7.5, 4.2, 9.5],
    target: [-0.6, 0.9, 0],
    maxPolar: 1.45,
  });
  const { scene } = stage;
  scene.fog = new THREE.Fog(0x11151e, 16, 42);

  // ---------- mar ----------
  const seaGeo = new THREE.PlaneGeometry(70, 70, 100, 100);
  seaGeo.rotateX(-Math.PI / 2);
  const base = seaGeo.attributes.position.array.slice();
  const sea = new THREE.Mesh(
    seaGeo,
    new THREE.MeshStandardMaterial({ color: 0x1f5675, roughness: 0.35, metalness: 0.1, flatShading: true }),
  );
  scene.add(sea);

  let swell = 0; // pulso do ritmo
  const waveH = (x, z, tt) =>
    (0.16 * Math.sin(0.55 * x + 1.0 * tt) +
      0.11 * Math.sin(0.75 * z - 0.8 * tt + 1.0) +
      0.06 * Math.sin(1.6 * x + 1.2 * z + 1.9 * tt)) *
    (1 + swell * 0.9);

  // ---------- navio (harmonia) ----------
  const ship = new THREE.Group();
  scene.add(ship);
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-2.0, 0.55);
  hullShape.lineTo(2.35, 0.65);
  hullShape.quadraticCurveTo(2.05, -0.1, 1.2, -0.45);
  hullShape.lineTo(-1.55, -0.45);
  hullShape.quadraticCurveTo(-2.1, -0.3, -2.0, 0.55);
  const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 1.25, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 3, curveSegments: 12,
  });
  hullGeo.translate(0, 0, -0.625);
  const hull = new THREE.Mesh(hullGeo, new THREE.MeshStandardMaterial({ color: 0x7a3426, roughness: 0.6 }));
  ship.add(hull);
  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(4.3, 0.08, 1.45),
    new THREE.MeshStandardMaterial({ color: 0xece6d9, roughness: 0.5 }),
  );
  stripe.position.set(0.15, 0.4, 0);
  ship.add(stripe);
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(4.1, 0.07, 1.2),
    new THREE.MeshStandardMaterial({ color: 0xb98a5a, roughness: 0.8 }),
  );
  deck.position.set(0.15, 0.63, 0);
  deck.rotation.z = Math.atan2(0.1, 4.35);
  ship.add(deck);
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.6, 0.85),
    new THREE.MeshStandardMaterial({ color: 0xe8dfcc, roughness: 0.6 }),
  );
  cabin.position.set(-1.25, 0.95, 0);
  ship.add(cabin);
  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.06, 3.4, 10),
    new THREE.MeshStandardMaterial({ color: 0x5a3d26 }),
  );
  mast.position.set(0.1, 2.3, 0);
  ship.add(mast);

  const sailShape = new THREE.Shape();
  sailShape.moveTo(0, 0);
  sailShape.lineTo(0, 2.6);
  sailShape.quadraticCurveTo(0.9, 1.2, 1.7, 0.05);
  sailShape.lineTo(0, 0);
  const sailMat = new THREE.MeshStandardMaterial({
    color: 0xf4efe4, roughness: 0.7, side: THREE.DoubleSide, emissive: new THREE.Color(0),
  });
  const sail = new THREE.Mesh(new THREE.ShapeGeometry(sailShape, 16), sailMat);
  sail.position.set(0.16, 0.95, 0);
  ship.add(sail);

  const chordLabel = makeSprite('C', 0.7, { color: '#1a1205', bg: '#f2b84b', weight: 700, padding: 0.5 });
  chordLabel.position.set(0.1, 4.45, 0);
  chordLabel.material.opacity = 0;
  ship.add(chordLabel);

  // ---------- passageiros (melodia) ----------
  const people = [];
  const personGeo = new THREE.CapsuleGeometry(0.11, 0.22, 4, 10);
  const headGeo = new THREE.SphereGeometry(0.1, 14, 10);
  const melodyColor = new THREE.Color('#ff9f6b');
  for (let i = 0; i < 5; i++) {
    const mat = new THREE.MeshStandardMaterial({ color: 0xffc9a8, roughness: 0.5, emissive: new THREE.Color(0) });
    const p = new THREE.Group();
    const body = new THREE.Mesh(personGeo, mat);
    body.position.y = 0.22;
    const head = new THREE.Mesh(headGeo, mat);
    head.position.y = 0.5;
    p.add(body, head);
    p.position.set(-0.3 + i * 0.5, 0.66, (Math.random() - 0.5) * 0.7);
    p.userData = { target: new THREE.Vector3(), jump: 0, jumpH: 0, glow: 0, mat, wait: Math.random() * 2 };
    newTarget(p);
    ship.add(p);
    people.push(p);
  }
  function newTarget(p) {
    p.userData.target.set(-0.5 + Math.random() * 2.4, 0, (Math.random() - 0.5) * 0.8);
  }

  // ---------- farol (ritmo) ----------
  const island = new THREE.Group();
  island.position.set(-7, 0, -5);
  scene.add(island);
  const rock = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1.6, 1),
    new THREE.MeshStandardMaterial({ color: 0x4a4f5a, roughness: 0.95, flatShading: true }),
  );
  rock.scale.set(1.3, 0.55, 1.1);
  island.add(rock);
  for (let i = 0; i < 4; i++) {
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42 - i * 0.05, 0.47 - i * 0.05, 0.7, 20),
      new THREE.MeshStandardMaterial({ color: i % 2 ? 0xc8402f : 0xf1ece2, roughness: 0.6 }),
    );
    seg.position.y = 0.9 + i * 0.7;
    island.add(seg);
  }
  const lampMat = new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: new THREE.Color('#f2d14b'), emissiveIntensity: 0.2 });
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 14), lampMat);
  lamp.position.y = 3.65;
  island.add(lamp);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.45, 20), new THREE.MeshStandardMaterial({ color: 0x2b2f38 }));
  roof.position.y = 4.15;
  island.add(roof);
  const beamGeo = new THREE.ConeGeometry(1.4, 9, 24, 1, true);
  beamGeo.translate(0, -4.5, 0);
  beamGeo.rotateZ(Math.PI / 2);
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xf2d14b, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });
  const beam = new THREE.Mesh(beamGeo, beamMat);
  beam.position.y = 3.65;
  island.add(beam);
  const lampLight = new THREE.PointLight(0xf2d14b, 0, 14, 1.5);
  lampLight.position.y = 3.65;
  island.add(lampLight);

  // ---------- estado / áudio ----------
  const layers = { melody: true, harmony: true, rhythm: true };
  let playing = false;
  let beatPulse = 0;
  let chordIdx = 0;
  let noteCount = 0;
  const sailTarget = new THREE.Color(0);
  const dots = [...card.querySelectorAll('[data-beats] i')];

  const clockSeq = new StepClock({
    bpm: BPM,
    stepsPerBeat: 2,
    steps: 32,
    onStep: (step, when) => {
      const dur = clockSeq.stepDur;
      if (layers.harmony && step % 8 === 0) {
        for (const n of CHORDS[step / 8].notes) playTone(midiToFreq(n), { timbre: 'pad', when, duration: dur * 7.5, gain: 0.07 });
      }
      if (layers.melody && MELODY[step] != null) {
        playTone(midiToFreq(MELODY[step]), { timbre: 'flauta', when, duration: dur * 0.9, gain: 0.2 });
      }
      if (layers.rhythm && step % 2 === 0) click(when, step % 8 === 0);
    },
    onVisual: (step) => {
      if (step % 2 === 0) {
        const beat = (step / 2) % 4;
        dots.forEach((d, i) => d.classList.toggle('on', layers.rhythm && i === beat));
        if (layers.rhythm) beatPulse = step % 8 === 0 ? 1.2 : 0.8;
      }
      if (step % 8 === 0) {
        chordIdx = step / 8;
        if (layers.harmony) {
          chordLabel.userData.setText(CHORDS[chordIdx].name, { bg: CHORDS[chordIdx].color });
          sailTarget.set(CHORDS[chordIdx].color).multiplyScalar(0.55);
        }
      }
      const m = MELODY[step];
      if (layers.melody && m != null) {
        const p = people[noteCount++ % people.length];
        p.userData.jump = 1;
        p.userData.jumpH = 0.25 + ((m - 64) / 12) * 0.5;
        p.userData.glow = 1;
      }
    },
  });

  const playBtn = card.querySelector('[data-act="play"]');
  function stop() {
    playing = false;
    clockSeq.stop();
    playBtn.textContent = t('common.play');
    dots.forEach((d) => d.classList.remove('on'));
    releaseAudio('ship');
  }
  playBtn.addEventListener('click', () => {
    if (playing) return stop();
    claimAudio('ship', stop);
    playing = true;
    clockSeq.start();
    playBtn.textContent = t('common.stop');
  });
  card.querySelectorAll('[data-layer]').forEach((b) =>
    b.addEventListener('click', () => {
      const k = b.dataset.layer;
      layers[k] = !layers[k];
      b.setAttribute('aria-pressed', String(layers[k]));
    }),
  );
  stage.onHide = () => playing && stop();

  // ---------- animação ----------
  const pos = seaGeo.attributes.position;
  const tmpV = new THREE.Vector3();
  stage.onUpdate((dt, tt) => {
    beatPulse = damp(beatPulse, 0, 6, dt);
    swell = damp(swell, playing && layers.rhythm ? beatPulse : 0, 12, dt);

    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3], z = base[i * 3 + 2];
      pos.array[i * 3 + 1] = waveH(x, z, tt);
    }
    pos.needsUpdate = true;

    // navio boia: altura e inclinação pelas ondas
    const h0 = waveH(0, 0, tt);
    const slopeX = (waveH(1, 0, tt) - waveH(-1, 0, tt)) / 2;
    const slopeZ = (waveH(0, 1, tt) - waveH(0, -1, tt)) / 2;
    ship.position.y = damp(ship.position.y, h0 + 0.05, 6, dt);
    ship.rotation.z = damp(ship.rotation.z, Math.atan(slopeX) * 0.8, 4, dt);
    ship.rotation.x = damp(ship.rotation.x, -Math.atan(slopeZ) * 0.8, 4, dt);

    const harmonyOn = playing && layers.harmony;
    sailMat.emissive.lerp(harmonyOn ? sailTarget : tmpColor.setRGB(0, 0, 0), 1 - Math.exp(-5 * dt));
    chordLabel.material.opacity = damp(chordLabel.material.opacity, harmonyOn ? 1 : 0, 6, dt);
    sail.scale.x = 1 + Math.sin(tt * 1.3) * 0.04;

    for (const p of people) {
      const u = p.userData;
      u.wait -= dt;
      tmpV.copy(u.target);
      const d = Math.hypot(tmpV.x - p.position.x, tmpV.z - p.position.z);
      if (d < 0.05) {
        if (u.wait <= 0) {
          newTarget(p);
          u.wait = 1 + Math.random() * 2.5;
        }
      } else {
        const step = Math.min(d, dt * 0.45);
        p.position.x += ((tmpV.x - p.position.x) / d) * step;
        p.position.z += ((tmpV.z - p.position.z) / d) * step;
        p.rotation.y = Math.atan2(tmpV.x - p.position.x, tmpV.z - p.position.z);
      }
      u.jump = damp(u.jump, 0, 5, dt);
      u.glow = damp(u.glow, 0, 4, dt);
      const deckY = 0.66 + p.position.x * 0.023;
      p.position.y = deckY + Math.sin(u.jump * Math.PI) * u.jumpH;
      u.mat.emissive.copy(melodyColor).multiplyScalar(u.glow * 1.3);
    }

    const flash = playing && layers.rhythm ? beatPulse : 0;
    lampMat.emissiveIntensity = 0.2 + flash * 3;
    lampLight.intensity = flash * 30;
    beamMat.opacity = 0.03 + flash * 0.18;
    beam.rotation.y = tt * 0.6;
  });
  const tmpColor = new THREE.Color();

  return { stage };
}
