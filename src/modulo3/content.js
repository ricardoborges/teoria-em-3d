/**
 * Módulo 3 — Iniciando no mundo dos acordes.
 * Texto autoral, seguindo o roteiro de estudo e a trilha de building blocks:
 * Som -> Nota -> Intervalo -> Escala -> Acorde -> Campo Harmônico.
 */
export default {
  pt: {
    meta: { title: 'Módulo 3 · Iniciando no mundo dos acordes — Teoria em 3D' },
    nav: {
      brand: 'Teoria em 3D',
      acorde: 'O que é acorde',
      maiorMenor: 'Maior e menor',
      cifras: 'Cifras',
      instrumentos: 'Violão e piano',
      plataforma: 'Plataforma',
      exercicios: 'Exercícios',
    },
    common: {
      play: '▶ Tocar',
      stop: '■ Parar',
      soundHint: 'Ative o som do seu dispositivo',
    },
    hero: {
      kicker: 'Módulo 3',
      title: 'Iniciando no mundo <em>dos acordes</em>',
      lead: 'Nos módulos anteriores você viu como o Som vira Nota, como os Intervalos medem distâncias e como a Escala seleciona 7 notas. Agora vamos empilhar essas notas verticalmente para construir Acordes — a base que sustenta qualquer melodia.',
      trail: {
        summary: 'Usando Intervalos e Escalas para erguer o bloco 05 (Acordes)',
        steps: {
          som: { status: 'done', href: './modulo-1.html#fisica', tag: '✓' },
          nota: { status: 'done', href: './modulo-1.html#notas', tag: '✓' },
          intervalo: { status: 'done', href: './modulo-2.html#qualidades', tag: '✓' },
          escala: { status: 'done', href: './modulo-2.html#escalas', tag: '✓' },
          acorde: { status: 'active', href: '#acorde', tag: 'aqui' },
          campo: { status: 'upcoming', href: '#plataforma' },
        },
      },
      topics: [
        ['acorde', 'O que é um acorde (linha vs. torre)'],
        ['maior-menor', 'Maior e menor: o meio tom que muda tudo'],
        ['cifras', 'Lendo suas primeiras cifras'],
        ['instrumentos', 'Por que 6 cordas tocam 3 notas?'],
        ['plataforma', 'Acordes como plataforma da melodia'],
      ],
    },

    acorde: {
      num: '01',
      title: 'O que é um acorde?',
      body: `
<p>Quando tocamos notas da escala <strong>uma depois da outra</strong>, desenhamos uma linha horizontal no tempo: isso é <strong>melodia</strong>. Quando tocamos <strong>três ou mais notas diferentes ao mesmo tempo</strong>, erguemos uma torre vertical: isso é um <strong>acorde</strong>.</p>
<p>Mas não vale empilhar três notas vizinhas quaisquer (como Dó, Ré e Mi juntas — tente no piano: soa embolado). A receita clássica de um acorde básico, chamado <strong>tríade</strong>, é pular uma nota da escala a cada passo — ou seja, <strong>empilhar intervalos de terça</strong>:</p>
<ul class="defs">
  <li><span class="dot" style="background:#c8861f"></span><strong>1ª (Fundamental / Raiz)</strong> — a nota que dá nome e chão ao acorde.</li>
  <li><span class="dot" style="background:#6a58b0"></span><strong>3ª (Terça)</strong> — define o humor do acorde (se ele é maior ou menor).</li>
  <li><span class="dot" style="background:#2f8a7c"></span><strong>5ª (Quinta)</strong> — fecha a moldura com peso e estabilidade.</li>
</ul>
<p>E se tocarmos só duas notas, como <strong>1ª + 5ª</strong>? É o famoso <em>power chord</em> do rock (escrito <code>C5</code>). Tecnicamente ele é um intervalo harmônico (díade): potente, mas sem a terça ele fica neutro — nem maior, nem menor.</p>
<p class="tip">Alterne entre <strong>Melodia</strong>, <strong>Arpejo</strong>, <strong>Acorde</strong> e <strong>Sem 3ª (power chord)</strong>. Repare como as notas 1ª, 3ª e 5ª saem da própria escala para formar a torre.</p>`,
      modeMelody: '→ Melodia',
      modeArp: '↗ Arpejo',
      modeChord: '▤ Acorde',
      modePower: '⚡ Sem 3ª (5)',
      caption: 'Âmbar = 1ª (raiz) · Violeta = 3ª · Verde-azulado = 5ª · Cinza = demais graus da escala',
      readoutChord: '{root} maior: {n1} (1ª) + {n3} (3ª) + {n5} (5ª) soando juntas',
      readoutArp: 'Arpejo de {root}: as notas do acorde tocadas uma a uma ({n1} → {n3} → {n5})',
      readoutMelody: 'Escala de {root}: notas em fila horizontal (melodia)',
      readoutPower: '{sym}5 (power chord): só {n1} (1ª) + {n5} (5ª) — sem a 3ª, não é maior nem menor',
    },

    maiorMenor: {
      num: '02',
      title: 'Maior e menor: o meio tom que muda tudo',
      body: `
<p>Aqui fica claro por que <strong>os intervalos são a peça mais importante da música</strong>. Pegue Dó maior (<code>C</code>) e Dó menor (<code>Cm</code>): os dois começam em Dó (1ª) e terminam em Sol (5ª justa, a 3 tons e meio de distância). A moldura externa é idêntica.</p>
<p>Tudo muda na distância interna da <strong>terça</strong>:</p>
<ul class="q-legend">
  <li style="--q:#c8861f"><b>Acorde Maior (3M + 3m)</b>Da 1ª até a 3ª há uma <strong>terça maior (2 tons)</strong>; da 3ª até a 5ª sobra uma <strong>terça menor (1,5 tom)</strong>. Som aberto, claro, solar.</li>
  <li style="--q:#6a58b0"><b>Acorde Menor (3m + 3M)</b>Da 1ª até a 3ª há uma <strong>terça menor (1,5 tom)</strong>; da 3ª até a 5ª sobra uma <strong>terça maior (2 tons)</strong>. Som introspectivo, denso, melancólico.</li>
</ul>
<p>Repare na simetria: os dois acordes usam <strong>exatamente os mesmos dois tijolos</strong> (um de 2 tons e outro de 1,5 tom) — só invertem qual tijolo vai embaixo e qual vai em cima! Basta descer a nota do meio em <strong>1 semitom</strong> (Mi → Mib) para transformar um acorde maior em menor.</p>
<p class="tip">Clique em <strong>⇄ Comparar</strong> para ouvir o acorde maior e logo em seguida o menor na mesma raiz. Veja apenas o pilar do meio deslizar meio tom para a esquerda.</p>`,
      major: 'Maior',
      minor: 'Menor (m)',
      compare: '⇄ Comparar Maior → Menor',
      brick3M: '3M (2t)',
      brick3m: '3m (1,5t)',
      frame5J: '5J (3,5 tons)',
      caption: 'Os mesmos dois intervalos (3M e 3m) em ordem invertida produzem humores opostos',
      readoutMaj: '{sym} ({name} maior): {n1} ──2t──▶ {n3} ──1,5t──▶ {n5}',
      readoutMin: '{sym}m ({name} menor): {n1} ──1,5t──▶ {n3} ──2t──▶ {n5}',
    },

    cifras: {
      num: '03',
      title: 'Lendo suas primeiras cifras',
      body: `
<p><strong>Cifra</strong> é a notação compacta universal usada para dar nome aos acordes. Em vez de escrever “Fá sustenido menor” por extenso em cima da letra de uma música, escrevemos apenas <code>F#m</code>.</p>
<p>Pense na cifra como uma <strong>assinatura de três campos</strong> lida da esquerda para a direita:</p>
<div class="math-box">
  <p><span class="dot" style="background:#c8861f"></span><code>A … G</code> <strong>1. Letra maiúscula</strong> — aponta a nota raiz: <code>C</code>=Dó, <code>D</code>=Ré, <code>E</code>=Mi, <code>F</code>=Fá, <code>G</code>=Sol, <code>A</code>=Lá, <code>B</code>=Si.</p>
  <p><span class="dot" style="background:#2f8a7c"></span><code># / b</code> <strong>2. Alteração da raiz (opcional)</strong> — colada na letra, sobe ou desce a raiz meio tom. Em <code>F#m</code>, o <code>#</code> pertence ao Fá, não ao <code>m</code>!</p>
  <p><span class="dot" style="background:#6a58b0"></span><code>(vazio) / m / 5</code> <strong>3. Qualidade</strong> — se não houver nada depois da raiz, o acorde é <strong>maior</strong> (<code>C</code>). Se houver um <code>m</code> minúsculo, é <strong>menor</strong> (<code>Cm</code>). Se houver <code>5</code>, é <em>power chord</em> sem terça (<code>C5</code>).</p>
</div>
<p>No Módulo 4 vamos acrescentar números como <code>7</code>, <code>maj7</code> e <code>sus4</code> a essa mesma lógica — sem nunca precisar decorar tabelas.</p>
<p class="tip">Monte qualquer cifra combinando os três seletores abaixo da cena e veja a fórmula desmontada ao vivo no teclado.</p>`,
      rootLbl: 'Raiz:',
      accLbl: 'Alteração:',
      qualLbl: 'Tipo:',
      natural: 'natural',
      qMaj: 'Maior (vazio)',
      qMin: 'Menor (m)',
      qPow: 'Quinta (5)',
      playArp: '↗ Arpejar',
      playChord: '▶ Acorde',
      caption: 'Raiz (âmbar) + Alteração + Qualidade = notas exatas no teclado',
      explainMaj: '{sym} = raiz {root} + terça maior ({n3}) + quinta justa ({n5})',
      explainMin: '{sym} = raiz {root} + terça menor ({n3}) + quinta justa ({n5})',
      explainPow: '{sym} = raiz {root} + quinta justa ({n5}) · sem terça',
    },

    instrumentos: {
      num: '04',
      title: 'Por que 6 cordas tocam apenas 3 notas?',
      body: `
<p>Essa é uma das maiores confusões de quem começa no violão ou na guitarra: <em>“Se o acorde de Dó maior só tem 3 notas (Dó, Mi e Sol), por que eu toco 5 ou 6 cordas de uma vez?”</em></p>
<p>Porque o instrumento <strong>repete as mesmas três notas em oitavas diferentes</strong> para o som ganhar corpo! No formato aberto de <code>C</code>, por exemplo, a 6ª corda não é tocada (<code>×</code>) e as outras cinco tocam <strong>Dó3, Mi3, Sol3, Dó4 e Mi4</strong> — cinco cordas vibrando, mas apenas as classes Dó, Mi e Sol.</p>
<p>Compare também os pares <code>E</code> / <code>Em</code>, <code>A</code> / <code>Am</code> e <code>D</code> / <code>Dm</code>: repare que <strong>um único dedo recuando uma casa</strong> (1 semitom!) muda a terça e transforma o acorde maior em menor.</p>
<p class="tip">Escolha um acorde aberto abaixo. Use <strong>Dedilhar</strong> para ouvir corda por corda e ver em qual tecla do piano cada corda aterrissa.</p>`,
      strum: '▶ Rasguear',
      arp: '↗ Dedilhar cordas',
      caption: 'Âmbar = 1ª (raiz) · Violeta = 3ª · Verde-azulado = 5ª · ○ = corda solta · × = corda abafada',
      readout: '{sym} ({fullName}) — {strings} cordas tocadas, mas só 3 notas: {notes}',
    },

    plataforma: {
      num: '05',
      title: 'Acordes como plataforma da melodia',
      body: `
<p>Chegamos ao elo que conecta os acordes ao próximo bloco da trilha (o <strong>Campo Harmônico</strong>): numa música real, os acordes se sucedem no tempo formando <strong>plataformas</strong> sobre as quais a melodia caminha.</p>
<p>O mais fascinante é que <strong>uma mesma nota melódica muda completamente de cor emocional dependendo do acorde embaixo dela</strong>. Faça o teste no modo <em>“Mesma nota em 4 acordes”</em>: a melodia canta sempre a nota <strong>Dó</strong>, mas embaixo dela passam <code>C</code> (onde Dó é a 1ª em repouso), <code>Am</code> (onde Dó vira a 3ª menor doce), <code>F</code> (onde Dó é a 5ª estável) e <code>G7/G</code> (tensão pedindo volta para casa).</p>
<p>Quando vários acordes pertencem à mesma escala e trabalham em equipe desse jeito, temos um <strong>Campo Harmônico</strong> — tema dos próximos módulos.</p>
<p class="tip">Ouça a melodia completa com os acordes, isole cada camada e depois ative <strong>Mesma nota em 4 acordes</strong> para sentir o chão harmônico mudar o sentido de uma única nota.</p>`,
      play: '▶ Tocar progressão',
      stop: '■ Parar',
      modeSong: 'Melodia + Acordes',
      modeSame: 'Mesma nota nos 4 acordes',
      onlyChords: 'Só acordes',
      caption: 'Plataformas: C → Am → F → G · Esfera superior = nota da melodia no tempo',
      readout: 'Acorde {chord} ({notes}) sustentando a nota {mel} ({role})',
      roles: {
        r1: '1ª do acorde · repouso em casa',
        r3m: '3ª menor de Am · cor melancólica',
        r5: '5ª justa de F · apoio aberto',
        r4: 'suspensão sobre G · pede resolução',
        mel: 'nota da melodia sobre a plataforma',
      },
    },

    exercicios: {
      num: '06',
      title: 'Exercícios',
      intro: 'Hora de consolidar o Bloco 05 (Acordes) antes de avançar.',
      right: 'Correto!',
      wrong: 'Quase.',
      score: 'Você acertou {n} de {total}.',
      retry: 'Tentar de novo',
      questions: [
        {
          q: 'Qual é a diferença fundamental entre uma melodia e um acorde?',
          o: [
            'Melodia usa teclas brancas; acorde usa teclas pretas',
            'Melodia organiza notas em sequência no tempo; acorde empilha 3 ou mais notas simultaneamente',
            'Acorde só existe no violão; melodia só existe na voz',
            'Acorde é sempre mais agudo que a melodia',
          ],
          a: 1,
          e: 'Melodia é horizontal (uma nota após a outra); acorde é vertical (três ou mais notas soando juntas).',
        },
        {
          q: 'Quais graus da escala formam uma tríade básica?',
          o: ['1º, 2º e 3º graus', '1º, 4º e 5º graus', '1º, 3º e 5º graus (empilhando terças)', '1º, 5º e 8º graus'],
          a: 2,
          e: 'Pulando uma nota da escala a cada passo (1º, 3º e 5º graus), empilhamos intervalos de terça.',
        },
        {
          q: 'O que transforma o acorde de Dó maior (Dó–Mi–Sol) em Dó menor (Dó–Mib–Sol)?',
          o: [
            'Subir a 5ª meio tom (Sol → Sol#)',
            'Descer a 3ª meio tom (Mi → Mib)',
            'Trocar a raiz Dó por Ré',
            'Tocar o acorde uma oitava abaixo',
          ],
          a: 1,
          e: 'A 1ª (Dó) e a 5ª justa (Sol) continuam iguais; basta descer a 3ª em 1 semitom (de 3ª maior para 3ª menor).',
        },
        {
          q: 'Como ficam os dois intervalos internos (de 1ª→3ª e de 3ª→5ª) num acorde MAIOR?',
          o: [
            '3ª maior (2 tons) embaixo + 3ª menor (1,5 tom) em cima',
            '3ª menor (1,5 tom) embaixo + 3ª maior (2 tons) em cima',
            'Duas terças maiores (2t + 2t)',
            'Dois semitons seguidos',
          ],
          a: 0,
          e: 'No acorde maior temos 3M (2 tons) da raiz até a terça, e 3m (1,5 tom) da terça até a quinta, somando a 5ª justa (3,5 tons).',
        },
        {
          q: 'Por que um power chord como C5 (apenas Dó + Sol) não é nem maior nem menor?',
          o: [
            'Porque é tocado rápido demais',
            'Porque não possui a 3ª, que é a nota responsável por definir o modo maior ou menor',
            'Porque não tem nota raiz',
            'Porque usa duas quintas diferentes',
          ],
          a: 1,
          e: 'Sem a 3ª (Mi ou Mib), resta apenas a moldura neutra de 1ª + 5ª justa.',
        },
        {
          q: 'O que significa exatamente a cifra F#m?',
          o: [
            'Fá maior com a quinta sustenida',
            'Fá menor com todas as notas sustenidas',
            'Acorde menor construído sobre a raiz Fá sustenido (F#)',
            'Uma nota individual Fá# tocada fraca',
          ],
          a: 2,
          e: 'Lemos da esquerda para a direita: F# indica a nota raiz (Fá sustenido) e o m minúsculo indica qualidade menor.',
        },
        {
          q: 'Ao tocar o acorde de Mi maior (E) solto nas 6 cordas do violão, quantas notas diferentes (classes de nota) estamos ouvindo?',
          o: ['6 notas diferentes', '3 notas (Mi, Sol# e Si) repetidas em oitavas diferentes', 'Apenas 1 nota (Mi)', '5 notas da escala pentatônica'],
          a: 1,
          e: 'As 6 cordas tocam Mi2, Si2, Mi3, Sol#3, Si3 e Mi4 — todas são repetições da tríade Mi (1ª), Sol# (3ª) e Si (5ª).',
        },
        {
          q: 'Por que dizemos que os acordes funcionam como “plataformas” para a melodia?',
          o: [
            'Porque impedem a melodia de mudar de ritmo',
            'Porque fornecem o contexto harmônico embaixo da melodia, mudando a sensação até de uma mesma nota',
            'Porque toda melodia precisa tocar apenas a raiz do acorde',
            'Porque acordes só tocam nas pausas da melodia',
          ],
          a: 1,
          e: 'A mesma nota melódica ganha papéis e emoções diferentes conforme o acorde que a sustenta embaixo.',
        },
      ],
    },

    footer: {
      text: 'Roteiro de estudo inspirado no Módulo 3 da apostila <em>Descomplicando a Música</em>. Textos, cenas 3D e exercícios originais.',
      prev: '← Módulo 2 — Aprendendo a se localizar',
      next: 'Próximo: Módulo 4 — Aprendendo a construir acordes (em breve)',
      home: '← Trilha e todos os módulos',
    },
  },

  en: {
    meta: { title: 'Module 3 · Into the world of chords — Theory in 3D' },
    nav: {
      brand: 'Theory in 3D',
      acorde: 'What is a chord',
      maiorMenor: 'Major & minor',
      cifras: 'Chord symbols',
      instrumentos: 'Guitar & piano',
      plataforma: 'Platform',
      exercicios: 'Exercises',
    },
    common: {
      play: '▶ Play',
      stop: '■ Stop',
      soundHint: 'Turn your sound on',
    },
    hero: {
      kicker: 'Module 3',
      title: 'Into the world <em>of chords</em>',
      lead: 'In the first two modules you saw how Sound becomes Notes, how Intervals measure distances and how a Scale selects 7 notes. Now we stack those notes vertically to build Chords — the harmonic foundation beneath melodies.',
      trail: {
        summary: 'Using Intervals and Scales to raise block 05 (Chords)',
        steps: {
          som: { status: 'done', href: './modulo-1.html#fisica', tag: '✓' },
          nota: { status: 'done', href: './modulo-1.html#notas', tag: '✓' },
          intervalo: { status: 'done', href: './modulo-2.html#qualidades', tag: '✓' },
          escala: { status: 'done', href: './modulo-2.html#escalas', tag: '✓' },
          acorde: { status: 'active', href: '#acorde', tag: 'here' },
          campo: { status: 'upcoming', href: '#plataforma' },
        },
      },
      topics: [
        ['acorde', 'What a chord is (line vs. tower)'],
        ['maior-menor', 'Major and minor: one half step changes everything'],
        ['cifras', 'Reading your first chord symbols'],
        ['instrumentos', 'Why do 6 guitar strings play 3 notes?'],
        ['plataforma', 'Chords as the platform for melody'],
      ],
    },

    acorde: {
      num: '01',
      title: 'What is a chord?',
      body: `
<p>When we play scale notes <strong>one after another</strong>, we draw a horizontal line in time: that is <strong>melody</strong>. When we play <strong>three or more different notes simultaneously</strong>, we raise a vertical tower: that is a <strong>chord</strong>.</p>
<p>Yet stacking any three adjacent notes (like C, D and E together) sounds muddy. The classic recipe for a basic chord, called a <strong>triad</strong>, skips every other scale note — in other words, <strong>stacks intervals of a third</strong>:</p>
<ul class="defs">
  <li><span class="dot" style="background:#c8861f"></span><strong>Root (1st)</strong> — the note that names and grounds the chord.</li>
  <li><span class="dot" style="background:#6a58b0"></span><strong>Third (3rd)</strong> — defines the chord’s character (major or minor).</li>
  <li><span class="dot" style="background:#2f8a7c"></span><strong>Fifth (5th)</strong> — locks the frame with stability and weight.</li>
</ul>
<p>What if we play only two notes, such as <strong>1st + 5th</strong>? That is rock’s famous <em>power chord</em> (written <code>C5</code>). Technically it is a harmonic interval (dyad): punchy, yet without the third it stays neutral — neither major nor minor.</p>
<p class="tip">Switch between <strong>Melody</strong>, <strong>Arpeggio</strong>, <strong>Chord</strong> and <strong>No 3rd (power chord)</strong>. Watch degrees 1, 3 and 5 rise straight out of the scale to build the tower.</p>`,
      modeMelody: '→ Melody',
      modeArp: '↗ Arpeggio',
      modeChord: '▤ Chord',
      modePower: '⚡ No 3rd (5)',
      caption: 'Amber = Root (1st) · Violet = 3rd · Teal = 5th · Muted = remaining scale degrees',
      readoutChord: '{root} major: {n1} (1st) + {n3} (3rd) + {n5} (5th) sounding together',
      readoutArp: '{root} arpeggio: chord notes played one by one ({n1} → {n3} → {n5})',
      readoutMelody: '{root} scale: notes in a horizontal line (melody)',
      readoutPower: '{sym}5 (power chord): only {n1} (1st) + {n5} (5th) — with no 3rd, neither major nor minor',
    },

    maiorMenor: {
      num: '02',
      title: 'Major and minor: one half step changes everything',
      body: `
<p>Here you see why <strong>intervals are the single most important concept in music</strong>. Take C major (<code>C</code>) and C minor (<code>Cm</code>): both start on C (root) and top out on G (a perfect fifth, 3.5 tones up). Their outer frame is identical.</p>
<p>Everything changes in the internal distance of the <strong>third</strong>:</p>
<ul class="q-legend">
  <li style="--q:#c8861f"><b>Major Chord (M3 + m3)</b>From root to 3rd is a <strong>major third (2 tones)</strong>; from 3rd to 5th is a <strong>minor third (1.5 tones)</strong>. Bright, open, sunlit.</li>
  <li style="--q:#6a58b0"><b>Minor Chord (m3 + M3)</b>From root to 3rd is a <strong>minor third (1.5 tones)</strong>; from 3rd to 5th is a <strong>major third (2 tones)</strong>. Introspective, warm, melancholic.</li>
</ul>
<p>Notice the symmetry: both chords use <strong>the exact same two interval bricks</strong> (one of 2 tones and one of 1.5 tones) — they simply swap which brick goes on the bottom and which goes on top! Lowering the middle note by <strong>1 semitone</strong> (E → Eb) turns any major chord minor.</p>
<p class="tip">Click <strong>⇄ Compare</strong> to hear major followed immediately by minor on the same root. Watch only the middle pillar slide one key to the left.</p>`,
      major: 'Major',
      minor: 'Minor (m)',
      compare: '⇄ Compare Major → Minor',
      brick3M: 'M3 (2t)',
      brick3m: 'm3 (1.5t)',
      frame5J: 'P5 (3.5 tones)',
      caption: 'The exact same two intervals (M3 and m3) in swapped order create opposite moods',
      readoutMaj: '{sym} ({name} major): {n1} ──2t──▶ {n3} ──1.5t──▶ {n5}',
      readoutMin: '{sym}m ({name} minor): {n1} ──1.5t──▶ {n3} ──2t──▶ {n5}',
    },

    cifras: {
      num: '03',
      title: 'Reading your first chord symbols',
      body: `
<p><strong>Chord symbols</strong> are the compact universal shorthand musicians put above lyrics and lead sheets. Instead of writing “F sharp minor” in full, we write <code>F#m</code>.</p>
<p>Read a chord symbol left-to-right like a <strong>three-part signature</strong>:</p>
<div class="math-box">
  <p><span class="dot" style="background:#c8861f"></span><code>A … G</code> <strong>1. Capital letter</strong> — names the root note: <code>C</code>, <code>D</code>, <code>E</code>, <code>F</code>, <code>G</code>, <code>A</code>, <code>B</code>.</p>
  <p><span class="dot" style="background:#2f8a7c"></span><code># / b</code> <strong>2. Root accidental (optional)</strong> — attached to the letter, shifts the root by a half step. In <code>F#m</code>, the <code>#</code> belongs to F, not to <code>m</code>!</p>
  <p><span class="dot" style="background:#6a58b0"></span><code>(blank) / m / 5</code> <strong>3. Quality</strong> — nothing after the root means <strong>major</strong> (<code>C</code>). A lowercase <code>m</code> means <strong>minor</strong> (<code>Cm</code>). A <code>5</code> means a no-third <em>power chord</em> (<code>C5</code>).</p>
</div>
<p>In Module 4 we will plug numbers like <code>7</code>, <code>maj7</code> and <code>sus4</code> into this exact same grammar — zero rote memorization required.</p>
<p class="tip">Assemble any chord symbol with the three selectors below the stage and watch it decode onto the 3D keyboard.</p>`,
      rootLbl: 'Root:',
      accLbl: 'Accidental:',
      qualLbl: 'Quality:',
      natural: 'natural',
      qMaj: 'Major (blank)',
      qMin: 'Minor (m)',
      qPow: 'Fifth (5)',
      playArp: '↗ Arpeggiate',
      playChord: '▶ Chord',
      caption: 'Root (amber) + Accidental + Quality = exact keys on the keyboard',
      explainMaj: '{sym} = root {root} + major 3rd ({n3}) + perfect 5th ({n5})',
      explainMin: '{sym} = root {root} + minor 3rd ({n3}) + perfect 5th ({n5})',
      explainPow: '{sym} = root {root} + perfect 5th ({n5}) · no 3rd',
    },

    instrumentos: {
      num: '04',
      title: 'Why do 6 strings play just 3 notes?',
      body: `
<p>Every beginning guitarist asks this sooner or later: <em>“If a C major triad only has 3 notes (C, E and G), why am I strumming 5 or 6 strings at once?”</em></p>
<p>Because the guitar <strong>doubles those same three notes across different octaves</strong> for a fuller sound! In an open <code>C</code> chord, the 6th string is muted (<code>×</code>) while the other five play <strong>C3, E3, G3, C4 and E4</strong> — five vibrating strings, yet still only C, E and G.</p>
<p>Also compare the pairs <code>E</code> / <code>Em</code>, <code>A</code> / <code>Am</code> and <code>D</code> / <code>Dm</code>: notice how <strong>moving a single finger back by one fret</strong> (1 semitone!) lowers the third and turns the chord from major to minor.</p>
<p class="tip">Pick an open chord below. Click <strong>Pick strings</strong> to hear string by string and see which piano key each guitar string lands on.</p>`,
      strum: '▶ Strum',
      arp: '↗ Pick strings',
      caption: 'Amber = Root (1st) · Violet = 3rd · Teal = 5th · ○ = open string · × = muted string',
      readout: '{sym} ({fullName}) — {strings} strings played, yet only 3 note classes: {notes}',
    },

    plataforma: {
      num: '05',
      title: 'Chords as the platform for melody',
      body: `
<p>Now we reach the bridge to the final block of the path (the <strong>Harmonic Field</strong>): in real songs, chords follow one another in time to form <strong>platforms</strong> on which the melody walks.</p>
<p>Even more remarkably, <strong>the exact same melody note takes on completely different emotional colors depending on the chord underneath it</strong>. Try the <em>“Same note over 4 chords”</em> mode: the melody keeps singing <strong>C</strong>, while underneath it pass <code>C</code> (where C is home base, 1st), <code>Am</code> (where C becomes the sweet minor 3rd), <code>F</code> (where C is the stable 5th) and <code>G</code> (tension pulling back home).</p>
<p>When chords born from the same scale team up like this, they form a <strong>Harmonic Field</strong> — the star of upcoming modules.</p>
<p class="tip">Listen to the full melody with chords, mute the chords to feel the difference, then switch to <strong>Same note over 4 chords</strong> to hear harmony reshape a single note.</p>`,
      play: '▶ Play progression',
      stop: '■ Stop',
      modeSong: 'Melody + Chords',
      modeSame: 'Same note over 4 chords',
      onlyChords: 'Chords only',
      caption: 'Platforms: C → Am → F → G · Floating sphere = melody note in time',
      readout: 'Chord {chord} ({notes}) supporting melody note {mel} ({role})',
      roles: {
        r1: 'chord root · resting at home',
        r3m: 'minor 3rd of Am · bittersweet color',
        r5: 'perfect 5th of F · open support',
        r4: 'suspension over G · pulls toward resolution',
        mel: 'melody note riding the platform',
      },
    },

    exercicios: {
      num: '06',
      title: 'Exercises',
      intro: 'Lock in Block 05 (Chords) before moving forward.',
      right: 'Correct!',
      wrong: 'Not quite.',
      score: 'You got {n} out of {total}.',
      retry: 'Try again',
      questions: [
        {
          q: 'What is the fundamental difference between a melody and a chord?',
          o: [
            'Melody uses white keys; chords use black keys',
            'Melody arranges notes sequentially in time; a chord stacks 3 or more notes simultaneously',
            'Chords only exist on guitar; melody only exists in singing',
            'A chord is always higher-pitched than a melody',
          ],
          a: 1,
          e: 'Melody is horizontal (one note after another); a chord is vertical (three or more notes sounding together).',
        },
        {
          q: 'Which scale degrees form a basic triad?',
          o: ['1st, 2nd and 3rd', '1st, 4th and 5th', '1st, 3rd and 5th (stacked thirds)', '1st, 5th and 8th'],
          a: 2,
          e: 'Skipping every other scale note (1st, 3rd and 5th degrees) stacks intervals of a third.',
        },
        {
          q: 'What turns a C major chord (C–E–G) into C minor (C–Eb–G)?',
          o: [
            'Raising the 5th by a half step (G → G#)',
            'Lowering the 3rd by a half step (E → Eb)',
            'Changing the root C to D',
            'Playing the chord an octave lower',
          ],
          a: 1,
          e: 'The root (C) and perfect 5th (G) stay identical; lowering the 3rd by 1 semitone switches a major 3rd to a minor 3rd.',
        },
        {
          q: 'What are the two internal intervals (1st→3rd and 3rd→5th) inside a MAJOR triad?',
          o: [
            'Major 3rd (2 tones) on the bottom + minor 3rd (1.5 tones) on top',
            'Minor 3rd (1.5 tones) on the bottom + major 3rd (2 tones) on top',
            'Two major 3rds (2t + 2t)',
            'Two adjacent semitones',
          ],
          a: 0,
          e: 'A major triad has M3 (2 tones) from root to 3rd, and m3 (1.5 tones) from 3rd to 5th, totaling a perfect 5th (3.5 tones).',
        },
        {
          q: 'Why is a power chord like C5 (only C + G) neither major nor minor?',
          o: [
            'Because it is played too fast',
            'Because it omits the 3rd, which is the note that determines major or minor quality',
            'Because it has no root note',
            'Because it uses two different fifths',
          ],
          a: 1,
          e: 'Without the 3rd (E or Eb), only the neutral frame of root + perfect 5th remains.',
        },
        {
          q: 'What does the chord symbol F#m mean?',
          o: [
            'F major with a sharp fifth',
            'F minor with every note sharpened',
            'A minor chord built on the root F sharp (F#)',
            'A single quiet F# note',
          ],
          a: 2,
          e: 'Read left to right: F# names the root note (F sharp) and lowercase m sets minor quality.',
        },
        {
          q: 'When strumming an open E major chord across all 6 guitar strings, how many distinct note classes are sounding?',
          o: ['6 distinct notes', '3 notes (E, G# and B) doubled across octaves', 'Only 1 note (E)', '5 pentatonic notes'],
          a: 1,
          e: 'The 6 strings play E2, B2, E3, G#3, B3 and E4 — all octaves of the triad E (1st), G# (3rd) and B (5th).',
        },
        {
          q: 'Why do we call chords “platforms” for melodies?',
          o: [
            'Because they stop the melody from changing rhythm',
            'Because they supply harmonic context underneath, changing how even the exact same melody note feels',
            'Because melodies can only play the chord root',
            'Because chords only sound during rests',
          ],
          a: 1,
          e: 'The very same melody note takes on new harmonic roles and emotions depending on the chord supporting it below.',
        },
      ],
    },

    footer: {
      text: 'Study path inspired by Module 3 of <em>Descomplicando a Música</em>. Original texts, 3D scenes and exercises.',
      prev: '← Module 2 — Finding your way around',
      next: 'Next: Module 4 — Building chords (coming soon)',
      home: '← Path and all modules',
    },
  },
};
