export { midiToFreq } from './notes.js';
/**
 * Pequeno sintetizador com Web Audio.
 * Timbres são definidos por série harmônica (amplitude de cada harmônico)
 * — exatamente o conceito explicado na seção de timbre.
 */
let ctx = null;
let master = null;
const waveCache = new Map();

export function audio() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(comp).connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function masterNode() {
  audio();
  return master;
}

/**
 * Apenas uma demonstração toca por vez: quem começa a tocar "reivindica"
 * o áudio e as outras param.
 */
const owners = new Map();
export function claimAudio(id, stop) {
  for (const [k, fn] of owners) if (k !== id) fn();
  owners.clear();
  owners.set(id, stop);
}
export function releaseAudio(id) {
  owners.delete(id);
}

/** Notas ativas (inclusive as agendadas para o futuro), para poder parar tudo. */
const voices = new Set();
function track(osc, gainNode, out) {
  const v = { osc, gain: gainNode, out };
  voices.add(v);
  osc.addEventListener('ended', () => voices.delete(v));
  return v;
}

/**
 * Para todo o som: avisa quem está tocando (sequenciadores, arpejos, drones)
 * e silencia com um fade curto todas as notas, mesmo as já agendadas.
 */
export function stopAllSound() {
  for (const fn of owners.values()) {
    try {
      fn();
    } catch (e) {
      console.error(e);
    }
  }
  owners.clear();
  if (!ctx) return;
  const now = ctx.currentTime;
  for (const v of voices) {
    v.gain.gain.cancelScheduledValues(now);
    v.gain.gain.setTargetAtTime(0, now, 0.015);
    try {
      v.osc.stop(now + 0.12);
    } catch {
      /* já parado */
    }
    setTimeout(() => {
      try {
        v.out.disconnect();
      } catch {
        /* já desconectado */
      }
    }, 200);
  }
  voices.clear();
}

/** Séries harmônicas aproximadas (didáticas, não medições de laboratório). */
export const TIMBRES = {
  diapasao: {
    nome: 'Diapasão',
    harmonics: [1],
    env: { attack: 0.01, decay: 0.2, sustain: 0.8, release: 1.2 },
  },
  clarineta: {
    nome: 'Clarineta',
    harmonics: [1, 0.02, 0.75, 0.02, 0.5, 0.01, 0.14, 0.01, 0.4, 0, 0.1, 0, 0.12],
    env: { attack: 0.05, decay: 0.1, sustain: 0.85, release: 0.25 },
  },
  trompete: {
    nome: 'Trompete',
    harmonics: [0.55, 1, 0.9, 0.75, 0.6, 0.5, 0.38, 0.28, 0.2, 0.14, 0.1, 0.07, 0.05],
    env: { attack: 0.06, decay: 0.15, sustain: 0.8, release: 0.2 },
  },
  violao: {
    nome: 'Violão',
    harmonics: [1, 0.65, 0.42, 0.33, 0.18, 0.14, 0.09, 0.06, 0.04, 0.03],
    env: { attack: 0.004, decay: 1.4, sustain: 0.0, release: 0.4 },
    pluck: true,
  },
  flauta: {
    nome: 'Flauta',
    harmonics: [1, 0.42, 0.12, 0.06, 0.03],
    env: { attack: 0.08, decay: 0.1, sustain: 0.9, release: 0.25 },
  },
  piano: {
    nome: 'Piano',
    harmonics: [1, 0.5, 0.3, 0.22, 0.12, 0.08, 0.05, 0.03],
    env: { attack: 0.004, decay: 1.6, sustain: 0.0, release: 0.5 },
    pluck: true,
  },
  pad: {
    nome: 'Pad',
    harmonics: [1, 0.3, 0.15, 0.08],
    env: { attack: 0.3, decay: 0.2, sustain: 0.8, release: 0.8 },
  },
};

function periodicWave(harmonics) {
  const key = harmonics.join(',');
  if (waveCache.has(key)) return waveCache.get(key);
  const real = new Float32Array(harmonics.length + 1);
  const imag = new Float32Array(harmonics.length + 1);
  harmonics.forEach((a, i) => (imag[i + 1] = a));
  const w = audio().createPeriodicWave(real, imag);
  waveCache.set(key, w);
  return w;
}

/**
 * Toca uma nota.
 * @param {number} freq frequência em Hz
 * @param {object} o  { timbre, duration, gain, when, destination }
 */
export function playTone(freq, o = {}) {
  const c = audio();
  const t = TIMBRES[o.timbre ?? 'piano'] ?? TIMBRES.piano;
  const harmonics = o.harmonics ?? t.harmonics;
  const { attack, decay, sustain, release } = t.env;
  const duration = o.duration ?? 0.8;
  const peak = o.gain ?? 0.28;
  const start = o.when ?? c.currentTime;

  const osc = c.createOscillator();
  osc.setPeriodicWave(periodicWave(harmonics));
  osc.frequency.value = freq;

  const g = c.createGain();
  g.gain.setValueAtTime(0, start);
  g.gain.linearRampToValueAtTime(peak, start + attack);
  g.gain.setTargetAtTime(peak * sustain, start + attack, decay / 3);
  const end = start + Math.max(duration, attack + 0.02);
  g.gain.setTargetAtTime(0, end, release / 4);

  osc.connect(g);
  let out = g;
  if (t.pluck) {
    // brilho que se apaga, como numa corda pinçada
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(freq * 14, 12000), start);
    lp.frequency.exponentialRampToValueAtTime(Math.max(freq * 2.5, 400), start + 1.2);
    g.connect(lp);
    out = lp;
  }
  out.connect(o.destination ?? master);

  osc.start(start);
  osc.stop(end + release * 2 + 0.1);
  track(osc, g, out);
  return { osc, gain: g, start, end };
}

/** Ruído branco filtrado (o "ruído de rádio"). Retorna função para parar. */
export function startNoise(gain = 0.12) {
  const c = audio();
  const len = c.sampleRate * 2;
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const bp = c.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 1800;
  bp.Q.value = 0.6;
  const g = c.createGain();
  g.gain.setValueAtTime(0, c.currentTime);
  g.gain.linearRampToValueAtTime(gain, c.currentTime + 0.15);
  src.connect(bp).connect(g).connect(master);
  src.start();
  // "chiado" que oscila como um rádio fora de estação
  const lfo = setInterval(() => {
    bp.frequency.setTargetAtTime(600 + Math.random() * 3500, c.currentTime, 0.08);
  }, 180);
  return () => {
    clearInterval(lfo);
    g.gain.setTargetAtTime(0, c.currentTime, 0.05);
    src.stop(c.currentTime + 0.4);
  };
}

/** Clique de metrônomo. */
export function click(when, accent = false) {
  const c = audio();
  const osc = c.createOscillator();
  osc.type = 'square';
  osc.frequency.value = accent ? 1760 : 1180;
  const g = c.createGain();
  g.gain.setValueAtTime(0, when);
  g.gain.linearRampToValueAtTime(accent ? 0.16 : 0.09, when + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, when + 0.05);
  const hp = c.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 600;
  osc.connect(g).connect(hp).connect(master);
  osc.start(when);
  osc.stop(when + 0.08);
  track(osc, g, hp);
}

/**
 * Relógio com "lookahead": agenda passos com precisão de áudio
 * e chama `onVisual` sincronizado para animar a cena.
 */
export class StepClock {
  constructor({ bpm = 100, stepsPerBeat = 2, steps = 16, onStep, onVisual }) {
    this.bpm = bpm;
    this.stepsPerBeat = stepsPerBeat;
    this.steps = steps;
    this.onStep = onStep;
    this.onVisual = onVisual;
    this.running = false;
    this.step = 0;
  }
  get stepDur() {
    return 60 / this.bpm / this.stepsPerBeat;
  }
  start() {
    if (this.running) return;
    const c = audio();
    this.running = true;
    this.step = 0;
    this.next = c.currentTime + 0.08;
    this.timer = setInterval(() => this._schedule(), 25);
  }
  stop() {
    this.running = false;
    clearInterval(this.timer);
  }
  _schedule() {
    const c = audio();
    while (this.next < c.currentTime + 0.12) {
      const step = this.step;
      const when = this.next;
      this.onStep?.(step, when);
      const delay = Math.max(0, (when - c.currentTime) * 1000);
      setTimeout(() => this.running && this.onVisual?.(step, when), delay);
      this.next += this.stepDur;
      this.step = (this.step + 1) % this.steps;
    }
  }
}

/**
 * Tom contínuo (senoide pura) controlável em tempo real.
 * Usado na seção de física: frequência e amplitude mudam enquanto toca.
 */
export function createDrone(freq = 440, gain = 0.2) {
  const c = audio();
  const osc = c.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = freq;
  const g = c.createGain();
  g.gain.setValueAtTime(0, c.currentTime);
  g.gain.linearRampToValueAtTime(gain, c.currentTime + 0.08);
  osc.connect(g).connect(master);
  osc.start();
  return {
    setFreq: (f) => osc.frequency.setTargetAtTime(f, c.currentTime, 0.03),
    setGain: (v) => g.gain.setTargetAtTime(v, c.currentTime, 0.04),
    stop: () => {
      g.gain.setTargetAtTime(0, c.currentTime, 0.04);
      osc.stop(c.currentTime + 0.3);
    },
  };
}
