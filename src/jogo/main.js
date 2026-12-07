import '../styles.css';
import './game.css';
import content from './content.js';
import { useDict, applyDom, bindLangSwitch, t, lang } from '../lib/i18n.js';
import { semitoneWord, name } from '../lib/notes.js';
import { note, noteAt, spell, INTERVALS, intervalName, intervalShort, Q_COLOR } from '../lib/theory.js';
import { stopAllSound, audio, playTone, midiToFreq } from '../lib/audio.js';
import { createWorld } from './world.js';

useDict(content);
applyDom();
bindLangSwitch();

const $ = (id) => document.getElementById(id);
const world = createWorld($('game-stage'));

// ---------- vocabulário musical ----------
const ROOT_C = '#e2a43b';
const BAD = '#c0492f';
const SEVEN = '#c4622d';
const NEUTRAL = '#8a7a5a';

const iv = (s) => INTERVALS[s];
const ivShort = (s) => intervalShort(iv(s).deg, iv(s).q);
const ivName = (s) => intervalName(iv(s).deg, iv(s).q);
const ivColor = (s) => Q_COLOR[iv(s).q];
const sem = (n) => semitoneWord(n);
/** Nota grafada corretamente a `s` semitons acima de `rn` (Mib, não Ré#). */
const spellAt = (rn, s) => spell(noteAt(rn, iv(s).deg - 1, s));
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const LET = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const ACC = { '-1': 'b', 0: '', 1: '#' };
const CHORDS = {
  maj: { bricks: ['M', 'm'], suf: '' },
  min: { bricks: ['m', 'M'], suf: 'm' },
  maj7: { bricks: ['M', 'm', 'M'], suf: lang === 'pt' ? '7M' : 'maj7' },
  dom7: { bricks: ['M', 'm', 'm'], suf: '7' },
  min7: { bricks: ['m', 'M', 'm'], suf: 'm7' },
};
const chordSym = (rn, type) => LET[rn.letter] + ACC[rn.acc] + CHORDS[type].suf;
const chordLabel = (rn, type) => `<strong>${chordSym(rn, type)}</strong> (${spell(rn)} ${t('chordNames.' + type)})`;
const BRICK = { M: 4, m: 3 };
const brickLabel = (b) => `${intervalShort(3, b)} · ${sem(BRICK[b])}`;
const roles = () => t('roles');

const ROOTS = { C: note(0), D: note(1), E: note(2), F: note(3), G: note(4), A: note(5) };

// ---------- sessão (trocar de fase invalida promessas antigas) ----------
let session = 0;
const live = (sid) => sid === session;
function wait(ms) {
  const sid = session;
  return new Promise((res) => setTimeout(() => live(sid) && res(), ms));
}

const api = { onKey: null, onBrick: null, mistakes: 0 };
world.setKeyHandler(null);

// ---------- blocos de texto (linhas curtas + termos em destaque) ----------
/** Converte a lista de blocos de content.js em HTML. Strings HTML passam direto. */
function renderBlocks(blocks) {
  if (!Array.isArray(blocks)) return blocks ?? '';
  return blocks
    .map((b) => {
      if (typeof b === 'string') return `<p class="g-line">${b}</p>`;
      if (b.h) return `<p class="g-call">${b.h}</p>`;
      const q = b.q ? ` q-${b.q}` : '';
      return `<div class="g-term${q}"><b>${b.t}</b>${b.d ? `<span>${b.d}</span>` : ''}</div>`;
    })
    .join('');
}

// ---------- HUD ----------
const hud = {
  header(i) {
    $('g-kicker').textContent = t('ui.phaseOf', { n: i + 1 });
    $('g-title').innerHTML = t('phases')[i].title;
  },
  text(html) {
    const el = $('g-text');
    el.innerHTML = renderBlocks(html);
    el.classList.remove('flash');
    void el.offsetWidth;
    el.classList.add('flash');
  },
  stepCount(i, n) {
    $('g-step').textContent = n ? `${i + 1} / ${n}` : '';
  },
  actions(list) {
    const box = $('g-actions');
    box.innerHTML = '';
    for (const a of list.filter(Boolean)) {
      const b = document.createElement('button');
      b.className = `btn ${a.cls ?? ''}`;
      b.innerHTML = a.label;
      b.addEventListener('click', a.on);
      box.appendChild(b);
    }
  },
  objective(html, done = 0, total = 0) {
    const box = $('g-objective');
    box.hidden = false;
    $('g-obj-text').innerHTML = html;
    const pips = $('g-pips');
    pips.innerHTML = '';
    for (let k = 0; k < total; k++) {
      const s = document.createElement('span');
      if (k < done) s.className = 'on';
      pips.appendChild(s);
    }
    hud.mistakes();
  },
  mistakes() {
    $('g-miss').textContent = api.mistakes ? t('ui.mistakes', { n: api.mistakes }) : '';
  },
  hideObjective() {
    $('g-objective').hidden = true;
  },
  tray(items) {
    const box = $('g-tray');
    box.innerHTML = '';
    box.hidden = !items.length;
    for (const it of items) {
      const b = document.createElement('button');
      b.className = it.cls ?? 'btn';
      b.innerHTML = it.html;
      if (it.disabled) b.disabled = true;
      b.addEventListener('click', () => it.on(b));
      box.appendChild(b);
    }
  },
  toast(html, kind = 'info') {
    const el = $('g-toast');
    el.innerHTML = html;
    el.className = `g-toast show ${kind}`;
    clearTimeout(hud._tt);
    hud._tt = setTimeout(() => (el.className = 'g-toast'), kind === 'bad' ? 3400 : 2600);
  },
  clear() {
    $('g-text').innerHTML = '';
    hud.actions([]);
    hud.tray([]);
    hud.hideObjective();
    hud.stepCount(0, 0);
    $('g-toast').className = 'g-toast';
  },
  /** Passos do tutorial. Cada passo: { html, act?, listen? }. `go` = rótulo do último botão. */
  dialog(steps, go = t('ui.go')) {
    const sid = session;
    hud.hideObjective();
    hud.tray([]);
    return new Promise((res) => {
      let i = 0;
      const show = () => {
        if (!live(sid)) return;
        const s = steps[i];
        hud.text(s.html);
        hud.stepCount(i, steps.length);
        s.act?.();
        const last = i === steps.length - 1;
        hud.actions([
          i > 0 && { label: t('ui.prev'), cls: 'ghost', on: () => (i--, show()) },
          s.listen && { label: t('ui.listen'), on: s.listen },
          {
            label: last ? go : t('ui.next'),
            cls: 'primary',
            on: () => {
              if (!live(sid)) return;
              if (!last) {
                i++;
                show();
              } else {
                hud.actions([]);
                hud.stepCount(0, 0);
                res();
              }
            },
          },
        ]);
      };
      show();
    });
  },
};

function miss(html) {
  api.mistakes++;
  hud.mistakes();
  hud.toast(html, 'bad');
}

function brickTray(extra = []) {
  return [
    ...['M', 'm'].map((b) => ({
      cls: `brick-btn q-${b}`,
      html: `<span class="brick" style="--n:${BRICK[b]}"><i></i><i></i><i></i>${b === 'M' ? '<i></i>' : ''}</span><b>${intervalShort(3, b)}</b><small>${cap(intervalName(3, b))} · ${sem(BRICK[b])}</small>`,
      on: () => api.onBrick?.(b),
    })),
    ...extra,
  ];
}

// ---------- torres de acorde ----------
function rootNote(root, rn) {
  world.note('n0', root, { level: 0, color: ROOT_C, label: `${spell(rn)} · ${roles()[0]}` });
  world.glowKey(root, ROOT_C);
}
function addLevel(k, root, rn, sum, b, bad = false) {
  const color = bad ? BAD : Q_COLOR[b];
  world.note(`n${k}`, root + sum, { level: k, color, label: `${spell(noteAt(rn, 2 * k, sum))} · ${roles()[k]}` });
  world.arc(`b${k}`, `n${k - 1}`, `n${k}`, { color, label: brickLabel(b) });
}
function removeLevel(k) {
  world.removeNote(`n${k}`);
}
function chordMidis(root, bricks) {
  let s = 0;
  return [root, ...bricks.map((b) => root + (s += BRICK[b]))];
}
function addFrames(bricks) {
  if (bricks.length >= 2) world.frame('f5', 'n0', 'n2', { color: Q_COLOR.J, label: `${ivShort(7)} · ${sem(7)}` });
  if (bricks.length >= 3) {
    const s7 = bricks.reduce((a, b) => a + BRICK[b], 0);
    world.frame('f7', 'n0', 'n3', { color: SEVEN, label: `${ivShort(s7)} · ${sem(s7)}`, above: 0.95, z: -2.0 });
  }
}
function tower(root, rn, bricks, frames = true) {
  rootNote(root, rn);
  let sum = 0;
  bricks.forEach((b, i) => {
    sum += BRICK[b];
    addLevel(i + 1, root, rn, sum, b);
  });
  if (frames) addFrames(bricks);
  world.focus(root, root + sum);
}
const notesText = (root, rn, bricks) => {
  let s = 0;
  return [spell(rn), ...bricks.map((b, i) => spell(noteAt(rn, 2 * (i + 1), (s += BRICK[b]))))].join(' – ');
};

/** Tarefa de empilhar blocos: resolve quando o acorde fica completo. */
function stackTask(root, rn, type, prebuilt, fbOkKey) {
  const sid = session;
  const want = CHORDS[type].bricks;
  const stack = want.slice(0, prebuilt);
  world.reset();
  tower(root, rn, stack, false);
  world.focus(root, root + 9);
  return new Promise((res) => {
    const undo = {
      cls: 'btn ghost',
      html: t('ui.undo'),
      on: () => {
        if (stack.length <= prebuilt) return;
        removeLevel(stack.length);
        stack.pop();
      },
    };
    hud.tray(brickTray([undo]));
    api.onBrick = async (b) => {
      if (!live(sid) || stack.length >= want.length) return;
      const k = stack.length + 1;
      const sum = stack.reduce((a, x) => a + BRICK[x], 0) + BRICK[b];
      if (b !== want[k - 1]) {
        addLevel(k, root, rn, sum, b, true);
        world.shake(`n${k}`);
        world.play([root + sum - BRICK[b], root + sum], 'block');
        miss(t('p4.fbBad', { chord: chordLabel(rn, type), k, need: intervalName(3, want[k - 1]) }));
        await wait(900);
        if (stack.length === k - 1) removeLevel(k);
        return;
      }
      stack.push(b);
      addLevel(k, root, rn, sum, b);
      world.play([root + sum - BRICK[b], root + sum], 'arp', { gap: 0.25 });
      if (stack.length === want.length) {
        api.onBrick = null;
        addFrames(stack);
        await wait(700);
        world.burst(`n${k}`);
        hud.toast(t(fbOkKey, { chord: chordLabel(rn, type), notes: notesText(root, rn, stack) }), 'ok');
        world.play(chordMidis(root, stack), 'both', { gap: 0.3 });
        await wait(3300);
        res();
      }
    };
  });
}

// ---------- melodia transposta (fase 1) ----------
/**
 * "Brilha, brilha, estrelinha" (domínio público), 1ª frase:
 * deslocamentos em semitons a partir da 1ª nota (Dó Dó Sol Sol Lá Lá Sol).
 */
const MELODY = [0, 0, 7, 7, 9, 9, 7];
const MEL_GAP = [0.4, 0.4, 0.4, 0.4, 0.4, 0.4];
const MEL_TOTAL = MEL_GAP.reduce((a, b) => a + b, 0) + 1.1;
const MEL_LEVEL = 0.16; // altura (em andares) por semitom: mostra o "desenho" da melodia
const MEL_LANE = 1.75; // cada versão num andar próprio
const melodyIntervals = () => MELODY.slice(1).map((o, i) => o - MELODY[i]);
const signed = (d) => (d > 0 ? `+${d}` : d < 0 ? `−${-d}` : '0');
/** Deslocamento lateral de cada nota: repetições consecutivas andam um pouco para a direita. */
const melodyDx = () => {
  const dx = [];
  MELODY.forEach((o, i) => dx.push(i > 0 && o === MELODY[i - 1] ? dx[i - 1] + 0.3 : 0));
  return dx;
};

/** Toca a melodia e acende cada nota já desenhada. */
function playMelody(v) {
  const c = audio();
  let at = 0;
  MELODY.forEach((o, i) => {
    const when = c.currentTime + 0.06 + at;
    playTone(midiToFreq(v.start + o), { when, duration: i === MELODY.length - 1 ? 1.1 : 0.5, gain: 0.26 });
    setTimeout(() => world.pulse(`${v.id}m${i}`), at * 1000 + 60);
    at += MEL_GAP[i] ?? 0;
  });
  return MEL_TOTAL;
}

/** Desenha a melodia nota a nota, sincronizada com o som. Retorna a duração. */
function showMelody(v) {
  const sid = session;
  const base = v.lane * MEL_LANE;
  const dx = melodyDx();
  let at = 0;
  MELODY.forEach((o, i) => {
    setTimeout(() => {
      if (!live(sid)) return;
      const id = `${v.id}m${i}`;
      world.note(id, v.start + o, {
        level: base + o * MEL_LEVEL,
        dx: dx[i],
        color: i === 0 ? ROOT_C : '#d9a55a',
        label: i === 0 ? name(v.start) : undefined,
      });
      if (i > 0) {
        const d = o - MELODY[i - 1];
        world.arc(`${v.id}a${i}`, `${v.id}m${i - 1}`, id, {
          color: d > 0 ? Q_COLOR.J : d < 0 ? SEVEN : NEUTRAL,
          label: signed(d),
          lift: d === 0 ? 0.18 : 0.3,
        });
      }
    }, at * 1000);
    at += MEL_GAP[i] ?? 0;
  });
  playMelody(v);
  return MEL_TOTAL;
}

async function melodyActivity() {
  const T = (k, v) => t('p1.' + k, v);
  const sid = session;
  const versions = [];
  const top = 72 - MELODY.reduce((a, b) => Math.max(a, b), 0);
  world.reset();
  world.focus(55, 69);
  hud.text(T('intro')[5]);
  hud.objective(T('melTask'), 0, 3);
  hud.tray([{ cls: 'btn', html: t('ui.hearIt'), on: () => versions.length && playMelody(versions.at(-1)) }]);
  await new Promise((res) => {
    let busy = false;
    api.onKey = async (m) => {
      if (busy || !live(sid)) return;
      if (m > top) return hud.toast(T('melHigh'), 'info');
      if (versions.some((v) => v.start === m)) return hud.toast(T('melRepeat', { note: name(m) }), 'info');
      busy = true;
      const v = { id: `v${versions.length + 1}`, start: m, lane: versions.length };
      versions.push(v);
      const starts = versions.map((x) => x.start);
      world.focus(Math.min(...starts), Math.max(...starts) + 9);
      const dur = showMelody(v);
      hud.objective(T('melTask'), versions.length, 3);
      await wait(dur * 1000);
      hud.toast(
        T('melVersion', {
          note: name(m),
          notes: MELODY.map((o) => name(m + o)).join(' – '),
          ivs: melodyIntervals().map(signed).join('  '),
        }),
        'ok',
      );
      busy = false;
      if (versions.length === 3) {
        api.onKey = null;
        await wait(2200);
        res();
      }
    };
  });
  hud.tray([]);
  return versions;
}

// ---------- FASE 1 · o que é um intervalo ----------
async function phase1() {
  const T = (k, v) => t('p1.' + k, v);
  const C = ROOTS.C;
  const steps = T('intro').map((html) => ({ html }));
  const pair = (a, b, label, count) => {
    world.reset();
    world.note('a', a, { color: ROOT_C, label: spellAt(C, 0) });
    world.note('b', b, { level: 1, color: Q_COLOR.M, label: spellAt(C, 4) });
    world.arc('ab', 'a', 'b', { color: Q_COLOR.M, label });
    if (count) world.steps(a, b);
    world.focus(a, b);
  };
  steps[0].act = () => {
    world.reset();
    world.note('a', 60, { color: ROOT_C, label: spellAt(C, 0) });
    world.glowKey(60, ROOT_C);
    world.focus(60, 64);
    world.play([60], 'arp');
  };
  steps[0].listen = () => world.play([60], 'arp');
  steps[1].act = () => {
    pair(60, 64, T('distance'));
    world.play([60, 64]);
  };
  steps[1].listen = () => world.play([60, 64]);
  steps[2].act = () => pair(60, 64, T('tones'), true);
  steps[2].listen = () => world.play([60, 64]);
  steps[3].act = () => {
    const sid = session;
    pair(60, 64, sem(4));
    world.play([60, 64], 'block');
    setTimeout(() => {
      if (!live(sid) || !world.hasNote('b')) return;
      const D = ROOTS.D;
      world.note('a', 62, { color: ROOT_C, label: spell(D) });
      world.note('b', 66, { level: 1, color: Q_COLOR.M, label: spellAt(D, 4) });
      world.focus(62, 66);
      setTimeout(() => {
        if (!live(sid) || !world.hasNote('b')) return;
        world.steps(62, 66);
        setTimeout(() => live(sid) && world.play([62, 66], 'block'), 900);
      }, 700);
    }, 1900);
  };
  steps[3].listen = () => {
    world.play([60, 64], 'block');
    setTimeout(() => world.play([62, 66], 'block'), 1900);
  };
  steps[4].act = () => {
    world.reset();
    showMelody({ id: 'v0', start: 60, lane: 0 });
  };
  steps[4].listen = steps[4].act;
  steps[5].act = () => {
    world.reset();
    world.focus(55, 67);
  };
  await hud.dialog(steps, T('melGo'));

  // a mesma melodia, começando em 3 notas escolhidas pelo usuário
  const versions = await melodyActivity();
  const outro = T('outro').map((html) => ({ html }));
  const playAll = () => {
    const sid = session;
    let at = 0;
    for (const v of versions) {
      setTimeout(() => live(sid) && playMelody(v), at * 1000);
      at += MEL_TOTAL + 0.5;
    }
  };
  outro[0].listen = playAll;
  outro[1].listen = playAll;
  outro[2].act = () => {
    world.reset();
    world.focus(60, 64);
  };
  await hud.dialog(outro);

  const tasks = [
    { root: 60, rn: ROOTS.C, n: 3 },
    { root: 62, rn: ROOTS.D, n: 7 },
    { root: 65, rn: ROOTS.F, n: 4 },
    { root: 57, rn: ROOTS.A, n: 5 },
  ];
  hud.text(outro[2].html);
  for (let i = 0; i < tasks.length; i++) {
    const { root, rn, n } = tasks[i];
    const sid = session;
    world.reset();
    world.note('a', root, { color: ROOT_C, label: spell(rn) });
    world.glowKey(root, ROOT_C);
    world.focus(root, root + n);
    world.play([root], 'arp');
    hud.objective(T('task', { root: spell(rn), n }), i, tasks.length);
    hud.tray([{ cls: 'btn', html: t('ui.hearIt'), on: () => world.play([root], 'arp') }]);
    await new Promise((res) => {
      let busy = false;
      api.onKey = async (m) => {
        if (busy || !live(sid)) return;
        const d = m - root;
        world.removeNote('b');
        world.clearSteps();
        if (d <= 0) {
          world.play([m], 'arp');
          miss(d === 0 ? T('fbSame') : T('fbBelow'));
          return;
        }
        busy = true;
        const ok = d === n;
        const label = d <= 12 ? spellAt(rn, d) : '';
        world.note('b', m, { level: 1, color: ok ? Q_COLOR.J : BAD, label });
        world.arc('ab', 'a', 'b', { color: ok ? Q_COLOR.J : BAD, label: sem(d) });
        const dur = world.steps(root, m);
        await wait(dur * 1000);
        world.play([root, m], 'both', { gap: 0.3 });
        if (ok) {
          api.onKey = null;
          world.burst('b');
          hud.toast(T('fbOk', { dist: sem(d) }), 'ok');
          hud.objective(T('task', { root: spell(rn), n }), i + 1, tasks.length);
          await wait(2600);
          res();
        } else {
          world.shake('b');
          miss(T('fbWrong', { dist: sem(d) }));
          busy = false;
        }
      };
    });
    api.onKey = null;
  }
  return renderBlocks(T('summary'));
}

// ---------- FASE 2 · os nomes ----------
function intervalTable() {
  const rows = INTERVALS.slice(1)
    .map((x) => {
      const short = intervalShort(x.deg, x.q) + (x.alt ? ` / ${intervalShort(x.alt.deg, x.alt.q)}` : '');
      const nm = intervalName(x.deg, x.q) + (x.alt ? ` / ${intervalName(x.alt.deg, x.alt.q)}` : '');
      return `<tr><td><b style="color:${Q_COLOR[x.q]}">${short}</b></td><td>${nm}</td><td>${x.semis}</td></tr>`;
    })
    .join('');
  return `<table class="g-table"><thead><tr><th>${t('p2.thShort')}</th><th>${t('p2.thName')}</th><th>${t('p2.thSemis')}</th></tr></thead><tbody>${rows}</tbody></table>`;
}

async function phase2() {
  const T = (k, v) => t('p2.' + k, v);
  const C = ROOTS.C;
  const allTags = (visited = new Set()) => {
    for (let s = 1; s <= 12; s++) world.tag(60 + s, (visited.has(s) ? '✓ ' : '') + ivShort(s), ivColor(s));
  };
  const base = () => {
    world.reset();
    world.note('a', 60, { color: ROOT_C, label: spell(C) });
    world.glowKey(60, ROOT_C);
    allTags();
    world.focus(60, 72);
  };
  const steps = T('intro').map((html) => ({ html }));
  steps[0].act = base;
  steps[1].act = () => {
    base();
    world.note('b', 64, { level: 1, color: Q_COLOR.M, label: spellAt(C, 4) });
    world.arc('ab', 'a', 'b', { color: Q_COLOR.M, label: T('countLbl') });
    world.play([60, 62, 64], 'arp', { gap: 0.3 });
  };
  steps[1].listen = () => world.play([60, 62, 64], 'arp', { gap: 0.3 });
  const minorMajor = () => {
    const sid = session;
    base();
    world.note('b', 63, { level: 1, color: Q_COLOR.m, label: spellAt(C, 3) });
    world.arc('ab', 'a', 'b', { color: Q_COLOR.m, label: `${ivShort(3)} · ${sem(3)}` });
    world.play([60, 63], 'block');
    setTimeout(() => {
      if (!live(sid) || !world.hasNote('b')) return;
      world.note('b', 64, { level: 1, color: Q_COLOR.M, label: spellAt(C, 4) });
      world.arc('ab', 'a', 'b', { color: Q_COLOR.M, label: `${ivShort(4)} · ${sem(4)}` });
      world.play([60, 64], 'block');
    }, 2000);
  };
  steps[2].act = minorMajor;
  steps[2].listen = minorMajor;
  steps[3].act = () => {
    base();
    world.note('b', 67, { level: 1, color: Q_COLOR.J, label: spellAt(C, 7) });
    world.arc('ab', 'a', 'b', { color: Q_COLOR.J, label: `${ivShort(7)} · ${sem(7)}` });
    world.play([60, 67]);
  };
  steps[3].listen = () => world.play([60, 67]);
  steps[4].act = base;
  await hud.dialog(steps);

  // exploração: visitar os 12
  {
    const sid = session;
    const visited = new Set();
    base();
    hud.objective(T('taskExplore'), 0, 12);
    await new Promise((res) => {
      api.onKey = async (m) => {
        if (!live(sid)) return;
        const s = m - 60;
        if (s < 1 || s > 12) {
          world.play([m], 'arp');
          hud.toast(T('outOfRange'), 'info');
          return;
        }
        const x = iv(s);
        const full = intervalName(x.deg, x.q) + (x.alt ? ` / ${intervalName(x.alt.deg, x.alt.q)}` : '');
        world.note('b', m, { level: 1, color: ivColor(s), label: spellAt(C, s) });
        world.arc('ab', 'a', 'b', { color: ivColor(s), label: `${cap(full)} · ${sem(s)}` });
        world.play([60, m], 'both', { gap: 0.3 });
        if (!visited.has(s)) {
          visited.add(s);
          world.tag(m, '✓ ' + ivShort(s), ivColor(s));
          hud.objective(T('taskExplore'), visited.size, 12);
        }
        if (visited.size === 12) {
          api.onKey = null;
          await wait(2400);
          res();
        }
      };
    });
  }

  // teste
  const quiz = [
    { root: 60, rn: ROOTS.C, n: 4 },
    { root: 62, rn: ROOTS.D, n: 3 },
    { root: 55, rn: ROOTS.G, n: 7 },
    { root: 57, rn: ROOTS.A, n: 10 },
    { root: 53, rn: ROOTS.F, n: 11 },
  ];
  hud.text(T('quizIntro'));
  for (let i = 0; i < quiz.length; i++) {
    const { root, rn, n } = quiz[i];
    const sid = session;
    world.reset();
    world.note('a', root, { color: ROOT_C, label: spell(rn) });
    world.note('b', root + n, { level: 1, color: NEUTRAL, label: spellAt(rn, n) });
    world.arc('ab', 'a', 'b', { color: NEUTRAL, label: '?' });
    world.focus(root, root + n);
    const dur = world.steps(root, root + n);
    setTimeout(() => live(sid) && world.play([root, root + n], 'both', { gap: 0.3 }), dur * 1000);
    hud.objective(T('taskQuiz', { a: spell(rn), b: spellAt(rn, n) }), i, quiz.length);

    const pool = [n - 1, n + 1, n + 2, n - 2].filter((s) => s >= 1 && s <= 12);
    const opts = [n, pool[0], pool[1]].sort(() => Math.random() - 0.5);
    await new Promise((res) => {
      hud.tray([
        ...opts.map((s) => ({
          cls: 'btn choice',
          html: cap(ivName(s)),
          on: async (btn) => {
            if (!live(sid)) return;
            if (s !== n) {
              btn.disabled = true;
              world.shake('b');
              miss(T('fbWrong', { n }));
              return;
            }
            hud.tray([]);
            world.note('b', root + n, { level: 1, color: ivColor(n), label: spellAt(rn, n) });
            world.arc('ab', 'a', 'b', { color: ivColor(n), label: `${ivShort(n)} · ${sem(n)}` });
            world.burst('b');
            world.play([root, root + n], 'block');
            hud.toast(T('fbOk', { name: cap(ivName(n)) }), 'ok');
            hud.objective(T('taskQuiz', { a: spell(rn), b: spellAt(rn, n) }), i + 1, quiz.length);
            await wait(2200);
            res();
          },
        })),
        { cls: 'btn ghost', html: t('ui.hearIt'), on: () => world.play([root, root + n], 'both', { gap: 0.3 }) },
      ]);
    });
  }
  return renderBlocks(T('summary')) + intervalTable();
}

// ---------- FASE 3 · os três blocos ----------
async function phase3() {
  const T = (k, v) => t('p3.' + k, v);
  const C = ROOTS.C;
  const steps = T('intro').map((html) => ({ html }));
  const show = (bricks, fifth) => {
    world.reset();
    tower(60, C, bricks, false);
    if (fifth) {
      if (!world.hasNote('n2')) world.note('n2', 67, { level: 2, color: Q_COLOR.J, label: `${spellAt(C, 7)} · ${roles()[2]}` });
      world.frame('f5', 'n0', 'n2', { color: Q_COLOR.J, label: `${ivShort(7)} · ${sem(7)}` });
    }
    world.focus(60, 67);
  };
  steps[0].act = () => {
    show(['M']);
    world.play([60, 64]);
  };
  steps[0].listen = () => world.play([60, 64]);
  steps[1].act = () => {
    show(['m']);
    world.play([60, 63]);
  };
  steps[1].listen = () => world.play([60, 63]);
  steps[2].act = () => {
    show([], true);
    world.play([60, 67]);
  };
  steps[2].listen = () => world.play([60, 67]);
  steps[3].act = () => {
    show(['M', 'm'], true);
    world.play([60, 64, 67]);
  };
  steps[3].listen = () => world.play([60, 64, 67]);
  steps[4].act = () => {
    show([]);
    world.note('g', 67, { level: 2, color: Q_COLOR.J, ghost: true, label: `${spellAt(C, 7)} · ${roles()[2]}` });
    world.frame('f5', 'n0', 'g', { color: Q_COLOR.J, label: `${ivShort(7)} · ${sem(7)}` });
  };
  await hud.dialog(steps);

  const sid = session;
  steps[4].act();
  const found = new Set();
  hud.objective(T('task'), 0, 2);
  await new Promise((res) => {
    let stack = [];
    let busy = false;
    const clearStack = () => {
      for (let k = stack.length; k >= 1; k--) removeLevel(k);
      stack = [];
    };
    hud.tray(brickTray([{ cls: 'btn ghost', html: t('ui.undo'), on: () => !busy && stack.length && (removeLevel(stack.length), stack.pop()) }]));
    api.onBrick = async (b) => {
      if (!live(sid) || busy) return;
      if (stack.length >= 2) return hud.toast(T('fbFull'));
      stack.push(b);
      const sum = stack.reduce((a, x) => a + BRICK[x], 0);
      const k = stack.length;
      const over = sum > 7;
      addLevel(k, 60, C, sum, b, over || (k === 2 && sum < 7));
      world.play([60 + sum - BRICK[b], 60 + sum], 'arp', { gap: 0.25 });
      if (over) {
        busy = true;
        world.shake(`n${k}`);
        miss(T('fbOver', { a: BRICK[stack[0]], b: BRICK[stack[1]], sum }));
        await wait(1500);
        clearStack();
        busy = false;
        return;
      }
      if (k < 2) return;
      busy = true;
      const combo = stack.join('');
      if (sum < 7) {
        world.shake('n2');
        miss(T('fbUnder', { a: BRICK[stack[0]], b: BRICK[stack[1]], sum }));
        await wait(1500);
        clearStack();
        busy = false;
        return;
      }
      if (found.has(combo)) {
        hud.toast(T('fbRepeat'), 'info');
        await wait(1300);
        clearStack();
        busy = false;
        return;
      }
      found.add(combo);
      world.burst('n2');
      hud.toast(combo === 'Mm' ? T('fbMaj') : T('fbMin'), 'ok');
      hud.objective(T('task'), found.size, 2);
      await wait(400);
      world.play(chordMidis(60, stack), 'both', { gap: 0.3 });
      await wait(3200);
      clearStack();
      busy = false;
      if (found.size === 2) {
        api.onBrick = null;
        res();
      }
    };
  });
  return renderBlocks(T('summary'));
}

// ---------- FASE 4 · maior × menor ----------
async function phase4() {
  const T = (k, v) => t('p4.' + k, v);
  const C = ROOTS.C;
  const steps = T('intro').map((html) => ({ html }));
  const show = (type) => {
    world.reset();
    tower(60, C, CHORDS[type].bricks);
  };
  steps[0].act = () => {
    show('maj');
    world.play([60, 64, 67]);
  };
  steps[0].listen = () => world.play([60, 64, 67]);
  steps[1].act = () => {
    show('min');
    world.play([60, 63, 67]);
  };
  steps[1].listen = () => world.play([60, 63, 67]);
  const both = () => {
    const sid = session;
    show('maj');
    world.play([60, 64, 67], 'block');
    setTimeout(() => {
      if (!live(sid) || !world.hasNote('n1')) return;
      show('min');
      world.play([60, 63, 67], 'block');
    }, 2100);
  };
  steps[2].act = both;
  steps[2].listen = both;
  steps[3].act = () => {
    world.reset();
    rootNote(55, ROOTS.G);
    world.focus(55, 62);
  };
  await hud.dialog(steps);

  const tasks = [
    { root: 55, rn: ROOTS.G, type: 'maj' },
    { root: 57, rn: ROOTS.A, type: 'min' },
    { root: 50, rn: ROOTS.D, type: 'min' },
    { root: 52, rn: ROOTS.E, type: 'maj' },
  ];
  hud.text(steps[3].html);
  for (let i = 0; i < tasks.length; i++) {
    const { root, rn, type } = tasks[i];
    hud.objective(T('task', { chord: chordLabel(rn, type), root: spell(rn) }), i, tasks.length);
    world.play([root], 'arp');
    await stackTask(root, rn, type, 0, 'p4.fbOk');
    hud.objective(T('task', { chord: chordLabel(rn, type), root: spell(rn) }), i + 1, tasks.length);
  }
  return renderBlocks(T('summary'));
}

// ---------- FASE 5 · tríade ----------
async function phase5() {
  const T = (k, v) => t('p5.' + k, v);
  const C = ROOTS.C;
  const steps = T('intro').map((html) => ({ html }));
  steps[0].act = () => {
    world.reset();
    tower(60, C, ['M', 'm']);
    world.play([60, 64, 67]);
  };
  steps[0].listen = () => world.play([60, 64, 67]);
  steps[1].act = () => {
    world.reset();
    tower(60, C, ['M', 'm']);
    world.play([60, 64, 67], 'arp', { gap: 0.6 });
  };
  steps[1].listen = () => world.play([60, 64, 67], 'arp', { gap: 0.6 });
  steps[2].act = () => {
    world.reset();
    rootNote(53, ROOTS.F);
    world.focus(53, 60);
  };
  await hud.dialog(steps);

  const tasks = [
    { root: 53, rn: ROOTS.F, type: 'maj' },
    { root: 52, rn: ROOTS.E, type: 'min' },
    { root: 55, rn: ROOTS.G, type: 'min' },
    { root: 57, rn: ROOTS.A, type: 'maj' },
  ];
  hud.text(steps[2].html);
  for (let i = 0; i < tasks.length; i++) {
    const { root, rn, type } = tasks[i];
    const sid = session;
    const bricks = CHORDS[type].bricks;
    const need3 = BRICK[bricks[0]];
    const chord = chordLabel(rn, type);
    world.reset();
    rootNote(root, rn);
    world.focus(root, root + 7);
    world.play([root], 'arp');
    hud.objective(T('taskThird', { chord }), i, tasks.length);
    hud.tray([{ cls: 'btn', html: t('ui.hearIt'), on: () => world.play([root], 'arp') }]);
    await new Promise((res) => {
      let stage = 3;
      let busy = false;
      api.onKey = async (m) => {
        if (!live(sid) || busy) return;
        const d = m - root;
        const want = stage === 3 ? need3 : 7;
        if (d === want) {
          busy = true;
          if (stage === 3) {
            addLevel(1, root, rn, d, bricks[0]);
            world.play([root, m], 'arp', { gap: 0.25 });
            hud.toast(T('fbOk3'), 'ok');
            hud.objective(T('taskFifth', { chord }), i, tasks.length);
            stage = 5;
            await wait(500);
            busy = false;
          } else {
            api.onKey = null;
            addLevel(2, root, rn, 7, bricks[1]);
            addFrames(bricks);
            await wait(600);
            world.burst('n2');
            hud.toast(T('fbOk5', { notes: notesText(root, rn, bricks) }), 'ok');
            world.play(chordMidis(root, bricks), 'both', { gap: 0.3 });
            hud.objective(T('taskFifth', { chord }), i + 1, tasks.length);
            await wait(3300);
            res();
          }
          return;
        }
        world.play([root, m], 'block');
        if (d <= 0) return miss(T('fbBelow'));
        if (d > 12) return miss(T('fbFar'));
        miss(
          T('fbWrong', {
            name: ivName(d),
            n: d,
            root: spell(rn),
            chord,
            which: stage === 3 ? T('third') : T('fifth'),
            need: `${ivName(want)} (${sem(want)})`,
          }),
        );
      };
    });
    api.onKey = null;
  }
  return renderBlocks(T('summary'));
}

// ---------- FASE 6 · tétrade ----------
async function phase6() {
  const T = (k, v) => t('p6.' + k, v);
  const C = ROOTS.C;
  const steps = T('intro').map((html) => ({ html }));
  const show = (type) => {
    world.reset();
    tower(60, C, CHORDS[type].bricks);
  };
  steps[0].act = () => {
    const sid = session;
    world.reset();
    tower(60, C, ['M', 'm']);
    world.play([60, 64, 67], 'block');
    setTimeout(() => {
      if (!live(sid) || world.hasNote('n3') || !world.hasNote('n2')) return;
      addLevel(3, 60, C, 11, 'M');
      addFrames(['M', 'm', 'M']);
      world.play([60, 64, 67, 71], 'both', { gap: 0.3 });
    }, 1900);
  };
  steps[0].listen = () => world.play([60, 64, 67, 71]);
  steps[1].act = () => {
    show('maj7');
    world.play([60, 64, 67, 71]);
  };
  steps[1].listen = () => world.play([60, 64, 67, 71]);
  steps[2].act = () => {
    show('dom7');
    world.play([60, 64, 67, 70]);
  };
  steps[2].listen = () => world.play([60, 64, 67, 70]);
  steps[3].act = () => {
    show('min7');
    world.play([60, 63, 67, 70]);
  };
  steps[3].listen = () => world.play([60, 63, 67, 70]);
  steps[4].act = () => {
    world.reset();
    tower(55, ROOTS.G, ['M', 'm'], false);
  };
  await hud.dialog(steps);

  const tasks = [
    { root: 55, rn: ROOTS.G, type: 'maj7', pre: 2, triad: 'maj' },
    { root: 50, rn: ROOTS.D, type: 'min7', pre: 2, triad: 'min' },
    { root: 55, rn: ROOTS.G, type: 'dom7', pre: 2, triad: 'maj' },
    { root: 57, rn: ROOTS.A, type: 'min7', pre: 0 },
    { root: 48, rn: ROOTS.C, type: 'dom7', pre: 0 },
  ];
  hud.text(steps[4].html);
  for (let i = 0; i < tasks.length; i++) {
    const { root, rn, type, pre, triad } = tasks[i];
    const text = pre
      ? T('taskAdd', { triad: chordLabel(rn, triad), chord: chordLabel(rn, type) })
      : T('taskFull', { chord: chordLabel(rn, type), root: spell(rn) });
    hud.objective(text, i, tasks.length);
    world.play(pre ? chordMidis(root, CHORDS[type].bricks.slice(0, pre)) : [root], pre ? 'block' : 'arp');
    await stackTask(root, rn, type, pre, 'p4.fbOk');
    hud.objective(text, i + 1, tasks.length);
  }
  return renderBlocks(T('summary'));
}

const PHASES = [phase1, phase2, phase3, phase4, phase5, phase6];

// ---------- progresso ----------
const KEY = 'jogoIntervalos.v1';
let progress = { done: 0, stars: [] };
try {
  progress = { ...progress, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
} catch {
  /* progresso corrompido: recomeça */
}
const save = () => localStorage.setItem(KEY, JSON.stringify(progress));
let current = -1;

function renderMap() {
  const box = $('g-map');
  box.innerHTML = '';
  t('phases').forEach((p, i) => {
    const b = document.createElement('button');
    const unlocked = i <= progress.done;
    const stars = progress.stars[i] || 0;
    b.className = `g-node${i === current ? ' current' : ''}${i < progress.done ? ' done' : ''}`;
    b.disabled = !unlocked;
    b.title = unlocked ? p.name : t('ui.locked');
    b.innerHTML = `<span class="g-node-num">${i < progress.done ? '✓' : i + 1}</span><span class="g-node-name">${p.name}</span><span class="g-node-stars">${'★'.repeat(stars)}${'☆'.repeat(stars ? 3 - stars : 0)}</span>`;
    b.addEventListener('click', () => startPhase(i));
    box.appendChild(b);
  });
}

function showOverlay(id) {
  for (const o of document.querySelectorAll('.g-overlay')) o.hidden = o.id !== id;
  document.body.classList.toggle('overlay-open', !!id);
}

async function startPhase(i) {
  session++;
  stopAllSound();
  audio();
  api.onKey = null;
  api.onBrick = null;
  api.mistakes = 0;
  world.setKeyHandler((m) => api.onKey?.(m));
  world.reset();
  hud.clear();
  current = i;
  hud.header(i);
  renderMap();
  showOverlay(null);
  const sid = session;
  const summary = await PHASES[i]();
  if (live(sid)) complete(i, summary);
}

function complete(i, summary) {
  api.onKey = null;
  api.onBrick = null;
  hud.tray([]);
  const stars = api.mistakes <= 1 ? 3 : api.mistakes <= 4 ? 2 : 1;
  progress.done = Math.max(progress.done, i + 1);
  progress.stars[i] = Math.max(progress.stars[i] || 0, stars);
  save();
  renderMap();

  const last = i === PHASES.length - 1;
  $('g-clear-kicker').textContent = t('ui.cleared', { n: i + 1 });
  $('g-clear-title').innerHTML = t('phases')[i].title;
  $('g-clear-stars').innerHTML = [1, 2, 3].map((k) => `<span class="${k <= stars ? 'on' : ''}">★</span>`).join('');
  $('g-clear-body').innerHTML = summary;
  const acts = $('g-clear-actions');
  acts.innerHTML = '';
  const mk = (label, cls, on) => {
    const b = document.createElement('button');
    b.className = `btn ${cls}`;
    b.innerHTML = label;
    b.addEventListener('click', on);
    acts.appendChild(b);
  };
  mk(t('ui.retry'), 'ghost', () => startPhase(i));
  if (last) mk(t('ui.toFinal'), 'primary', showFinal);
  else mk(t('ui.nextPhase'), 'primary', () => startPhase(i + 1));
  showOverlay('g-clear');
  world.play([60, 64, 67, 72], 'arp', { gap: 0.14 });
}

function showFinal() {
  const goals = t('goals');
  const answers = t('final.answers');
  $('g-final-list').innerHTML = goals
    .map((g, k) => `<li><span class="g-check">✓</span><div><b>${g}</b><p>${answers[k]}</p></div></li>`)
    .join('');
  showOverlay('g-final');
  world.reset();
  tower(60, ROOTS.C, CHORDS.maj7.bricks);
  world.play([60, 64, 67, 71], 'both', { gap: 0.25 });
}

// ---------- tela inicial ----------
function renderStart() {
  $('g-start-lead').innerHTML = renderBlocks(t('start.lead'));
  $('g-goals').innerHTML = t('goals')
    .map((g, i) => `<li><span>${String(i + 1).padStart(2, '0')}</span>${g}</li>`)
    .join('');
  const acts = $('g-start-actions');
  acts.innerHTML = '';
  const mk = (label, cls, on) => {
    const b = document.createElement('button');
    b.className = `btn ${cls}`;
    b.innerHTML = label;
    b.addEventListener('click', on);
    acts.appendChild(b);
  };
  if (progress.done > 0 && progress.done < PHASES.length) {
    mk(t('start.cont', { n: progress.done + 1 }), 'primary big', () => startPhase(progress.done));
    mk(t('start.reset'), 'ghost', () => {
      progress = { done: 0, stars: [] };
      save();
      startPhase(0);
    });
  } else {
    mk(t('start.begin'), 'primary big', () => startPhase(0));
  }
}

$('g-final-again').addEventListener('click', () => startPhase(0));
renderStart();
renderMap();
showOverlay('g-start');

// cena de fundo da tela inicial
tower(60, ROOTS.C, CHORDS.maj.bricks);
