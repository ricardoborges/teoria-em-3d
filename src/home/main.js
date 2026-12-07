import * as THREE from 'three';
import '../styles.css';
import { useDict, applyDom, bindLangSwitch, t, lang } from '../lib/i18n.js';
import { Stage } from '../lib/stage.js';
import { makeSprite } from '../lib/label.js';
import { name, isNatural } from '../lib/notes.js';
import { audio, masterNode, playTone, midiToFreq, claimAudio, stopAllSound } from '../lib/audio.js';

const BLOCK_NAMES = {
  pt: {
    som: 'Som',
    nota: 'Nota',
    intervalo: 'Intervalo',
    escala: 'Escala',
    acorde: 'Acorde',
    campo: 'Campo Harmônico',
    all: '6 blocos em conjunto',
  },
  en: {
    som: 'Sound',
    nota: 'Note',
    intervalo: 'Interval',
    escala: 'Scale',
    acorde: 'Chord',
    campo: 'Harmonic Field',
    all: 'All 6 blocks together',
  },
};

const BLOCKS = {
  pt: [
    {
      id: 'som',
      num: '01',
      name: 'Som',
      dep: 'Matéria-prima física',
      formula: 'Vibração no ar = frequência + volume + timbre',
      desc: 'Tudo começa com uma onda física contínua, ainda sem “degraus”. A frequência define quão grave ou agudo é o som; os harmônicos definem o timbre.',
      readout: '01 · Som — Onda contínua deslizando de 185 Hz até estabilizar em 261,6 Hz (sem degraus fixos).',
      linkLabel: 'Módulo 1 · Física e Timbre →',
      href: './modulo-1.html#fisica',
      ready: true,
    },
    {
      id: 'nota',
      num: '02',
      name: 'Nota',
      dep: '← recorta o Som',
      formula: '1 frequência cravada entre os 12 degraus',
      desc: 'Do contínuo infinito de frequências, escolhemos 12 alturas fixas (Dó a Si, com # e b) que se repetem a cada oitava quando a frequência dobra.',
      readout: '02 · Nota — O som cravado no degrau Dó (261,6 Hz) e sua oitava Dó′ (523,2 Hz, o dobro).',
      linkLabel: 'Módulo 1 · Notas →',
      href: './modulo-1.html#notas',
      ready: true,
    },
    {
      id: 'intervalo',
      num: '03',
      name: 'Intervalo',
      dep: '← mede 2 Notas',
      formula: 'Nota A → Nota B (distância em tons e semitons)',
      desc: 'Uma nota sozinha é só um ponto. A cor musical nasce da distância relativa entre duas notas (ex.: 2 tons = terça maior). É a régua de toda a teoria.',
      readout: '03 · Intervalo — Distância de 2 tons (terça maior) entre Dó e Mi: primeiro separadas, depois juntas.',
      linkLabel: 'Módulos 1 e 2 · Intervalos →',
      href: './modulo-2.html#qualidades',
      ready: true,
    },
    {
      id: 'escala',
      num: '04',
      name: 'Escala',
      dep: '← filtra com Intervalos',
      formula: '1 Nota raiz + padrão (T-T-S-T-T-T-S) = 7 Notas',
      desc: 'Aplicando uma receita fixa de intervalos a partir de uma nota-casa (tônica), filtramos 7 das 12 notas que soam em família: o vocabulário da música.',
      readout: '04 · Escala — As 7 notas selecionadas pela fórmula maior a partir de Dó: Dó Ré Mi Fá Sol Lá Si Dó′.',
      linkLabel: 'Módulo 2 · Escalas →',
      href: './modulo-2.html#escalas',
      ready: true,
    },
    {
      id: 'acorde',
      num: '05',
      name: 'Acorde',
      dep: '← empilha a Escala',
      formula: '1ª + 3ª + 5ª notas da Escala tocadas juntas',
      desc: 'Em vez de tocar as notas da escala em fila (melodia), empilhamos notas alternadas simultaneamente (de terça em terça) para criar harmonia vertical.',
      readout: '05 · Acorde — Empilhando 1ª (Dó) + 3ª (Mi) + 5ª (Sol) da escala para formar o acorde de Dó maior (C).',
      linkLabel: 'Módulo 3 · Acordes →',
      href: './modulo-3.html',
      ready: true,
    },
    {
      id: 'campo',
      num: '06',
      name: 'Campo Harmônico',
      dep: '← organiza os Acordes',
      formula: '7 Acordes filhos da Escala (casa → passeio → tensão)',
      desc: 'Empilhando um acorde sobre cada uma das 7 notas da escala, nasce um time de 7 acordes com funções claras: repouso (I), movimento (vi, IV) e tensão que pede volta (V).',
      readout: '06 · Campo Harmônico — C (casa, I) → Am (vi) → F (passeio, IV) → G (tensão, V) → C (resolução, I).',
      linkLabel: 'Módulos 6 a 9 · Em breve',
      href: '#modulos',
      ready: false,
    },
  ],
  en: [
    {
      id: 'som',
      num: '01',
      name: 'Sound',
      dep: 'Physical raw material',
      formula: 'Air vibration = frequency + volume + timbre',
      desc: 'Everything begins with a continuous physical wave, with no discrete steps yet. Frequency sets how low or high it is; harmonics shape its timbre.',
      readout: '01 · Sound — Continuous wave gliding from 185 Hz up to 261.6 Hz (no fixed steps yet).',
      linkLabel: 'Module 1 · Physics & Timbre →',
      href: './modulo-1.html#fisica',
      ready: true,
    },
    {
      id: 'nota',
      num: '02',
      name: 'Note',
      dep: '← slices Sound',
      formula: '1 frequency pinned to 1 of 12 steps',
      desc: 'Out of infinite frequencies, we carve 12 fixed pitches (C to B, with # and b) that repeat every octave whenever frequency doubles.',
      readout: '02 · Note — Sound pinned to C (261.6 Hz) and its octave C′ (523.2 Hz, double the frequency).',
      linkLabel: 'Module 1 · Notes →',
      href: './modulo-1.html#notas',
      ready: true,
    },
    {
      id: 'intervalo',
      num: '03',
      name: 'Interval',
      dep: '← measures 2 Notes',
      formula: 'Note A → Note B (distance in tones & semitones)',
      desc: 'A lone note is just a point. Musical color comes from the relative distance between two notes (e.g. 2 tones = major third). It is theory’s ruler.',
      readout: '03 · Interval — Distance of 2 tones (major 3rd) from C to E: first apart, then together.',
      linkLabel: 'Modules 1 & 2 · Intervals →',
      href: './modulo-2.html#qualidades',
      ready: true,
    },
    {
      id: 'escala',
      num: '04',
      name: 'Scale',
      dep: '← filters via Intervals',
      formula: '1 Root Note + recipe (W-W-H-W-W-W-H) = 7 Notes',
      desc: 'Applying a fixed interval recipe from a home note (tonic) selects 7 of the 12 notes that belong together: the vocabulary of a song.',
      readout: '04 · Scale — The 7 notes selected by the major formula from C: C D E F G A B C′.',
      linkLabel: 'Module 2 · Scales →',
      href: './modulo-2.html#escalas',
      ready: true,
    },
    {
      id: 'acorde',
      num: '05',
      name: 'Chord',
      dep: '← stacks the Scale',
      formula: '1st + 3rd + 5th Scale notes played together',
      desc: 'Instead of playing scale notes in a line (melody), we stack alternate notes simultaneously (in thirds) to build vertical harmony.',
      readout: '05 · Chord — Stacking 1st (C) + 3rd (E) + 5th (G) of the scale into a C major chord.',
      linkLabel: 'Module 3 · Chords →',
      href: './modulo-3.html',
      ready: true,
    },
    {
      id: 'campo',
      num: '06',
      name: 'Harmonic Field',
      dep: '← organizes Chords',
      formula: '7 Chords born from the Scale (home → motion → tension)',
      desc: 'Stacking a chord on each of the scale’s 7 notes creates a family of 7 chords with clear roles: rest (I), departure (vi, IV) and tension pulling home (V).',
      readout: '06 · Harmonic Field — C (home, I) → Am (vi) → F (motion, IV) → G (tension, V) → C (resolution, I).',
      linkLabel: 'Modules 6 to 9 · Coming soon',
      href: '#modulos',
      ready: false,
    },
  ],
};

const GROUPS = {
  pt: [
    {
      stage: 'Etapa 1 · Blocos 01 a 04',
      title: 'Do Som às Escalas',
      sub: 'A fundação completa: física do som, as 12 notas, a régua dos intervalos e o mapa das escalas.',
      items: [
        { num: 1, title: 'Definições básicas', desc: 'Música, notas, física do som, série harmônica, timbre, # e b, tons e semitons.', blocks: ['som', 'nota', 'intervalo'], ready: true, href: './modulo-1.html' },
        { side: true, title: 'De Pitágoras ao piano', desc: 'Por que dividimos o som justamente em 12 notas? Monocórdio, ciclo das quintas, Guido e afinação.', blocks: ['som', 'nota'], href: './historia.html' },
        { num: 2, title: 'Aprendendo a se localizar', desc: 'Escalas maiores e menores, desenhos no instrumento, graus, intervalos e oitavas.', blocks: ['intervalo', 'escala'], ready: true, href: './modulo-2.html' },
      ],
    },
    {
      stage: 'Etapa 2 · Bloco 05',
      title: 'Empilhando Notas em Acordes',
      sub: 'Como agrupar notas da escala verticalmente em tríades, tétrades e cifras — e dar os primeiros passos solando.',
      items: [
        { num: 3, title: 'Iniciando no mundo dos acordes', desc: 'O que é um acorde, como ele soa e como acompanha uma melodia.', blocks: ['acorde'], ready: true, href: './modulo-3.html' },
        { num: 4, title: 'Aprendendo a construir acordes', desc: 'Empilhando terças: tríades, tétrades e leitura de cifras sem decoreba.', blocks: ['intervalo', 'acorde'], ready: false },
        { num: 5, title: 'Entrando no mundo da improvisação', desc: 'Usando a escala para criar frases próprias sobre uma base.', blocks: ['escala'], ready: false },
      ],
    },
    {
      stage: 'Etapa 3 · Bloco 06',
      title: 'A Gravidade do Campo Harmônico',
      sub: 'Por que certos acordes pedem outros: funções de repouso, afastamento e tensão, extensões e escolha de notas.',
      items: [
        { num: 6, title: 'Descobrindo a função dos acordes', desc: 'O campo harmônico maior e menor: tônica, subdominante e dominante.', blocks: ['campo'], ready: false },
        { num: 7, title: 'Explorando notas e sensações', desc: 'A cor emocional de cada intervalo e os modos da escala.', blocks: ['intervalo', 'escala'], ready: false },
        { num: 8, title: 'Incrementando acordes e tonalidades', desc: 'Sétimas, nonas, dominantes secundários e tonalidades vizinhas.', blocks: ['acorde', 'campo'], ready: false },
        { num: 9, title: 'Improvisando em funções harmônicas', desc: 'Conectando escalas e notas-alvo a cada acorde da progressão.', blocks: ['escala', 'campo'], ready: false },
      ],
    },
    {
      stage: 'Etapa 4 · Síntese',
      title: 'Linguagem, Fraseado e Expressão',
      sub: 'Os seis building blocks trabalhando juntos como vocabulário fluente.',
      items: [
        { num: 10, title: 'Aprendendo recursos do Jazz', desc: 'II–V–I, notas de aproximação e ferramentas clássicas da linguagem jazzística.', blocks: ['acorde', 'campo'], ready: false },
        { num: 11, title: 'Expandindo e trabalhando as ideias', desc: 'Motivos, repetição, ritmo e desenvolvimento de frases.', blocks: ['intervalo', 'escala'], ready: false },
        { num: 12, title: 'Tocando com o coração e com o cérebro', desc: 'Unindo arquitetura teórica, ouvido e intenção musical.', blocks: ['all'], ready: false },
      ],
    },
  ],
  en: [
    {
      stage: 'Stage 1 · Blocks 01 to 04',
      title: 'From Sound to Scales',
      sub: 'The complete foundation: sound physics, the 12 notes, the interval ruler and scale maps.',
      items: [
        { num: 1, title: 'The basics', desc: 'Music, notes, sound physics, harmonic series, timbre, sharps & flats, whole & half steps.', blocks: ['som', 'nota', 'intervalo'], ready: true, href: './modulo-1.html' },
        { side: true, title: 'From Pythagoras to the piano', desc: 'Why did we slice sound into 12 notes? Monochord, circle of fifths, Guido and temperament.', blocks: ['som', 'nota'], href: './historia.html' },
        { num: 2, title: 'Finding your way around', desc: 'Major and minor scales, instrument shapes, degrees, interval qualities and octaves.', blocks: ['intervalo', 'escala'], ready: true, href: './modulo-2.html' },
      ],
    },
    {
      stage: 'Stage 2 · Block 05',
      title: 'Stacking Notes into Chords',
      sub: 'Grouping scale notes vertically into triads, seventh chords and symbols — plus first steps in soloing.',
      items: [
        { num: 3, title: 'Into the world of chords', desc: 'What a chord is, how it sounds and how it supports a melody.', blocks: ['acorde'], ready: true, href: './modulo-3.html' },
        { num: 4, title: 'Building chords', desc: 'Stacking thirds: triads, seventh chords and reading chord symbols logically.', blocks: ['intervalo', 'acorde'], ready: false },
        { num: 5, title: 'Into improvisation', desc: 'Using a scale to craft your own phrases over a backing groove.', blocks: ['escala'], ready: false },
      ],
    },
    {
      stage: 'Stage 3 · Block 06',
      title: 'Gravity of the Harmonic Field',
      sub: 'Why chords pull toward one another: rest, departure and tension functions, extensions and note targeting.',
      items: [
        { num: 6, title: 'What chords do', desc: 'Diatonic harmony: tonic, subdominant and dominant functions.', blocks: ['campo'], ready: false },
        { num: 7, title: 'Notes and feelings', desc: 'The emotional color of each interval and scale modes.', blocks: ['intervalo', 'escala'], ready: false },
        { num: 8, title: 'Richer chords and keys', desc: 'Sevenths, ninths, secondary dominants and closely related keys.', blocks: ['acorde', 'campo'], ready: false },
        { num: 9, title: 'Improvising over harmonic functions', desc: 'Matching scales and target notes to each chord in a progression.', blocks: ['escala', 'campo'], ready: false },
      ],
    },
    {
      stage: 'Stage 4 · Synthesis',
      title: 'Language, Phrasing & Expression',
      sub: 'All six building blocks working together as a fluent musical language.',
      items: [
        { num: 10, title: 'Jazz tools', desc: 'II–V–I, approach notes and classic devices from the jazz language.', blocks: ['acorde', 'campo'], ready: false },
        { num: 11, title: 'Developing ideas', desc: 'Motifs, repetition, rhythm and shaping musical phrases.', blocks: ['intervalo', 'escala'], ready: false },
        { num: 12, title: 'Playing with heart and mind', desc: 'Uniting theoretical architecture, ear and musical expression.', blocks: ['all'], ready: false },
      ],
    },
  ],
};

useDict({
  pt: {
    meta: { title: 'Teoria Musical em 3D' },
    brand: 'Teoria em 3D',
    navTrail: 'Os 6 blocos',
    navModules: 'Módulos',
    kicker: 'Teoria musical interativa',
    title: 'Veja a música <em>por dentro</em>',
    lead: `<p>A música é uma <strong>linguagem</strong>. A língua falada tem palavras que formam frases, que formam parágrafos; a linguagem de programação tem palavras reservadas que formam métodos, que formam componentes.</p>
<p>O conceito mais importante da música são <strong>os intervalos</strong>: sem entender o que são intervalos, nada na teoria musical fará sentido — porque os intervalos formam acordes, que formam campos harmônicos, que são as plataformas das melodias.</p>`,
    ctaTrail: 'Ver a trilha dos 6 blocos ↓',
    cta: 'Começar pelo Módulo 1 →',
    ctaGame: '◆ Jogo 3D: o conceito mais importante',
    trailKicker: 'A trilha dos building blocks',
    trailTitle: 'Seis blocos, <em>um construindo o próximo</em>',
    trailLead: 'Quase toda dificuldade de quem começa vem de estudar conceitos fora de ordem, sem enxergar a árvore de dependências. Na música, cada conceito básico é a peça que vai formando um conceito maior: tentar aprender acordes ou campo harmônico sem dominar notas, intervalos e escalas transforma tudo em decoreba — mas, quando você entende bem cada bloco fundamental, o nível seguinte deixa de parecer mágica e passa a ser consequência lógica.',
    listenBlock: '▶ Ouvir',
    playingBlock: '■ Tocando',
    modulesKicker: 'Roteiro completo',
    modulesTitle: 'Módulos organizados <em>por bloco</em>',
    modulesLead: 'Cada módulo constrói ou aprofunda um dos seis building blocks da trilha acima.',
    module: 'Módulo',
    ready: 'Disponível',
    soon: 'Em breve',
    side: 'Side-quest',
    optional: 'Opcional · Disponível',
    footer: 'Roteiro de estudo inspirado na estrutura da apostila <em>Descomplicando a Música</em>. Textos e cenas originais.',
  },
  en: {
    meta: { title: 'Music Theory in 3D' },
    brand: 'Theory in 3D',
    navTrail: 'The 6 blocks',
    navModules: 'Modules',
    kicker: 'Interactive music theory',
    title: 'See music <em>from the inside</em>',
    lead: `<p>Music is a <strong>language</strong>. Spoken language has words that form sentences, which form paragraphs; a programming language has reserved words that form methods, which form components.</p>
<p>The single most important concept in music is <strong>intervals</strong>: without understanding intervals, nothing in music theory will make sense — because intervals form chords, which form harmonic fields, which are the platforms for melodies.</p>`,
    ctaTrail: 'See the 6 building blocks ↓',
    cta: 'Start with Module 1 →',
    ctaGame: '◆ 3D Game: the most important concept',
    trailKicker: 'The building blocks path',
    trailTitle: 'Six blocks, <em>each built from the last</em>',
    trailLead: 'Most beginner frustration comes from studying concepts out of order without seeing the dependency tree. In music, each basic concept is the piece that builds a larger one: jumping to chords or harmony without mastering notes, intervals and scales turns everything into rote memorization — whereas once you truly understand each foundational block, the next level stops feeling like magic and follows logically.',
    listenBlock: '▶ Listen',
    playingBlock: '■ Playing',
    modulesKicker: 'Full curriculum',
    modulesTitle: 'Modules mapped <em>by building block</em>',
    modulesLead: 'Every module unlocks or deepens specific building blocks from the path above.',
    module: 'Module',
    ready: 'Available',
    soon: 'Coming soon',
    side: 'Side quest',
    optional: 'Optional · Available',
    footer: 'Study path inspired by the structure of the Brazilian course book <em>Descomplicando a Música</em>. Original texts and scenes.',
  },
});
applyDom();
bindLangSwitch();

// ---------- mini diagramas visuais de cada building block ----------
function renderViz(id) {
  const isPt = lang === 'pt';
  const rootLbl = isPt ? 'Dó' : 'C';
  const octLbl = isPt ? 'Dó′' : 'C′';
  const thirdLbl = isPt ? 'Mi' : 'E';
  const fifthLbl = isPt ? 'Sol' : 'G';
  const scaleNotes = isPt ? ['Dó', 'Ré', 'Mi', 'Fá', 'Sol', 'Lá', 'Si', 'Dó′'] : ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C′'];

  if (id === 'som') {
    return `
      <div class="bb-viz bb-viz-wave" data-viz="som">
        <svg viewBox="0 0 240 42" preserveAspectRatio="none" aria-hidden="true">
          <path class="wave-fg" data-token="wave" d="M2 21 C 18 3, 34 39, 50 21 C 63 5, 76 37, 89 21 C 100 6, 111 36, 122 21 C 131 7, 140 35, 149 21 C 157 8, 165 34, 173 21 C 181 8, 189 34, 197 21 C 205 8, 213 34, 221 21 C 228 10, 233 30, 238 21" />
        </svg>
        <span class="bb-viz-caption" data-token="waveTag">185 Hz ↝ 261.6 Hz</span>
      </div>`;
  }
  if (id === 'nota') {
    const dots = [];
    for (let i = 0; i <= 12; i++) {
      const nat = isNatural(i % 12);
      if (i === 0) {
        dots.push(`<span class="chrom-dot is-root" data-token="n0"><b>${rootLbl}</b></span>`);
      } else if (i === 12) {
        dots.push(`<span class="chrom-dot is-root is-oct" data-token="n12"><b>${octLbl}</b></span>`);
      } else {
        dots.push(`<span class="chrom-dot ${nat ? '' : 'is-acc'}"></span>`);
      }
    }
    return `<div class="bb-viz bb-viz-notes" data-viz="nota">${dots.join('')}</div>`;
  }
  if (id === 'intervalo') {
    const dist = isPt ? '2 tons · 3ª maior' : '2 tones · major 3rd';
    return `
      <div class="bb-viz bb-viz-interval" data-viz="intervalo">
        <span class="iv-pill" data-token="ivA">${rootLbl}</span>
        <span class="iv-bridge" data-token="ivBridge"><em>${dist}</em></span>
        <span class="iv-pill" data-token="ivB">${thirdLbl}</span>
      </div>`;
  }
  if (id === 'escala') {
    return `
      <div class="bb-viz bb-viz-scale" data-viz="escala">
        ${scaleNotes
          .map((n, i) => `<span class="sc-pill ${i === 0 || i === 7 ? 'is-tonic' : ''}" data-token="s${i}">${n}</span>`)
          .join('')}
      </div>`;
  }
  if (id === 'acorde') {
    const lbls = isPt ? ['1ª', '3ª', '5ª'] : ['1st', '3rd', '5th'];
    const chSub = isPt ? 'Dó maior' : 'C major';
    return `
      <div class="bb-viz bb-viz-chord" data-viz="acorde">
        <div class="ch-stack">
          <span class="ch-voice" data-token="c2"><small>${lbls[2]}</small>${fifthLbl}</span>
          <span class="ch-voice" data-token="c1"><small>${lbls[1]}</small>${thirdLbl}</span>
          <span class="ch-voice" data-token="c0"><small>${lbls[0]}</small>${rootLbl}</span>
        </div>
        <span class="ch-eq">=</span>
        <span class="ch-result" data-token="cAll"><b>C</b><small>${chSub}</small></span>
      </div>`;
  }
  const roles = isPt
    ? ['casa', 'cor', 'passeio', 'tensão', 'casa']
    : ['home', 'color', 'motion', 'tension', 'home'];
  const chords = ['I · C', 'vi · Am', 'IV · F', 'V · G', 'I · C'];
  const cls = ['fn-rest', 'fn-move', 'fn-move', 'fn-tens', 'fn-rest'];
  return `
    <div class="bb-viz bb-viz-field" data-viz="campo">
      ${chords
        .map((c, i) => `<span class="hf-pill ${cls[i]}" data-token="h${i}"><b>${c}</b><small>${roles[i]}</small></span>`)
        .join('')}
    </div>`;
}

// ---------- cartões dos 6 building blocks ----------
const blocksGrid = document.getElementById('blocks-grid');
const blockCards = new Map();

BLOCKS[lang].forEach((b) => {
  const li = document.createElement('li');
  li.className = 'block-card';
  li.dataset.block = b.id;
  li.innerHTML = `
    <div class="block-top">
      <span class="block-num">${b.num}</span>
      <span class="block-dep">${b.dep}</span>
    </div>
    <h3>${b.name}</h3>
    <p class="block-formula">${b.formula}</p>
    ${renderViz(b.id)}
    <p class="block-desc">${b.desc}</p>
    <div class="block-foot">
      <button type="button" class="btn block-play" data-play-block="${b.id}">${t('listenBlock')}</button>
      <a class="block-mod-link ${b.ready ? 'is-ready' : 'is-soon'}" href="${b.href}">${b.linkLabel}</a>
    </div>
  `;
  blocksGrid.appendChild(li);
  blockCards.set(b.id, { el: li, data: b });
});

// ---------- grupos de módulos conectados aos blocos ----------
const wrap = document.getElementById('modules');
const bNames = BLOCK_NAMES[lang];

GROUPS[lang].forEach((grp) => {
  const sec = document.createElement('div');
  sec.className = 'module-group';
  sec.innerHTML = `
    <div class="module-group-head">
      <p class="num">${grp.stage}</p>
      <h3>${grp.title}</h3>
      <p>${grp.sub}</p>
    </div>
    <div class="modules-row"></div>
  `;
  const row = sec.querySelector('.modules-row');

  grp.items.forEach((item) => {
    const a = document.createElement(item.href ? 'a' : 'div');
    if (item.side) {
      a.className = 'module-card side';
      a.href = item.href;
      a.innerHTML = `
        <p class="num">★ ${t('side')}</p>
        <h4>${item.title}</h4>
        <p>${item.desc}</p>
        <div class="module-meta">
          <div class="module-tags">${item.blocks.map((k) => `<span class="m-tag">${bNames[k]}</span>`).join('')}</div>
          <span class="badge">${t('optional')}</span>
        </div>`;
    } else {
      a.className = `module-card ${item.ready ? 'ready' : 'soon'}`;
      if (item.ready && item.href) a.href = item.href;
      a.innerHTML = `
        <p class="num">${t('module')} ${item.num}</p>
        <h4>${item.title}</h4>
        <p>${item.desc}</p>
        <div class="module-meta">
          <div class="module-tags">${item.blocks.map((k) => `<span class="m-tag">${bNames[k]}</span>`).join('')}</div>
          <span class="badge">${item.ready ? t('ready') : t('soon')}</span>
        </div>`;
    }
    row.appendChild(a);
  });

  wrap.appendChild(sec);
});

// ---------- hélice das alturas: 3 oitavas, a mesma nota alinhada na vertical ----------
const stage = new Stage(document.getElementById('helix'), {
  position: [0, 1.2, 14],
  target: [0, 0, 0],
  controls: false,
});
const helix = new THREE.Group();
helix.position.x = 5.6;
stage.onResize = (w) => (helix.position.x = w < 900 ? 0 : 5.6);
stage.scene.add(helix);

const R = 2.6;
const RISE = 0.42; // subida por semitom
const nodes = [];
const nodeByMidi = new Map();
const pts = [];
for (let i = 0; i <= 36; i++) {
  const a = (i / 12) * Math.PI * 2;
  const y = (i - 18) * RISE * 0.36;
  const p = new THREE.Vector3(Math.sin(a) * R, y, Math.cos(a) * R);
  pts.push(p);
  if (i === 36) break;
  const nat = isNatural(i % 12);
  const color = new THREE.Color().setHSL((i % 12) / 12, 0.65, nat ? 0.62 : 0.42);
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(nat ? 0.24 : 0.17, 24, 16),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.25, roughness: 0.35 }),
  );
  m.position.copy(p);
  const midi = 48 + i;
  m.userData = { midi, glow: 0 };
  helix.add(m);
  nodes.push(m);
  nodeByMidi.set(midi, m);
  if (i >= 12 && i < 24 && nat) {
    const s = makeSprite(name(i % 12), 0.34, { color: '#2e2014', weight: 600 });
    s.position.copy(p).multiplyScalar(1.28).setY(p.y);
    helix.add(s);
  }
}
const curve = new THREE.CatmullRomCurve3(pts);
helix.add(
  new THREE.Mesh(
    new THREE.TubeGeometry(curve, 400, 0.025, 8),
    new THREE.MeshStandardMaterial({ color: 0x8a7352, roughness: 0.5 }),
  ),
);

function pulseHelix(midis) {
  for (const m of midis) {
    const node = nodeByMidi.get(m);
    if (node) node.userData.glow = 1.15;
  }
}

stage.onClick(nodes, (hit) => {
  const u = hit.object.userData;
  u.glow = 1;
  playTone(midiToFreq(u.midi), { timbre: 'piano', duration: 0.8, gain: 0.25 });
});
stage.hoverCursor(nodes);

// toca suavemente uma nota a cada instante só no visual
let auto = 0;
stage.onUpdate((dt, tt) => {
  helix.rotation.y = tt * 0.18;
  auto += dt;
  if (auto > 0.35) {
    auto = 0;
    nodes[Math.floor(tt / 0.35) % nodes.length].userData.glow = Math.max(
      nodes[Math.floor(tt / 0.35) % nodes.length].userData.glow,
      0.85,
    );
  }
  for (const n of nodes) {
    n.userData.glow = Math.max(0, n.userData.glow - dt * 1.2);
    n.material.emissiveIntensity = 0.25 + n.userData.glow * 1.6;
    n.scale.setScalar(1 + n.userData.glow * 0.5);
  }
});

// ---------- motor sonoro & visual dos 6 blocos ----------
let activeBlockId = null;
let timers = [];
let customCleanup = null;

function later(ms, fn) {
  const id = setTimeout(fn, ms);
  timers.push(id);
}

function clearTrailVisuals() {
  for (const id of timers) clearTimeout(id);
  timers = [];
  if (customCleanup) {
    customCleanup();
    customCleanup = null;
  }
  activeBlockId = null;

  for (const { el } of blockCards.values()) {
    el.classList.remove('is-playing');
    const btn = el.querySelector('[data-play-block]');
    if (btn) {
      btn.textContent = t('listenBlock');
      btn.setAttribute('aria-pressed', 'false');
    }
    el.querySelectorAll('.is-lit').forEach((n) => n.classList.remove('is-lit'));
  }
}

function lightToken(blockId, token, keep = false) {
  const entry = blockCards.get(blockId);
  if (!entry) return;
  if (!keep) entry.el.querySelectorAll('.is-lit').forEach((n) => n.classList.remove('is-lit'));
  const target = entry.el.querySelector(`[data-token="${token}"]`);
  if (target) target.classList.add('is-lit');
}

function playContinuousWave(durationSec) {
  const c = audio();
  const now = c.currentTime;
  const osc = c.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(185, now);
  osc.frequency.exponentialRampToValueAtTime(midiToFreq(60), now + 0.85);

  const g = c.createGain();
  g.gain.setValueAtTime(0, now);
  g.gain.linearRampToValueAtTime(0.24, now + 0.06);
  g.gain.setValueAtTime(0.24, now + durationSec - 0.25);
  g.gain.linearRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(g).connect(masterNode());
  osc.start(now);
  osc.stop(now + durationSec + 0.06);

  return () => {
    try {
      const tNow = c.currentTime;
      g.gain.cancelScheduledValues(tNow);
      g.gain.setTargetAtTime(0, tNow, 0.02);
      osc.stop(tNow + 0.08);
    } catch {
      /* já parado */
    }
  };
}

/**
 * Agenda o áudio e os destaques visuais de um único building block a partir de `offsetSec`.
 * Retorna a duração em segundos desse bloco.
 */
function scheduleBlock(id, offsetSec = 0) {
  const c = audio();
  const t0 = c.currentTime + offsetSec;
  const ms0 = offsetSec * 1000;

  later(ms0, () => {
    for (const [k, { el }] of blockCards) {
      const on = k === id;
      el.classList.toggle('is-playing', on);
      const btn = el.querySelector('[data-play-block]');
      if (btn) {
        btn.textContent = on ? t('playingBlock') : t('listenBlock');
        btn.setAttribute('aria-pressed', String(on));
      }
      if (!on) el.querySelectorAll('.is-lit').forEach((n) => n.classList.remove('is-lit'));
    }
  });

  if (id === 'som') {
    later(ms0, () => {
      customCleanup = playContinuousWave(1.75);
      lightToken('som', 'wave', true);
      lightToken('som', 'waveTag', true);
    });
    later(ms0 + 850, () => pulseHelix([60]));
    return 1.95;
  }

  if (id === 'nota') {
    playTone(midiToFreq(60), { timbre: 'piano', when: t0, duration: 0.65, gain: 0.28 });
    playTone(midiToFreq(72), { timbre: 'piano', when: t0 + 0.75, duration: 0.85, gain: 0.26 });
    later(ms0, () => {
      lightToken('nota', 'n0');
      pulseHelix([60]);
    });
    later(ms0 + 750, () => {
      lightToken('nota', 'n12', true);
      pulseHelix([72]);
    });
    return 1.85;
  }

  if (id === 'intervalo') {
    playTone(midiToFreq(60), { timbre: 'piano', when: t0, duration: 0.5, gain: 0.26 });
    playTone(midiToFreq(64), { timbre: 'piano', when: t0 + 0.55, duration: 0.5, gain: 0.26 });
    playTone(midiToFreq(60), { timbre: 'piano', when: t0 + 1.15, duration: 0.95, gain: 0.22 });
    playTone(midiToFreq(64), { timbre: 'piano', when: t0 + 1.15, duration: 0.95, gain: 0.22 });
    later(ms0, () => {
      lightToken('intervalo', 'ivA');
      pulseHelix([60]);
    });
    later(ms0 + 550, () => {
      lightToken('intervalo', 'ivB');
      pulseHelix([64]);
    });
    later(ms0 + 1150, () => {
      lightToken('intervalo', 'ivA', true);
      lightToken('intervalo', 'ivBridge', true);
      lightToken('intervalo', 'ivB', true);
      pulseHelix([60, 64]);
    });
    return 2.25;
  }

  if (id === 'escala') {
    const scaleMidis = [60, 62, 64, 65, 67, 69, 71, 72];
    const step = 0.24;
    scaleMidis.forEach((m, i) => {
      const isLast = i === scaleMidis.length - 1;
      playTone(midiToFreq(m), {
        timbre: 'piano',
        when: t0 + i * step,
        duration: isLast ? 0.75 : 0.22,
        gain: isLast ? 0.28 : 0.23,
      });
      later(ms0 + i * step * 1000, () => {
        lightToken('escala', `s${i}`);
        pulseHelix([m]);
      });
    });
    return scaleMidis.length * step + 0.65;
  }

  if (id === 'acorde') {
    const triad = [60, 64, 67];
    triad.forEach((m, i) => {
      playTone(midiToFreq(m), { timbre: 'piano', when: t0 + i * 0.28, duration: 0.35, gain: 0.24 });
      later(ms0 + i * 280, () => {
        lightToken('acorde', `c${i}`, true);
        pulseHelix([m]);
      });
    });
    const strike = 0.95;
    [48, 60, 64, 67].forEach((m) => {
      playTone(midiToFreq(m), { timbre: 'piano', when: t0 + strike, duration: 1.15, gain: 0.2 });
    });
    later(ms0 + strike * 1000, () => {
      lightToken('acorde', 'cAll', true);
      pulseHelix([48, 60, 64, 67]);
    });
    return 2.3;
  }

  // campo harmônico: I (C) -> vi (Am) -> IV (F) -> V (G) -> I (C)
  const prog = [
    [48, 60, 64, 67],
    [57, 60, 64, 69],
    [53, 57, 60, 65],
    [55, 59, 62, 67],
    [48, 60, 64, 67, 72],
  ];
  const dur = 0.78;
  prog.forEach((notes, i) => {
    const isLast = i === prog.length - 1;
    notes.forEach((m) => {
      playTone(midiToFreq(m), {
        timbre: 'piano',
        when: t0 + i * dur,
        duration: isLast ? 1.25 : dur * 0.92,
        gain: isLast ? 0.18 : 0.17,
      });
    });
    later(ms0 + i * dur * 1000, () => {
      lightToken('campo', `h${i}`);
      pulseHelix(notes);
    });
  });
  return prog.length * dur + 0.65;
}

function startSingleBlock(id) {
  if (activeBlockId === id) {
    stopAllSound();
    return;
  }
  stopAllSound();
  claimAudio('home-trail', clearTrailVisuals);
  activeBlockId = id;
  const dur = scheduleBlock(id, 0.02);
  later((dur + 0.1) * 1000, () => {
    if (activeBlockId === id) clearTrailVisuals();
  });
}

blocksGrid.addEventListener('click', (e) => {
  const playBtn = e.target.closest('[data-play-block]');
  if (playBtn) {
    startSingleBlock(playBtn.dataset.playBlock);
    return;
  }
  // clicar no diagrama visual também toca o bloco
  const viz = e.target.closest('[data-viz]');
  if (viz) {
    startSingleBlock(viz.dataset.viz);
  }
});
