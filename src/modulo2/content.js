/**
 * Módulo 2 — Aprendendo a se localizar.
 * Texto autoral; os tópicos seguem o roteiro do Módulo 2 da apostila
 * "Descomplicando a Música".
 */
export default {
  pt: {
    meta: { title: 'Módulo 2 · Aprendendo a se localizar — Teoria em 3D' },
    nav: {
      brand: 'Teoria em 3D',
      conceitos: 'Conceitos',
      escalas: 'Escalas',
      desenhos: 'Desenhos',
      graus: 'Graus',
      qualidades: 'Intervalos',
      oitavas: 'Oitavas',
      exercicios: 'Exercícios',
    },
    common: { play: '▶ Tocar', stop: '■ Parar', soundHint: 'Ative o som do seu dispositivo' },
    hero: {
      kicker: 'Módulo 2',
      title: 'Aprendendo a <em>se localizar</em>',
      lead: 'No Módulo 1 você conheceu o Som e as 12 Notas. Agora usamos os Intervalos para filtrar essas notas em Escalas — o mapa que prepara o terreno para montar Acordes a seguir.',
      trail: {
        summary: 'Usando o bloco 03 para construir o 04 (Escalas)',
        steps: {
          som: { status: 'done', href: './modulo-1.html#fisica', tag: '✓' },
          nota: { status: 'done', href: './modulo-1.html#notas', tag: '✓' },
          intervalo: { status: 'active', href: '#qualidades', tag: 'aqui' },
          escala: { status: 'active', href: '#escalas', tag: 'aqui' },
          acorde: { status: 'upcoming', href: './modulo-3.html' },
          campo: { status: 'upcoming' },
        },
      },
      topics: [
        ['conceitos', 'Intervalo, enarmonia, altura e intensidade'],
        ['escalas', 'O que são escalas'],
        ['desenhos', 'Desenhos da escala no instrumento'],
        ['graus', 'O que são graus'],
        ['qualidades', 'Justa, maior, menor, aumentada, diminuta'],
        ['oitavas', 'O que são oitavas'],
      ],
    },

    conceitos: {
      num: '01',
      title: 'Quatro palavras para começar',
      body: `
<p>Antes de montar o mapa, vale acertar o vocabulário. Quatro termos aparecem o tempo todo daqui em diante.</p>
<p><strong>Intervalo</strong> é a distância entre duas notas. Você já sabe medi-la em tons e semitons; neste módulo os intervalos vão ganhar nomes, como “terça menor” ou “quinta justa”.</p>
<p><strong>Enarmonia</strong> é quando um mesmo som tem dois nomes. Dó# e Réb são a mesma tecla do piano, a mesma casa do violão. Ouça:</p>
<div class="enh-row">
  <button data-enh="61">Dó# = Réb</button>
  <button data-enh="63">Ré# = Mib</button>
  <button data-enh="66">Fá# = Solb</button>
  <button data-enh="68">Sol# = Láb</button>
  <button data-enh="70">Lá# = Sib</button>
</div>
<p>Qual nome usar depende do contexto, e logo você vai ver a regra que decide isso nas escalas.</p>
<p><strong>Altura</strong> é o que faz um som ser grave ou agudo. Ela depende da <strong>frequência</strong>: quanto mais vibrações por segundo, mais agudo.</p>
<p><strong>Intensidade</strong> é o que faz um som ser fraco ou forte: o volume. Ela depende da <strong>amplitude</strong> da onda, ou seja, de quanto o ar é empurrado, e não de quantas vezes.</p>
<p>No dia a dia a gente diz “aumenta o som que está baixo”, mas, em música, “alto” e “baixo” falam de altura, não de volume. Girar o botão de volume não deixa uma nota mais aguda nem mais grave.</p>
<p class="tip">Arraste a bolinha pelo painel. Na vertical muda a <strong>altura</strong> (a nota); na horizontal, só a <strong>intensidade</strong>. Repare na onda lá em cima: a altura aperta ou estica os ciclos, o volume só aumenta o tamanho deles.</p>`,
      onlyvol: '↔ Só intensidade',
      onlypitch: '↕ Só altura',
      caption: 'Vertical = altura (frequência) · horizontal = intensidade (amplitude)',
      pv: {
        high: 'agudo ↑',
        low: 'grave ↓',
        soft: '← fraco',
        loud: 'forte →',
        axisPitch: 'altura',
        axisVol: 'intensidade (volume)',
        lowWord: 'grave',
        midWord: 'médio',
        highWord: 'agudo',
        softWord: 'fraco',
        midVol: 'médio',
        loudWord: 'forte',
        readout: 'Altura: {note} · {hz} Hz ({alt}) · Intensidade: {vol}% ({volw})',
        waveLbl: 'onda: {hz} ciclos por segundo',
        hint: 'Arraste a bolinha: para cima e para baixo muda a nota; para os lados, só o volume.',
      },
    },

    escalas: {
      num: '02',
      title: 'O que são escalas?',
      body: `
<p>Uma <strong>escala</strong> é uma sequência ordenada de notas que segue um padrão fixo de distâncias e recomeça a cada oitava. Toque as teclas brancas de Dó até o próximo Dó e você terá tocado a escala mais famosa de todas: <strong>Dó maior</strong>.</p>
<p>O segredo não está nas notas, mas nos <strong>passos</strong> entre elas. Na escala maior, o padrão é:</p>
<p class="pattern"><b>T</b> <b>T</b> <i>S</i> <b>T</b> <b>T</b> <b>T</b> <i>S</i></p>
<p>(T = tom, S = semitom). Como o padrão é o que importa, dá para começar em qualquer nota. Saindo de Sol: Sol, Lá, Si, Dó, Ré, Mi, <strong>Fá#</strong>, Sol. O Fá precisou subir para manter o padrão.</p>
<p>A escala <strong>menor natural</strong> usa outro padrão:</p>
<p class="pattern"><b>T</b> <i>S</i> <b>T</b> <b>T</b> <i>S</i> <b>T</b> <b>T</b></p>
<p>Comparando as duas a partir da mesma tônica, a diferença aparece em três lugares: na menor, o <strong>3º, o 6º e o 7º graus</strong> ficam um semitom mais baixos. É isso que dá à escala menor seu ar mais escuro.</p>
<p><strong>A regra dos nomes:</strong> numa escala, cada letra aparece uma vez. Dó menor se escreve Dó, Ré, <strong>Mib</strong>, Fá, Sol, <strong>Láb</strong>, <strong>Sib</strong>, e não Dó, Ré, Ré#, Fá, Sol, Sol#, Lá#. O som é idêntico (enarmonia!), mas a primeira forma deixa claro que há um Mi, um Lá e um Si na escala, cada um com sua alteração.</p>
<p>As escalas maior e menor naturais também são chamadas de <strong>diatônicas</strong>. Quando alguém diz que uma nota é “diatônica”, quer dizer que ela pertence à escala do tom em que se está tocando.</p>
<p class="tip">Escolha a tônica e o tipo de escala. Cada bloco fica em cima da sua tecla, e a altura do bloco mostra quantos semitons ele está acima da tônica. Ligue <strong>Comparar</strong> para ver onde os graus 3, 6 e 7 ficariam na outra escala.</p>`,
      modeMajor: 'Maior',
      modeMinor: 'Menor',
      compare: 'Comparar maior × menor',
      play: '▶ Tocar escala',
      T: 'T',
      S: 'S',
      major: 'maior',
      minor: 'menor',
      readout: '{name}: {notes} · {seq}',
      compareNote: ' · Em lilás: onde ficam os graus 3, 6 e 7 na outra escala.',
      caption: 'Altura do bloco = semitons acima da tônica · T = tom · S = semitom',
    },

    desenhos: {
      num: '03',
      title: 'Desenhos da escala no instrumento',
      body: `
<p>Cada instrumento “desenha” as escalas de um jeito.</p>
<p>No <strong>violão e na guitarra</strong>, as cordas são afinadas sempre com as mesmas distâncias entre si e cada casa vale um semitom. Por isso um padrão de dedos, o <strong>desenho</strong> (ou <em>shape</em>), serve para qualquer tônica: basta deslizá-lo pelo braço. Aprendeu o desenho de Sol maior na casa 3? Leve-o para a casa 5 e ele vira Lá maior.</p>
<p>A mesma escala ainda pode ser tocada com vários desenhos diferentes em regiões do braço. Aqui mostramos um dos mais usados, com a tônica na 6ª corda, ocupando uma “caixa” de cinco casas.</p>
<p>No <strong>piano</strong> não existe esse atalho: o teclado mistura teclas brancas e pretas de forma irregular, então cada escala tem um formato próprio. Dó maior usa só teclas brancas; Ré maior já precisa de duas pretas (Fá# e Dó#); Réb maior usa cinco. Em compensação, o teclado mostra as notas em fila, o que deixa a teoria bem visível. Pianistas costumam estudar um <strong>dedilhado</strong> (a ordem dos dedos) para cada escala, para tocá-las com fluidez.</p>
<p class="tip">Troque a tônica e observe: no braço, os pontos <strong>deslizam juntos</strong>, sem mudar de forma. No piano, o padrão de teclas muda a cada vez. Com os rótulos em <strong>Graus</strong>, o desenho mostra exatamente os mesmos números em qualquer tom.</p>`,
      show: 'Rótulos:',
      labelsDeg: 'Graus',
      labelsNote: 'Notas',
      play: '▶ Tocar',
      readout: 'Violão: o mesmo desenho, agora com a tônica ({name}) na casa {fret} da 6ª corda. Piano: {n} tecla(s) preta(s) ({list}).',
      caption: 'Caixa dourada = desenho de cinco casas · âmbar = tônica',
    },

    graus: {
      num: '04',
      title: 'O que são graus?',
      body: `
<p>Numere as notas de uma escala maior a partir da tônica: em Ré maior, Ré é o <strong>1º grau</strong>, Mi é o 2º, Fá# o 3º, Sol o 4º, Lá o 5º, Si o 6º e Dó# o 7º.</p>
<p>Parece só uma contagem, mas é uma ferramenta poderosa. O grau descreve a <strong>função</strong> da nota em relação à tônica, e não o nome dela. “Toque o 5º grau” funciona em qualquer tom: em Dó é Sol, em Ré é Lá, em Mi é Si. É assim que músicos conversam sobre harmonia sem depender de um tom específico, e é a base dos campos harmônicos que virão mais adiante.</p>
<p><strong>Depois do 7º, os nomes se repetem.</strong> O 8º grau é a própria tônica, uma oitava acima (daí o nome “oitava”). O 9º é o 2º uma oitava acima, o 11º é o 4º e o 13º é o 6º. Por que contar até 13 se as notas se repetem? Para dizer em <strong>qual região</strong> a nota deve soar. Em cifras de acordes, “9”, “11” e “13” indicam notas colocadas acima da oitava, e o som do acorde muda com isso. Na notação americana às vezes aparece “2” no lugar de “9”.</p>
<p class="tip">A hélice dá <strong>uma volta por oitava</strong>, com sete graus em cada volta. Por isso o 8 fica bem em cima do 1, o 9 em cima do 2, e assim por diante. Clique num grau para ouvi-lo junto da tônica e ligue o destaque do 9, 11 e 13.</p>`,
      climb: '▶ Subir a escada',
      compoundLbl: 'Destacar 9, 11 e 13',
      hint: 'Clique num grau para ouvi-lo depois da tônica. A hélice dá uma volta a cada oitava.',
      rootReadout: '{root} maior: {list}',
      one: '1º grau: a própria tônica ({root}).',
      eight: '8º grau: {root} de novo, uma oitava acima. Daí o nome “oitava”.',
      fifteen: '15º grau: {root} duas oitavas acima.',
      simple: '{d}º grau de {root} maior: {note}.',
      compound: '{d}º grau de {root} maior: {note}, o mesmo que o {s}º grau, só que uma oitava acima.',
      compoundOn: 'Em coral: 9 = 2, 11 = 4, 13 = 6. Mesmas notas, uma oitava acima.',
      caption: 'Uma volta = uma oitava · ciano = 1ª oitava · âmbar = 2ª oitava',
    },

    qualidades: {
      num: '05',
      title: 'Justa, maior, menor, aumentada e diminuta',
      body: `
<p>Os graus da seção anterior partiam da escala maior. Mas e se a nota não estiver nela? A terça de Dó pode ser Mi (escala maior) ou Mib (escala menor). Só o número não basta; cada intervalo precisa também de uma <strong>qualidade</strong>.</p>
<ul class="q-legend">
  <li style="--q: var(--teal)"><b>Justa</b> uníssono, 4ª, 5ª e 8ª. São as razões mais simples da série harmônica (1:1, 4:3, 3:2, 2:1) e, por isso, não têm versão “maior” nem “menor”.</li>
  <li style="--q: var(--amber)"><b>Maior</b> 2ª, 3ª, 6ª e 7ª na versão “grande”, as mesmas da escala maior.</li>
  <li style="--q: var(--violet)"><b>Menor</b> as mesmas 2ª, 3ª, 6ª e 7ª, um semitom mais curtas.</li>
  <li style="--q: var(--coral)"><b>Aumentada / diminuta</b> um semitom além da justa (ou da maior), ou um semitom aquém da justa (ou da menor).</li>
</ul>
<p>Com isso, qualquer uma das 12 notas tem nome em relação à tônica. Alguns exemplos a partir de Dó: <strong>3ª menor</strong> = Mib, <strong>6ª maior</strong> = Lá, <strong>7ª menor</strong> = Sib, <strong>5ª aumentada</strong> = Sol#.</p>
<p>Repare na posição de baixo da roda: 6 semitons (3 tons) acima de Dó. Ela pode ser uma <strong>4ª aumentada</strong> (Fá#) ou uma <strong>5ª diminuta</strong> (Solb). É o mesmo som com dois nomes, a enarmonia de novo, e esse intervalo tem até apelido: <strong>trítono</strong>, porque mede três tons.</p>
<p>O número do intervalo sempre conta <strong>letras</strong>: de Dó a Fá# são quatro letras (Dó-Ré-Mi-Fá), então é uma quarta; de Dó a Solb são cinco, então é uma quinta.</p>
<p>Cuidado com uma confusão comum: aqui “maior”, “menor”, “aumentada” e “diminuta” falam de <strong>intervalos entre duas notas</strong>. Os acordes também usam essas palavras, mas com outro sentido, que veremos nos próximos módulos.</p>
<p class="tip">Escolha a tônica e clique em qualquer intervalo da roda: você ouve as duas notas separadas e depois juntas. Use os filtros para ver cada família.</p>`,
      f: { all: 'Todas', J: 'Justas', M: 'Maiores', m: 'Menores', Ad: 'Aum. / dim.' },
      filters: {
        all: 'Todas as qualidades. Clique num intervalo para ouvi-lo.',
        J: 'Justas: 4ª, 5ª e 8ª (e o uníssono). As consonâncias mais puras da série harmônica.',
        M: 'Maiores: 2ª, 3ª, 6ª e 7ª, como aparecem na escala maior.',
        m: 'Menores: um semitom abaixo das maiores.',
        Ad: 'Aumentada: um semitom além. Diminuta: um semitom aquém. Aqui, os dois nomes do trítono e a 5ª aumentada.',
      },
      rootLbl: 'tônica',
      hint: 'Clique num intervalo: você ouve a tônica, a outra nota e as duas juntas.',
      pick: '{name} de {root}: {note} · {dist}',
      twoNames: '{a} ({na}) ou {b} ({nb}) de {root}: o mesmo som, dois nomes · {dist}',
      caption: 'Ciano = justa · âmbar = maior · lilás = menor · coral = aumentada / diminuta · número = semitons',
    },

    oitavas: {
      num: '06',
      title: 'O que são oitavas?',
      body: `
<p>Suba pelas teclas brancas a partir de um Dó: Dó, Ré, Mi, Fá, Sol, Lá, Si… e chega outro Dó. É a mesma nota, só que mais aguda. A distância entre os dois é uma <strong>oitava</strong>, e o nome vem daí: o Dó de cima é o 8º grau.</p>
<p>Na física, subir uma oitava é <strong>dobrar a frequência</strong>. Lá = 440 Hz; o Lá de cima, 880 Hz; o de baixo, 220 Hz. Essa razão 2:1 é tão simples que o ouvido percebe as duas notas como “a mesma”, como você viu na série harmônica.</p>
<p>Em semitons, uma oitava tem <strong>12</strong>, ou seja, <strong>6 tons</strong>. Funciona a partir de qualquer nota: de Ré a Ré, de Fá# a Fá#.</p>
<p>Para dizer de qual oitava se está falando, usa-se um número junto do nome: <strong>Dó4</strong> é o Dó central do piano, <strong>Lá4</strong> é o Lá de 440 Hz, Lá3 fica uma oitava abaixo. Um piano tem 88 teclas, pouco mais de <strong>7 oitavas</strong>, do Lá0 ao Dó8.</p>
<p class="tip">Escolha uma nota: todas as suas versões acendem no teclado, ligadas por arcos de “×2”. Use as setas para subir e descer oitavas, ou toque todas de uma vez, do grave ao agudo.</p>`,
      down: '▼ Oitava abaixo',
      up: '▲ Oitava acima',
      all: '▶ Todas as oitavas',
      arcCur: '×2 · 12 semitons = 6 tons',
      hint: 'Escolha uma nota: todas as suas oitavas acendem no piano de 88 teclas.',
      readout: '{a} = {fa} Hz → uma oitava acima, {b} = {fb} Hz (o dobro). Essa nota aparece {n} vezes no piano.',
      readoutTop: '{a} = {fa} Hz, a versão mais aguda dessa nota no piano. Ela aparece {n} vezes.',
      caption: 'Piano de 88 teclas · cada arco = uma oitava = frequência × 2',
    },

    exercicios: {
      num: '07',
      title: 'Exercícios',
      intro: 'Teste o seu mapa. Use as cenas acima para conferir.',
      right: 'Isso!',
      wrong: 'Ainda não.',
      score: 'Você acertou {n} de {total}.',
      retry: 'Tentar de novo',
      questions: [
        {
          q: 'Dó# e Réb são:',
          o: ['Notas a um semitom de distância', 'Enarmônicas: o mesmo som com dois nomes', 'A mesma nota em oitavas diferentes', 'Uma terça menor'],
          a: 1,
          e: 'Dois nomes para a mesma tecla: isso é enarmonia.',
        },
        {
          q: 'Você gira o botão de volume para a direita. O que muda no som?',
          o: ['A altura: fica mais agudo', 'A frequência', 'A intensidade', 'O timbre'],
          a: 2,
          e: 'Volume é intensidade (amplitude). A altura, que depende da frequência, continua a mesma.',
        },
        {
          q: 'Qual padrão de passos forma a escala maior?',
          o: ['T T S T T T S', 'T S T T S T T', 'T T T S T T S', 'S T T T S T T'],
          a: 0,
          e: 'Tom, tom, semitom, tom, tom, tom, semitom. O segundo padrão é o da menor natural.',
        },
        {
          q: 'Quais alterações aparecem na escala de Ré maior?',
          o: ['Nenhuma', 'Sib e Mib', 'Fá# e Dó#', 'Fá#, Dó# e Sol#'],
          a: 2,
          e: 'Ré, Mi, Fá#, Sol, Lá, Si, Dó#, Ré.',
        },
        {
          q: 'Em relação à maior, quais graus ficam um semitom abaixo na escala menor natural?',
          o: ['2º, 4º e 5º', '3º, 6º e 7º', 'Só o 3º', '3º e 5º'],
          a: 1,
          e: 'Ligue “Comparar maior × menor” na cena das escalas para ver os três blocos mudando.',
        },
        {
          q: 'No violão, a escala de Sol maior começa na casa 3 da 6ª corda. Com o mesmo desenho, onde começa Lá maior?',
          o: ['Casa 4', 'Casa 5', 'Casa 7', 'É preciso outro desenho'],
          a: 1,
          e: 'De Sol a Lá é um tom, ou seja, duas casas: o desenho inteiro desliza da casa 3 para a 5.',
        },
        {
          q: 'Qual é o 5º grau da escala de Fá maior?',
          o: ['Si', 'Sib', 'Dó', 'Ré'],
          a: 2,
          e: 'Fá (1), Sol (2), Lá (3), Sib (4), Dó (5).',
        },
        {
          q: 'O 11º grau corresponde a qual grau, uma oitava acima?',
          o: ['3º', '4º', '5º', '6º'],
          a: 1,
          e: 'Subtraia 7: 11 − 7 = 4.',
        },
        {
          q: 'Qual é a terça menor de Ré?',
          o: ['Fá#', 'Mi', 'Fá', 'Mib'],
          a: 2,
          e: 'Terça = três letras (Ré-Mi-Fá). Fá# daria a terça maior; Fá, um semitom abaixo, é a menor.',
        },
        {
          q: 'A quinta diminuta de Dó se escreve:',
          o: ['Fá#', 'Solb', 'Sol', 'Sol#'],
          a: 1,
          e: 'Quinta = cinco letras (Dó…Sol), então o nome usa Sol: Solb. Fá# soa igual, mas é a quarta aumentada.',
        },
        {
          q: 'Quantos tons cabem numa oitava?',
          o: ['5', '6', '7', '12'],
          a: 1,
          e: '12 semitons = 6 tons.',
        },
        {
          q: 'Se Lá4 vibra a 440 Hz, qual é a frequência de Lá3?',
          o: ['110 Hz', '220 Hz', '430 Hz', '880 Hz'],
          a: 1,
          e: 'Uma oitava abaixo é a metade da frequência.',
        },
      ],
    },

    footer: {
      text: 'Roteiro de estudo baseado nos tópicos do Módulo 2 da apostila <em>Descomplicando a Música</em>. Textos, cenas e exercícios desta página são originais.',
      prev: '← Módulo 1 — Definições básicas',
      next: 'Próximo: Módulo 3 — Iniciando no mundo dos acordes →',
      home: '← Todos os módulos',
    },
  },

  en: {
    meta: { title: 'Module 2 · Finding your way around — Theory in 3D' },
    nav: {
      brand: 'Theory in 3D',
      conceitos: 'Basics',
      escalas: 'Scales',
      desenhos: 'Shapes',
      graus: 'Degrees',
      qualidades: 'Intervals',
      oitavas: 'Octaves',
      exercicios: 'Exercises',
    },
    common: { play: '▶ Play', stop: '■ Stop', soundHint: 'Turn your sound on' },
    hero: {
      kicker: 'Module 2',
      title: 'Finding <em>your way around</em>',
      lead: 'In Module 1 you met Sound and the 12 Notes. Now we use Intervals to filter those notes into Scales — the map that sets the stage for stacking Chords next.',
      trail: {
        summary: 'Using block 03 to build block 04 (Scales)',
        steps: {
          som: { status: 'done', href: './modulo-1.html#fisica', tag: '✓' },
          nota: { status: 'done', href: './modulo-1.html#notas', tag: '✓' },
          intervalo: { status: 'active', href: '#qualidades', tag: 'here' },
          escala: { status: 'active', href: '#escalas', tag: 'here' },
          acorde: { status: 'upcoming', href: './modulo-3.html' },
          campo: { status: 'upcoming' },
        },
      },
      topics: [
        ['conceitos', 'Interval, enharmonics, pitch and loudness'],
        ['escalas', 'What scales are'],
        ['desenhos', 'Scale shapes on the instrument'],
        ['graus', 'What scale degrees are'],
        ['qualidades', 'Perfect, major, minor, augmented, diminished'],
        ['oitavas', 'What octaves are'],
      ],
    },

    conceitos: {
      num: '01',
      title: 'Four words to start with',
      body: `
<p>Before drawing the map, let’s get the vocabulary right. These four terms show up all the time from here on.</p>
<p>An <strong>interval</strong> is the distance between two notes. You already know how to measure it in whole and half steps; in this module intervals get names, like “minor third” or “perfect fifth”.</p>
<p><strong>Enharmonic</strong> notes are one sound with two names. C# and Db are the same piano key, the same guitar fret. Listen:</p>
<div class="enh-row">
  <button data-enh="61">C# = Db</button>
  <button data-enh="63">D# = Eb</button>
  <button data-enh="66">F# = Gb</button>
  <button data-enh="68">G# = Ab</button>
  <button data-enh="70">A# = Bb</button>
</div>
<p>Which name to use depends on context, and you’ll soon see the rule that decides it in scales.</p>
<p><strong>Pitch</strong> is what makes a sound low or high. It depends on <strong>frequency</strong>: the more vibrations per second, the higher the pitch.</p>
<p><strong>Loudness</strong> (intensity) is what makes a sound soft or loud: the volume. It depends on the wave’s <strong>amplitude</strong>, how hard the air is pushed, not how often.</p>
<p>In everyday speech we say “turn it up”, but pitch and volume are independent. Turning the volume knob doesn’t make a note any higher or lower.</p>
<p class="tip">Drag the ball around the panel. Up and down changes the <strong>pitch</strong> (the note); left and right changes only the <strong>loudness</strong>. Watch the wave at the top: pitch squeezes or stretches the cycles, volume only makes them taller.</p>`,
      onlyvol: '↔ Loudness only',
      onlypitch: '↕ Pitch only',
      caption: 'Vertical = pitch (frequency) · horizontal = loudness (amplitude)',
      pv: {
        high: 'high ↑',
        low: 'low ↓',
        soft: '← soft',
        loud: 'loud →',
        axisPitch: 'pitch',
        axisVol: 'loudness (volume)',
        lowWord: 'low',
        midWord: 'middle',
        highWord: 'high',
        softWord: 'soft',
        midVol: 'medium',
        loudWord: 'loud',
        readout: 'Pitch: {note} · {hz} Hz ({alt}) · Loudness: {vol}% ({volw})',
        waveLbl: 'wave: {hz} cycles per second',
        hint: 'Drag the ball: up and down changes the note; sideways changes only the volume.',
      },
    },

    escalas: {
      num: '02',
      title: 'What are scales?',
      body: `
<p>A <strong>scale</strong> is an ordered sequence of notes that follows a fixed pattern of distances and starts over every octave. Play the white keys from C up to the next C and you’ve played the most famous scale of all: <strong>C major</strong>.</p>
<p>The secret isn’t in the notes but in the <strong>steps</strong> between them. In the major scale the pattern is:</p>
<p class="pattern"><b>W</b> <b>W</b> <i>H</i> <b>W</b> <b>W</b> <b>W</b> <i>H</i></p>
<p>(W = whole step, H = half step). Since the pattern is what matters, you can start on any note. Starting on G: G, A, B, C, D, E, <strong>F#</strong>, G. The F had to go up to keep the pattern.</p>
<p>The <strong>natural minor</strong> scale uses another pattern:</p>
<p class="pattern"><b>W</b> <i>H</i> <b>W</b> <b>W</b> <i>H</i> <b>W</b> <b>W</b></p>
<p>Comparing both from the same tonic, the difference shows up in three places: in minor, the <strong>3rd, 6th and 7th degrees</strong> are a half step lower. That’s what gives the minor scale its darker color.</p>
<p><strong>The naming rule:</strong> in a scale, each letter appears once. C minor is written C, D, <strong>Eb</strong>, F, G, <strong>Ab</strong>, <strong>Bb</strong>, not C, D, D#, F, G, G#, A#. The sound is identical (enharmonics!), but the first spelling makes it clear there is one E, one A and one B in the scale, each with its accidental.</p>
<p>The natural major and minor scales are also called <strong>diatonic</strong> scales. When someone says a note is “diatonic”, they mean it belongs to the scale of the key being played.</p>
<p class="tip">Pick a tonic and a scale type. Each block sits on its own key, and the block’s height shows how many half steps it is above the tonic. Turn on <strong>Compare</strong> to see where degrees 3, 6 and 7 would be in the other scale.</p>`,
      modeMajor: 'Major',
      modeMinor: 'Minor',
      compare: 'Compare major × minor',
      play: '▶ Play scale',
      T: 'W',
      S: 'H',
      major: 'major',
      minor: 'minor',
      readout: '{name}: {notes} · {seq}',
      compareNote: ' · In lilac: where degrees 3, 6 and 7 sit in the other scale.',
      caption: 'Block height = half steps above the tonic · W = whole step · H = half step',
    },

    desenhos: {
      num: '03',
      title: 'Scale shapes on the instrument',
      body: `
<p>Each instrument “draws” scales in its own way.</p>
<p>On <strong>guitar</strong>, the strings are always tuned with the same distances between them and each fret is one half step. So one finger pattern, the <strong>shape</strong>, works for any tonic: just slide it along the neck. Learned G major at the 3rd fret? Move it to the 5th and it becomes A major.</p>
<p>The same scale can also be played with several different shapes in different regions of the neck. Here we show one of the most common, with the tonic on the 6th string, inside a five-fret “box”.</p>
<p>The <strong>piano</strong> has no such shortcut: the keyboard mixes white and black keys irregularly, so each scale has its own layout. C major uses only white keys; D major already needs two black ones (F# and C#); Db major uses five. On the other hand, the keyboard lays the notes out in a row, which makes theory very visible. Pianists usually learn a <strong>fingering</strong> (the order of fingers) for each scale so they can play it smoothly.</p>
<p class="tip">Change the tonic and watch: on the neck, the dots <strong>slide together</strong> without changing shape. On the piano, the key pattern changes every time. With labels set to <strong>Degrees</strong>, the shape shows exactly the same numbers in every key.</p>`,
      show: 'Labels:',
      labelsDeg: 'Degrees',
      labelsNote: 'Notes',
      play: '▶ Play',
      readout: 'Guitar: the same shape, now with the tonic ({name}) at fret {fret} of the 6th string. Piano: {n} black key(s) ({list}).',
      caption: 'Golden box = five-fret shape · amber = tonic',
    },

    graus: {
      num: '04',
      title: 'What are scale degrees?',
      body: `
<p>Number the notes of a major scale from the tonic: in D major, D is <strong>degree 1</strong>, E is 2, F# is 3, G is 4, A is 5, B is 6 and C# is 7.</p>
<p>It looks like mere counting, but it’s a powerful tool. A degree describes the note’s <strong>role</strong> relative to the tonic, not its name. “Play degree 5” works in any key: in C it’s G, in D it’s A, in E it’s B. That’s how musicians talk about harmony without being tied to one key, and it’s the basis of diatonic harmony, coming later.</p>
<p><strong>After 7, the names repeat.</strong> Degree 8 is the tonic itself, an octave up (hence “octave”). Degree 9 is degree 2 an octave up, 11 is 4 and 13 is 6. Why count to 13 if the notes repeat? To say <strong>which register</strong> the note should sound in. In chord symbols, “9”, “11” and “13” mean notes placed above the octave, and that changes the chord’s sound. You’ll sometimes see “2” used instead of “9”.</p>
<p class="tip">The helix makes <strong>one turn per octave</strong>, with seven degrees in each turn. That’s why 8 sits right above 1, 9 above 2, and so on. Click a degree to hear it with the tonic, and turn on the 9, 11, 13 highlight.</p>`,
      climb: '▶ Climb the stairs',
      compoundLbl: 'Highlight 9, 11 and 13',
      hint: 'Click a degree to hear it after the tonic. The helix makes one turn per octave.',
      rootReadout: '{root} major: {list}',
      one: 'Degree 1: the tonic itself ({root}).',
      eight: 'Degree 8: {root} again, one octave up. Hence the name “octave”.',
      fifteen: 'Degree 15: {root} two octaves up.',
      simple: 'Degree {d} of {root} major: {note}.',
      compound: 'Degree {d} of {root} major: {note}, the same as degree {s}, just one octave up.',
      compoundOn: 'In coral: 9 = 2, 11 = 4, 13 = 6. Same notes, one octave up.',
      caption: 'One turn = one octave · cyan = 1st octave · amber = 2nd octave',
    },

    qualidades: {
      num: '05',
      title: 'Perfect, major, minor, augmented and diminished',
      body: `
<p>The degrees in the previous section came from the major scale. But what if a note isn’t in it? The third above C can be E (major scale) or Eb (minor scale). The number alone isn’t enough; each interval also needs a <strong>quality</strong>.</p>
<ul class="q-legend">
  <li style="--q: var(--teal)"><b>Perfect</b> unison, 4th, 5th and octave. They are the simplest ratios of the harmonic series (1:1, 4:3, 3:2, 2:1) and so have no “major” or “minor” version.</li>
  <li style="--q: var(--amber)"><b>Major</b> 2nd, 3rd, 6th and 7th in their “large” version, the ones in the major scale.</li>
  <li style="--q: var(--violet)"><b>Minor</b> the same 2nd, 3rd, 6th and 7th, one half step smaller.</li>
  <li style="--q: var(--coral)"><b>Augmented / diminished</b> one half step beyond perfect (or major), or one half step short of perfect (or minor).</li>
</ul>
<p>With this, any of the 12 notes has a name relative to the tonic. Some examples from C: <strong>minor 3rd</strong> = Eb, <strong>major 6th</strong> = A, <strong>minor 7th</strong> = Bb, <strong>augmented 5th</strong> = G#.</p>
<p>Look at the bottom of the wheel: 6 half steps (3 whole steps) above C. It can be an <strong>augmented 4th</strong> (F#) or a <strong>diminished 5th</strong> (Gb). Same sound, two names, enharmonics again, and this interval even has a nickname: the <strong>tritone</strong>, because it spans three whole tones.</p>
<p>The interval number always counts <strong>letters</strong>: from C to F# is four letters (C-D-E-F), so it’s a fourth; from C to Gb is five, so it’s a fifth.</p>
<p>Watch out for a common mix-up: here “major”, “minor”, “augmented” and “diminished” describe <strong>intervals between two notes</strong>. Chords use the same words with a different meaning, as we’ll see in later modules.</p>
<p class="tip">Pick a tonic and click any interval on the wheel: you hear the two notes one after the other, then together. Use the filters to see each family.</p>`,
      f: { all: 'All', J: 'Perfect', M: 'Major', m: 'Minor', Ad: 'Aug. / dim.' },
      filters: {
        all: 'All qualities. Click an interval to hear it.',
        J: 'Perfect: 4th, 5th and octave (and unison). The purest consonances of the harmonic series.',
        M: 'Major: 2nd, 3rd, 6th and 7th as they appear in the major scale.',
        m: 'Minor: one half step below the major ones.',
        Ad: 'Augmented: one half step beyond. Diminished: one half step short. Here, the tritone’s two names and the augmented 5th.',
      },
      rootLbl: 'tonic',
      hint: 'Click an interval: you hear the tonic, the other note, and both together.',
      pick: '{name} above {root}: {note} · {dist}',
      twoNames: '{a} ({na}) or {b} ({nb}) above {root}: the same sound, two names · {dist}',
      caption: 'Cyan = perfect · amber = major · lilac = minor · coral = augmented / diminished · number = half steps',
    },

    oitavas: {
      num: '06',
      title: 'What are octaves?',
      body: `
<p>Walk up the white keys from a C: C, D, E, F, G, A, B… and you reach another C. It’s the same note, only higher. The distance between them is an <strong>octave</strong>, and that’s where the name comes from: the upper C is degree 8.</p>
<p>In physics, going up an octave means <strong>doubling the frequency</strong>. A = 440 Hz; the A above, 880 Hz; the one below, 220 Hz. That 2:1 ratio is so simple that the ear hears both notes as “the same”, as you saw in the harmonic series.</p>
<p>In half steps, an octave has <strong>12</strong>, that is, <strong>6 whole steps</strong>. It works from any note: D to D, F# to F#.</p>
<p>To say which octave you mean, add a number to the name: <strong>C4</strong> is middle C on the piano, <strong>A4</strong> is the 440 Hz A, A3 is an octave below. A piano has 88 keys, just over <strong>7 octaves</strong>, from A0 to C8.</p>
<p class="tip">Pick a note: all its versions light up on the keyboard, linked by “×2” arcs. Use the arrows to move up and down by octaves, or play them all, from low to high.</p>`,
      down: '▼ Octave down',
      up: '▲ Octave up',
      all: '▶ All octaves',
      arcCur: '×2 · 12 half steps = 6 whole steps',
      hint: 'Pick a note: all its octaves light up on the 88-key piano.',
      readout: '{a} = {fa} Hz → one octave up, {b} = {fb} Hz (double). This note appears {n} times on the piano.',
      readoutTop: '{a} = {fa} Hz, the highest version of this note on the piano. It appears {n} times.',
      caption: '88-key piano · each arc = one octave = frequency × 2',
    },

    exercicios: {
      num: '07',
      title: 'Exercises',
      intro: 'Test your map. Use the scenes above to check.',
      right: 'Yes!',
      wrong: 'Not yet.',
      score: 'You got {n} out of {total}.',
      retry: 'Try again',
      questions: [
        {
          q: 'C# and Db are:',
          o: ['Notes a half step apart', 'Enharmonic: the same sound with two names', 'The same note in different octaves', 'A minor third'],
          a: 1,
          e: 'Two names for the same key: that’s enharmonics.',
        },
        {
          q: 'You turn the volume knob up. What changes in the sound?',
          o: ['The pitch: it gets higher', 'The frequency', 'The loudness', 'The timbre'],
          a: 2,
          e: 'Volume is loudness (amplitude). Pitch, which depends on frequency, stays the same.',
        },
        {
          q: 'Which step pattern makes a major scale?',
          o: ['W W H W W W H', 'W H W W H W W', 'W W W H W W H', 'H W W W H W W'],
          a: 0,
          e: 'Whole, whole, half, whole, whole, whole, half. The second pattern is natural minor.',
        },
        {
          q: 'Which accidentals appear in the D major scale?',
          o: ['None', 'Bb and Eb', 'F# and C#', 'F#, C# and G#'],
          a: 2,
          e: 'D, E, F#, G, A, B, C#, D.',
        },
        {
          q: 'Compared with major, which degrees are a half step lower in natural minor?',
          o: ['2nd, 4th and 5th', '3rd, 6th and 7th', 'Only the 3rd', '3rd and 5th'],
          a: 1,
          e: 'Turn on “Compare major × minor” in the scales scene to see the three blocks move.',
        },
        {
          q: 'On guitar, G major starts at the 3rd fret of the 6th string. Using the same shape, where does A major start?',
          o: ['4th fret', '5th fret', '7th fret', 'You need a different shape'],
          a: 1,
          e: 'G to A is a whole step, two frets: the whole shape slides from fret 3 to fret 5.',
        },
        {
          q: 'What is degree 5 of the F major scale?',
          o: ['B', 'Bb', 'C', 'D'],
          a: 2,
          e: 'F (1), G (2), A (3), Bb (4), C (5).',
        },
        {
          q: 'Degree 11 is which degree, an octave up?',
          o: ['3', '4', '5', '6'],
          a: 1,
          e: 'Subtract 7: 11 − 7 = 4.',
        },
        {
          q: 'What is the minor third above D?',
          o: ['F#', 'E', 'F', 'Eb'],
          a: 2,
          e: 'A third spans three letters (D-E-F). F# would be the major third; F, a half step lower, is the minor third.',
        },
        {
          q: 'The diminished fifth above C is spelled:',
          o: ['F#', 'Gb', 'G', 'G#'],
          a: 1,
          e: 'A fifth spans five letters (C…G), so the name uses G: Gb. F# sounds the same, but it’s the augmented fourth.',
        },
        {
          q: 'How many whole steps fit in an octave?',
          o: ['5', '6', '7', '12'],
          a: 1,
          e: '12 half steps = 6 whole steps.',
        },
        {
          q: 'If A4 vibrates at 440 Hz, what is the frequency of A3?',
          o: ['110 Hz', '220 Hz', '430 Hz', '880 Hz'],
          a: 1,
          e: 'One octave down is half the frequency.',
        },
      ],
    },

    footer: {
      text: 'Study path based on the topics of Module 2 of the Brazilian course book <em>Descomplicando a Música</em>. Texts, scenes and exercises on this page are original.',
      prev: '← Module 1 — The basics',
      next: 'Next: Module 3 — Into the world of chords →',
      home: '← All modules',
    },
  },
};
