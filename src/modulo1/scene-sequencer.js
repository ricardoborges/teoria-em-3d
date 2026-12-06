import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Stage, damp } from '../lib/stage.js';
import { playTone, startNoise, StepClock, claimAudio, releaseAudio, midiToFreq } from '../lib/audio.js';
import { makeSprite } from '../lib/label.js';
import { name } from '../lib/notes.js';
import { t } from '../lib/i18n.js';

const COLS = 16;
const ROWS = 8;
const SP = 0.62;
const SCALE = [60, 62, 64, 65, 67, 69, 71, 72]; // Dó maior, uma oitava
// melodia original simples (linha = grau da escala, -1 = silêncio)
const MELODY = [2, -1, 4, 5, 4, -1, 2, 1, 0, -1, 2, 4, 7, -1, -1, -1];

const AMBER = new THREE.Color('#f2b84b');
const TEAL = new THREE.Color('#5ad1c4');
const OFF = new THREE.Color('#252c3b');
const ON = new THREE.Color('#f6d9a0');

export default function init(card) {
  const stage = new Stage(card.querySelector('[data-stage]'), {
    position: [0, 9.2, 9.6],
    target: [0, -0.9, 0.2],
    maxPolar: 1.15,
  });
  const status = card.querySelector('[data-status]');
  status.textContent = t('musica.seq.statusIdle');

  // chão
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(9, 64),
    new THREE.MeshStandardMaterial({ color: 0x0f131c, roughness: 0.95 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.2;
  stage.scene.add(floor);

  // placas de compasso (grupos de 4 tempos)
  for (let g = 0; g < 4; g++) {
    const plate = new THREE.Mesh(
      new RoundedBoxGeometry(SP * 4 - 0.12, 0.06, SP * ROWS + 0.1, 2, 0.03),
      new THREE.MeshStandardMaterial({ color: g % 2 ? 0x161b27 : 0x1a2030, roughness: 0.8 }),
    );
    plate.position.set((g * 4 + 1.5 - (COLS - 1) / 2) * SP, -0.12, 0);
    stage.scene.add(plate);
  }

  const geo = new RoundedBoxGeometry(0.5, 0.2, 0.5, 3, 0.07);
  const cells = [];
  const grid = [];
  for (let c = 0; c < COLS; c++) {
    grid[c] = [];
    for (let r = 0; r < ROWS; r++) {
      const m = new THREE.Mesh(
        geo,
        new THREE.MeshStandardMaterial({ color: OFF.clone(), roughness: 0.4, emissive: new THREE.Color(0) }),
      );
      m.position.set((c - (COLS - 1) / 2) * SP, 0, ((ROWS - 1) / 2 - r) * SP);
      m.userData = { c, r, on: false, flash: 0, flashColor: AMBER.clone(), lift: 0, jitter: 0 };
      stage.scene.add(m);
      cells.push(m);
      grid[c][r] = m;
    }
  }

  // rótulos das linhas
  SCALE.forEach((midi, r) => {
    const s = makeSprite(name(midi % 12), 0.32, { color: '#cfc8b8', weight: 500 });
    s.position.set(-(COLS / 2) * SP - 0.45, 0.1, ((ROWS - 1) / 2 - r) * SP);
    stage.scene.add(s);
  });

  // cabeçote de leitura
  const head = new THREE.Mesh(
    new THREE.BoxGeometry(SP * 0.95, 0.9, SP * ROWS + 0.3),
    new THREE.MeshBasicMaterial({ color: 0xf2b84b, transparent: true, opacity: 0.0, depthWrite: false }),
  );
  head.position.y = 0.3;
  stage.scene.add(head);
  let headCol = 0;

  function setPattern(p) {
    cells.forEach((m) => (m.userData.on = false));
    p.forEach((r, c) => r >= 0 && (grid[c][r].userData.on = true));
  }
  setPattern(MELODY);

  // ---------- áudio ----------
  let mode = 'idle'; // 'idle' | 'music' | 'noise'
  let stopNoise = null;
  const clock = new StepClock({
    bpm: 112,
    stepsPerBeat: 2,
    steps: COLS,
    onStep: (step, when) => {
      for (let r = 0; r < ROWS; r++) {
        if (grid[step][r].userData.on) playTone(midiToFreq(SCALE[r]), { timbre: 'piano', when, duration: 0.25, gain: 0.22 });
      }
    },
    onVisual: (step) => {
      headCol = step;
      for (let r = 0; r < ROWS; r++) {
        const u = grid[step][r].userData;
        if (u.on) {
          u.flash = 1;
          u.flashColor.copy(AMBER);
        }
      }
    },
  });

  const btnMusic = card.querySelector('[data-act="music"]');
  const btnNoise = card.querySelector('[data-act="noise"]');

  function stopAll() {
    clock.stop();
    stopNoise?.();
    stopNoise = null;
    mode = 'idle';
    btnMusic.textContent = t('musica.seq.music');
    btnNoise.setAttribute('aria-pressed', 'false');
    status.textContent = t('musica.seq.statusIdle');
    releaseAudio('seq');
  }

  btnMusic.addEventListener('click', () => {
    if (mode === 'music') return stopAll();
    stopAll();
    claimAudio('seq', stopAll);
    mode = 'music';
    clock.start();
    btnMusic.textContent = t('common.stop');
    status.textContent = t('musica.seq.statusMusic');
  });
  btnNoise.addEventListener('click', () => {
    if (mode === 'noise') return stopAll();
    stopAll();
    claimAudio('seq', stopAll);
    mode = 'noise';
    stopNoise = startNoise(0.14);
    btnNoise.setAttribute('aria-pressed', 'true');
    status.textContent = t('musica.seq.statusNoise');
  });
  card.querySelector('[data-act="clear"]').addEventListener('click', () => setPattern([]));
  card.querySelector('[data-act="reset"]').addEventListener('click', () => setPattern(MELODY));
  stage.onHide = () => mode !== 'idle' && stopAll();

  stage.onClick(cells, (hit) => {
    const u = hit.object.userData;
    u.on = !u.on;
    if (u.on) {
      u.flash = 1;
      u.flashColor.copy(AMBER);
      if (mode !== 'music') playTone(midiToFreq(SCALE[u.r]), { timbre: 'piano', duration: 0.3, gain: 0.22 });
    }
  });
  stage.hoverCursor(cells);

  // ---------- animação ----------
  const tmp = new THREE.Color();
  stage.onUpdate((dt) => {
    if (mode === 'noise') {
      for (let i = 0; i < 6; i++) {
        const u = cells[(Math.random() * cells.length) | 0].userData;
        u.flash = 0.4 + Math.random() * 0.8;
        u.flashColor.copy(Math.random() < 0.5 ? TEAL : tmp.setHSL(Math.random(), 0.3, 0.6));
        u.jitter = Math.random();
      }
    }
    const headTarget = (headCol - (COLS - 1) / 2) * SP;
    head.position.x = mode === 'music' ? damp(head.position.x, headTarget, 30, dt) : head.position.x;
    head.material.opacity = damp(head.material.opacity, mode === 'music' ? 0.1 : 0, 6, dt);

    for (const m of cells) {
      const u = m.userData;
      u.flash = damp(u.flash, 0, 5, dt);
      u.jitter = damp(u.jitter, 0, 8, dt);
      u.lift = damp(u.lift, u.on ? 1 : 0, 10, dt);
      m.position.y = u.lift * 0.14 + u.flash * 0.35 + u.jitter * 0.4;
      m.scale.y = 1 + u.lift * 0.6 + u.flash * 1.2;
      m.material.color.copy(OFF).lerp(ON, u.lift);
      m.material.emissive.copy(AMBER).multiplyScalar(u.lift * 0.12).add(tmp.copy(u.flashColor).multiplyScalar(u.flash * 1.4));
    }
  });

  return { stage };
}
