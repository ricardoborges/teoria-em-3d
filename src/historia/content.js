/**
 * Side-quest (opcional): história da música e a origem do sistema ocidental.
 * Texto original.
 */
export default {
  pt: {
    meta: { title: 'Side-quest · De Pitágoras ao piano — Teoria em 3D' },
    nav: {
      brand: 'Teoria em 3D',
      linha: 'Linha do tempo',
      pitagoras: 'Pitágoras',
      quintas: 'Quintas',
      guido: 'Dó Ré Mi',
      afinacao: 'Afinação',
      epilogo: 'Epílogo',
      exercicios: 'Desafio',
    },
    common: { play: '▶ Tocar', stop: '■ Parar', soundHint: 'Ative o som do seu dispositivo' },
    hero: {
      kicker: 'Side-quest · opcional',
      title: 'De Pitágoras <em>ao piano</em>',
      lead: 'Por que a oitava tem 12 notas? De onde vêm os nomes Dó, Ré, Mi? Esta missão extra conta como o sistema musical do Ocidente foi montado ao longo de 2.500 anos — entre números, cantos de monges e brigas sobre afinação. Não é pré-requisito para os próximos módulos, mas explica muita coisa.',
      badge: 'Leitura opcional · ~20 min',
      topics: [
        ['linha', 'Uma linha do tempo'],
        ['pitagoras', 'Pitágoras e o monocórdio'],
        ['quintas', 'A escada de quintas'],
        ['guido', 'O nascimento do Dó Ré Mi'],
        ['afinacao', 'O problema das terças'],
        ['epilogo', 'Da física ao Lá 440'],
      ],
    },
    linha: {
      num: '01',
      title: 'Uma linha do tempo',
      body: `
<p>O sistema que usamos hoje — 12 notas por oitava, nomes Dó Ré Mi, Lá afinado em 440 Hz — não caiu do céu. Ele é uma colagem de ideias de épocas e lugares diferentes, muitas vezes em conflito: de um lado, a <strong>matemática das razões simples</strong>; do outro, as <strong>necessidades práticas</strong> de quem canta e toca.</p>
<p>Essa tensão entre o número e o ouvido aparece já na Grécia antiga e atravessa toda a história. Cada marco da linha do tempo é uma tentativa de resolvê-la.</p>
<p class="tip">Clique nos marcos para ler sobre cada um, ou use as setas para caminhar pela história.</p>`,
      prev: '← Anterior',
      next: 'Próximo →',
      events: [
        ['c. 530 a.C.', 'Pitágoras', 'Razões simples — 2:1, 3:2, 4:3 — explicam as consonâncias. Nasce a afinação por quintas.'],
        ['séc. IV a.C.', 'Aristóxeno', 'Discípulo de Aristóteles, defende que o ouvido, e não só a matemática, deve julgar os intervalos.'],
        ['séc. II', 'Ptolomeu', 'Em <em>Harmônicas</em>, descreve escalas com terças 5:4, aproximando a razão e o ouvido.'],
        ['c. 500', 'Boécio', 'O tratado <em>De institutione musica</em> leva a teoria grega para a Europa medieval.'],
        ['séc. IX', 'Neumas', 'Sinais sobre o texto do canto gregoriano indicam o contorno da melodia — mas não as alturas exatas.'],
        ['c. 1025', 'Guido d’Arezzo', 'Linhas de pauta e as sílabas Ut Re Mi Fa Sol La para ensinar a cantar.'],
        ['c. 1320', 'Ars Nova', 'Philippe de Vitry e outros refinam a escrita do ritmo.'],
        ['1558', 'Zarlino', 'Defende a afinação justa e trata as terças e a tríade (como Dó–Mi–Sol) como base da harmonia.'],
        ['1584', 'Zhu Zaiyu', 'Na China, calcula o temperamento igual com precisão impressionante.'],
        ['1722', 'Bach e Rameau', '<em>O Cravo Bem Temperado</em> (vol. 1) e o <em>Tratado de Harmonia</em> de Rameau.'],
        ['1863', 'Helmholtz', 'Explica consonância e timbre pela física dos harmônicos e dos batimentos.'],
        ['1939', 'Lá = 440 Hz', 'Conferência internacional em Londres fixa a altura de referência.'],
      ],
    },
    pitagoras: {
      num: '02',
      title: 'Pitágoras e o monocórdio',
      body: `
<p>Conta a lenda que Pitágoras, passando por uma oficina de ferreiro, percebeu que alguns martelos soavam bem juntos e outros não — e que seus pesos guardavam razões simples. A história, registrada séculos depois por Nicômaco e Boécio, é fisicamente falsa (o som de um martelo não depende do peso dessa forma), mas a ideia por trás dela é verdadeira e poderosa.</p>
<p>O laboratório de verdade foi o <strong>monocórdio</strong>: uma única corda esticada sobre uma caixa, com um cavalete móvel. Dividindo a corda em proporções simples e comparando com a corda inteira, os pitagóricos descobriram que:</p>
<ul class="defs">
  <li><span class="sym">½</span><strong>Metade da corda</strong> soa a <strong>oitava</strong> (razão 2:1).</li>
  <li><span class="sym">⅔</span><strong>Dois terços</strong> soam a <strong>quinta</strong> (3:2).</li>
  <li><span class="sym">¾</span><strong>Três quartos</strong> soam a <strong>quarta</strong> (4:3).</li>
</ul>
<p>Para os pitagóricos, isso era uma revelação quase mística: a beleza do som obedecia aos números 1, 2, 3 e 4 — a <em>tetraktys</em>, cuja soma é 10, o número perfeito. Daí nasceu a ideia de uma “música das esferas”, em que os planetas girariam em proporções harmônicas — imagem que atravessou a Idade Média.</p>
<p>Hoje sabemos o porquê físico, como você viu na <a href="./modulo-1.html#harmonicos">série harmônica</a>: encurtar a corda aumenta a frequência na mesma proporção, e razões simples fazem os harmônicos das duas notas coincidirem.</p>
<p class="tip">Arraste o cavalete (ou use as razões prontas) e toque a corda inteira junto com a parte dividida. Razões simples soam “lisas”; as complicadas, ásperas.</p>`,
      together: '▶ Juntas',
      apart: '▶ Separadas',
      readout: 'Cavalete em {pos} da corda · frequência × {mult} · {interval}',
      ratios: [
        ['1/2', 'oitava'],
        ['2/3', 'quinta'],
        ['3/4', 'quarta'],
        ['4/5', 'terça maior'],
        ['8/9', 'tom'],
      ],
      irregular: 'intervalo sem razão simples',
      whole: 'corda inteira',
      part: 'parte que vibra',
      drag: 'arraste o cavalete',
    },
    quintas: {
      num: '03',
      title: 'A escada de quintas — e a coma que sobra',
      body: `
<p>Com a oitava (2:1) e a quinta (3:2) em mãos, os pitagóricos montaram uma escala inteira: sobe-se uma quinta e, se a nota passar da oitava, divide-se a frequência por 2 para trazê-la de volta. Dó → Sol → Ré → Lá → Mi → Si… Com 5 notas temos a escala <strong>pentatônica</strong>; com 7, uma escala <strong>diatônica</strong>; com 12, todas as notas da oitava.</p>
<p>Essa é a <strong>afinação pitagórica</strong>. Suas razões vão ficando grandes: o tom é 9:8, a terça maior 81:64, o semitom 256:243.</p>
<p>Só tem um problema. Doze quintas puras deveriam nos devolver ao ponto de partida, sete oitavas acima. Mas (3/2)¹² ≈ 129,75, enquanto 2⁷ = 128. Sobra um pedacinho: a <strong>coma pitagórica</strong>, cerca de 23,5¢ — quase um quarto de semitom. A espiral não fecha.</p>
<p>Esse erro minúsculo é o motor de toda a história da afinação ocidental: <strong>é impossível ter, ao mesmo tempo, todas as quintas puras e oitavas que fecham</strong>. Cada sistema que veio depois é uma maneira diferente de esconder a coma.</p>
<p class="tip">Suba quinta por quinta e veja a espiral crescer. Na 12ª, compare a nota de chegada com o Dó de partida — e ouça as duas juntas.</p>`,
      step: '+ Quinta',
      all: '▶ 12 quintas',
      reset: '↺',
      names: ['Dó', 'Sol', 'Ré', 'Lá', 'Mi', 'Si', 'Fá#', 'Dó#', 'Sol#', 'Ré#', 'Lá#', 'Mi#', 'Si#'],
      readout: 'Quinta {k}: {note} · razão {ratio} · {cents}¢',
      start: 'Ponto de partida: Dó (1/1)',
      penta: ' · 5 notas: escala pentatônica',
      dia: ' · 7 notas: uma escala diatônica',
      all12: ' · 12 notas: a oitava completa',
      commaLabel: 'coma',
      comma: '{note} ≠ Dó: sobra a coma pitagórica, {ratio} ≈ 23,46¢',
    },
    guido: {
      num: '04',
      title: 'Monges, neumas e o nascimento do Dó Ré Mi',
      body: `
<p>A teoria grega chegou à Europa medieval principalmente por <strong>Boécio</strong> (c. 480–524), cujo <em>De institutione musica</em> foi estudado nas universidades por quase mil anos. Ele dividia a música em três: a <em>mundana</em> (dos astros), a <em>humana</em> (da harmonia entre corpo e alma) e a <em>instrumental</em> — a única que de fato se ouve.</p>
<p>Enquanto isso, nos mosteiros, crescia o repertório do <strong>canto gregoriano</strong>: centenas de melodias decoradas de ouvido. Para ajudar a memória surgiram os <strong>neumas</strong>, sinais sobre o texto que indicavam se a melodia subia ou descia — mas não quanto. Aprender o repertório levava anos.</p>
<p>Por volta de 1025, o monge <strong>Guido d’Arezzo</strong> propôs duas ideias que mudaram tudo. A primeira: escrever as notas sobre <strong>linhas paralelas</strong>, avós da pauta de cinco linhas. A segunda, um truque de memória: num hino a São João, cada verso começa uma nota acima do anterior. As sílabas iniciais viraram os nomes das notas — <strong>Ut, Re, Mi, Fa, Sol, La</strong>.</p>
<p><em>Ut</em> virou <strong>Dó</strong> no século XVII, por ser mais fácil de cantar (a troca costuma ser atribuída a Giovanni Battista Doni). O <strong>Si</strong> veio depois, das iniciais de <em>Sancte Iohannes</em>, o último verso. Já nos países de língua inglesa e alemã prevaleceram as letras C D E F G A B — herança de outra tradição medieval, que nomeava as notas pelo alfabeto.</p>
<p>A música dessa época se organizava em <strong>modos</strong> — Dórico, Frígio, Lídio, Mixolídio… —, escalas com as mesmas teclas brancas, mas começando em notas diferentes. Os nomes são gregos, mas, por uma confusão histórica, não correspondem aos modos gregos originais. Você vai reencontrá-los nos próximos módulos.</p>
<p class="tip">Clique nos degraus para ouvir cada verso começar uma nota acima, ou toque a escada inteira.</p>`,
      sing: '▶ Cantar a escada',
      utdo: 'Ut → Dó',
      verses: [
        ['Ut queant laxis', 'para que possam, com vozes livres,'],
        ['resonare fibris', 'fazer ressoar'],
        ['Mira gestorum', 'as maravilhas de teus feitos'],
        ['famuli tuorum', 'os teus servos,'],
        ['Solve polluti', 'limpa dos lábios'],
        ['labii reatum', 'manchados a culpa,'],
        ['Sancte Iohannes', 'ó São João.'],
      ],
      siNote: '(o Si foi acrescentado séculos depois)',
    },
    afinacao: {
      num: '05',
      title: 'O problema das terças',
      body: `
<p>Na Idade Média, as consonâncias oficiais eram a oitava, a quinta e a quarta — justamente as que a afinação pitagórica deixa puras. Mas a partir do século XV a música passou a usar cada vez mais <strong>terças</strong>, e a terça pitagórica (81:64, 408¢) é bem mais larga que a terça pura da série harmônica (5:4, 386¢). Os acordes soavam ásperos, cheios de batimentos.</p>
<ul class="defs">
  <li><span class="sym">1</span><strong>Afinação justa</strong> — defendida por Gioseffo Zarlino (1558): terças e quintas puras, tiradas direto da série harmônica. Perfeita no tom de Dó… e péssima em tons distantes, onde alguns intervalos saem muito errados.</li>
  <li><span class="sym">2</span><strong>Mesotônico</strong> — popular nos séculos XVI e XVII: estreita um pouco cada quinta para que as terças maiores fiquem puras. Ótimo nos tons próximos, mas sobra uma quinta horrível, a <strong>quinta do lobo</strong> — ela “uiva”.</li>
  <li><span class="sym">3</span><strong>Bem temperados</strong> — no fim do século XVII, afinadores como Andreas Werckmeister espalharam a coma de forma desigual: todos os tons ficavam tocáveis, cada um com sua cor. Bach celebrou essa liberdade em <em>O Cravo Bem Temperado</em> (1722 e 1742), com prelúdios e fugas nos 24 tons maiores e menores.</li>
  <li><span class="sym">4</span><strong>Temperamento igual</strong> — 12 semitons idênticos (razão ¹²√2). Calculado com precisão por Zhu Zaiyu na China (1584) e por Simon Stevin na Europa (c. 1605), só virou padrão no século XIX, com o piano. Nenhum intervalo além da oitava é puro, mas todos os tons soam igualmente bem — e dá para modular para qualquer lugar.</li>
</ul>
<p>O temperamento igual é um <strong>acordo</strong>: troca pureza por liberdade. As quintas ficam só 2¢ estreitas (quase imperceptível); as terças, 14¢ largas (perceptível, mas nos acostumamos). Cantores, cordas e sopros ainda ajustam a afinação em tempo real, puxando as terças para o puro.</p>
<p class="tip">Escolha um sistema e toque os acordes. Os traços cinzas no círculo marcam o temperamento igual. Compare Dó maior com Mi maior — e ouça a quinta do lobo.</p>`,
      systems: { pyth: 'Pitagórica', just: 'Justa', mean: 'Mesotônica', equal: 'Igual' },
      chords: { cmaj: 'Dó maior', emaj: 'Mi maior', wolf: 'Quinta Sol#–Mib' },
      magnify: 'Ampliar diferenças ×4',
      third: 'terça',
      fifth: 'quinta',
      pure: 'da pura',
      wolfLabel: 'quinta do lobo',
    },
    epilogo: {
      num: '06',
      title: 'Epílogo: da física ao Lá 440',
      body: `
<p>No século XIX, o físico <strong>Hermann von Helmholtz</strong> (<em>Sobre as sensações do som</em>, 1863) explicou o que Pitágoras intuíra: a consonância tem a ver com harmônicos que coincidem, e a dissonância, com <strong>batimentos</strong> — a aspereza de frequências quase iguais. Era a física da <a href="./modulo-1.html#harmonicos">série harmônica</a> encontrando a estética.</p>
<p>Faltava combinar a altura de referência. Durante séculos, o Lá variou de cidade para cidade e de instrumento para instrumento — de cerca de 400 Hz a mais de 460 Hz. Em <strong>1939</strong>, uma conferência internacional em Londres fixou o <strong>Lá = 440 Hz</strong>, depois confirmado como norma ISO. É o número que o seu afinador usa.</p>
<p>Então, quando você toca uma escala no piano, está usando razões descobertas na Grécia, nomes inventados por um monge italiano, letras de uma tradição medieval, um temperamento calculado na China e na Europa e uma referência combinada em Londres. Nada mal para doze teclas.</p>`,
    },
    exercicios: {
      num: '07',
      title: 'Desafio da side-quest',
      intro: 'Seis perguntas para fechar a missão.',
      score: 'Acertos: {n} de {total}',
      retry: 'Refazer',
      right: 'Certo!',
      wrong: 'Não exatamente.',
      questions: [
        { q: 'No monocórdio, que fração da corda soa uma quinta acima da corda inteira?', o: ['1/2', '2/3', '3/4', '4/5'], a: 1, e: 'Dois terços do comprimento vibram com 3/2 da frequência: a quinta.' },
        { q: 'O que é a coma pitagórica?', o: ['A diferença entre 12 quintas puras e 7 oitavas', 'Um tipo de neuma', 'A terça pura 5:4', 'O intervalo entre Mi e Fá'], a: 0, e: '(3/2)¹² ultrapassa 2⁷ por cerca de 23,5¢ — a espiral de quintas não fecha.' },
        { q: 'De onde vêm os nomes Ut, Re, Mi, Fa, Sol, La?', o: ['De um tratado de Boécio', 'Das sílabas iniciais dos versos de um hino', 'Dos nomes dos planetas', 'De Pitágoras'], a: 1, e: 'Guido d’Arezzo usou o hino <em>Ut queant laxis</em>, em que cada verso começa uma nota acima.' },
        { q: 'Por que a terça da afinação pitagórica soa áspera?', o: ['Porque é 81:64, mais larga que a terça pura 5:4', 'Porque é estreita demais', 'Porque não existe na série harmônica', 'Porque usa bemóis'], a: 0, e: '81:64 ≈ 408¢, contra 386¢ da terça pura: 22¢ de diferença geram batimentos.' },
        { q: 'Qual a grande vantagem do temperamento igual?', o: ['Todos os intervalos ficam puros', 'Todos os tons soam igualmente bem, e dá para modular livremente', 'Elimina a oitava', 'Usa apenas quintas puras'], a: 1, e: 'Ele espalha a coma igualmente: nada é puro (exceto a oitava), mas nada é ruim.' },
        { q: 'Quando o Lá 440 Hz foi adotado como referência internacional?', o: ['Na Grécia antiga', 'Com Guido d’Arezzo', 'Em 1939', 'Com Bach, em 1722'], a: 2, e: 'Na conferência de Londres de 1939, depois confirmado como norma ISO.' },
      ],
    },
    footer: {
      text: 'Side-quest opcional do curso Teoria em 3D. Textos e cenas originais; datas aproximadas seguem a historiografia usual.',
      back: '← Voltar ao Módulo 1',
      home: 'Todos os módulos',
    },
  },

  en: {
    meta: { title: 'Side quest · From Pythagoras to the piano — Theory in 3D' },
    nav: {
      brand: 'Theory in 3D',
      linha: 'Timeline',
      pitagoras: 'Pythagoras',
      quintas: 'Fifths',
      guido: 'Do Re Mi',
      afinacao: 'Tuning',
      epilogo: 'Epilogue',
      exercicios: 'Challenge',
    },
    common: { play: '▶ Play', stop: '■ Stop', soundHint: 'Turn your sound on' },
    hero: {
      kicker: 'Side quest · optional',
      title: 'From Pythagoras <em>to the piano</em>',
      lead: 'Why does the octave have 12 notes? Where do the names Do, Re, Mi come from? This bonus quest tells how the Western musical system was assembled over 2,500 years — between numbers, monks’ chants and arguments about tuning. It isn’t required for the next modules, but it explains a lot.',
      badge: 'Optional reading · ~20 min',
      topics: [
        ['linha', 'A timeline'],
        ['pitagoras', 'Pythagoras and the monochord'],
        ['quintas', 'The ladder of fifths'],
        ['guido', 'The birth of Do Re Mi'],
        ['afinacao', 'The trouble with thirds'],
        ['epilogo', 'From physics to A 440'],
      ],
    },
    linha: {
      num: '01',
      title: 'A timeline',
      body: `
<p>The system we use today — 12 notes per octave, the names C D E (or Do Re Mi), A tuned to 440 Hz — didn’t fall from the sky. It’s a collage of ideas from different times and places, often in conflict: on one side, the <strong>mathematics of simple ratios</strong>; on the other, the <strong>practical needs</strong> of people who sing and play.</p>
<p>This tension between number and ear shows up already in ancient Greece and runs through the whole story. Each milestone on the timeline is an attempt to resolve it.</p>
<p class="tip">Click the milestones to read about each one, or use the arrows to walk through history.</p>`,
      prev: '← Previous',
      next: 'Next →',
      events: [
        ['c. 530 BC', 'Pythagoras', 'Simple ratios — 2:1, 3:2, 4:3 — explain consonance. Tuning by fifths is born.'],
        ['4th c. BC', 'Aristoxenus', 'A student of Aristotle, he argues that the ear, not just mathematics, should judge intervals.'],
        ['2nd c. AD', 'Ptolemy', 'In <em>Harmonics</em> he describes scales with 5:4 thirds, bringing reason and ear closer.'],
        ['c. 500', 'Boethius', 'His treatise <em>De institutione musica</em> carries Greek theory into medieval Europe.'],
        ['9th c.', 'Neumes', 'Signs above the text of Gregorian chant show the melody’s contour — but not exact pitches.'],
        ['c. 1025', 'Guido of Arezzo', 'Staff lines and the syllables Ut Re Mi Fa Sol La to teach singing.'],
        ['c. 1320', 'Ars Nova', 'Philippe de Vitry and others refine how rhythm is written.'],
        ['1558', 'Zarlino', 'Champions just intonation and treats thirds and the triad (like C–E–G) as the basis of harmony.'],
        ['1584', 'Zhu Zaiyu', 'In China, he computes equal temperament with remarkable precision.'],
        ['1722', 'Bach & Rameau', '<em>The Well-Tempered Clavier</em> (book 1) and Rameau’s <em>Treatise on Harmony</em>.'],
        ['1863', 'Helmholtz', 'Explains consonance and timbre through the physics of harmonics and beats.'],
        ['1939', 'A = 440 Hz', 'An international conference in London fixes the reference pitch.'],
      ],
    },
    pitagoras: {
      num: '02',
      title: 'Pythagoras and the monochord',
      body: `
<p>Legend has it that Pythagoras, walking past a blacksmith’s shop, noticed that some hammers sounded good together and others didn’t — and that their weights kept simple ratios. The story, written down centuries later by Nicomachus and Boethius, is physically false (a hammer’s pitch doesn’t depend on its weight that way), but the idea behind it is true and powerful.</p>
<p>The real laboratory was the <strong>monochord</strong>: a single string stretched over a box, with a movable bridge. By dividing the string in simple proportions and comparing it with the whole string, the Pythagoreans found that:</p>
<ul class="defs">
  <li><span class="sym">½</span><strong>Half the string</strong> sounds the <strong>octave</strong> (ratio 2:1).</li>
  <li><span class="sym">⅔</span><strong>Two thirds</strong> sound the <strong>fifth</strong> (3:2).</li>
  <li><span class="sym">¾</span><strong>Three quarters</strong> sound the <strong>fourth</strong> (4:3).</li>
</ul>
<p>For the Pythagoreans this was an almost mystical revelation: the beauty of sound obeyed the numbers 1, 2, 3 and 4 — the <em>tetractys</em>, which add up to 10, the perfect number. From it came the idea of a “music of the spheres”, with planets turning in harmonic proportions — an image that lasted through the Middle Ages.</p>
<p>Today we know the physical reason, as you saw in the <a href="./modulo-1.html#harmonicos">harmonic series</a>: shortening the string raises the frequency by the same proportion, and simple ratios make the harmonics of the two notes line up.</p>
<p class="tip">Drag the bridge (or use the preset ratios) and play the whole string together with the divided part. Simple ratios sound “smooth”; complicated ones, rough.</p>`,
      together: '▶ Together',
      apart: '▶ One after the other',
      readout: 'Bridge at {pos} of the string · frequency × {mult} · {interval}',
      ratios: [
        ['1/2', 'octave'],
        ['2/3', 'fifth'],
        ['3/4', 'fourth'],
        ['4/5', 'major third'],
        ['8/9', 'whole tone'],
      ],
      irregular: 'no simple ratio',
      whole: 'whole string',
      part: 'vibrating part',
      drag: 'drag the bridge',
    },
    quintas: {
      num: '03',
      title: 'The ladder of fifths — and the comma left over',
      body: `
<p>With the octave (2:1) and the fifth (3:2) in hand, the Pythagoreans built a whole scale: go up a fifth and, if the note passes the octave, halve its frequency to bring it back. C → G → D → A → E → B… With 5 notes you get the <strong>pentatonic</strong> scale; with 7, a <strong>diatonic</strong> scale; with 12, every note in the octave.</p>
<p>This is <strong>Pythagorean tuning</strong>. Its ratios grow large: the whole tone is 9:8, the major third 81:64, the semitone 256:243.</p>
<p>There’s just one problem. Twelve pure fifths should bring us back to the start, seven octaves up. But (3/2)¹² ≈ 129.75, while 2⁷ = 128. A sliver is left over: the <strong>Pythagorean comma</strong>, about 23.5¢ — almost a quarter of a semitone. The spiral doesn’t close.</p>
<p>That tiny error drives the entire history of Western tuning: <strong>you can’t have all fifths pure and octaves that close at the same time</strong>. Every later system is a different way of hiding the comma.</p>
<p class="tip">Climb fifth by fifth and watch the spiral grow. At the 12th, compare the arrival note with the starting C — and hear them together.</p>`,
      step: '+ Fifth',
      all: '▶ 12 fifths',
      reset: '↺',
      names: ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#', 'G#', 'D#', 'A#', 'E#', 'B#'],
      readout: 'Fifth {k}: {note} · ratio {ratio} · {cents}¢',
      start: 'Starting point: C (1/1)',
      penta: ' · 5 notes: pentatonic scale',
      dia: ' · 7 notes: a diatonic scale',
      all12: ' · 12 notes: the full octave',
      commaLabel: 'comma',
      comma: '{note} ≠ C: the Pythagorean comma is left over, {ratio} ≈ 23.46¢',
    },
    guido: {
      num: '04',
      title: 'Monks, neumes and the birth of Do Re Mi',
      body: `
<p>Greek theory reached medieval Europe mainly through <strong>Boethius</strong> (c. 480–524), whose <em>De institutione musica</em> was studied in universities for almost a thousand years. He split music into three: <em>mundana</em> (of the heavens), <em>humana</em> (the harmony of body and soul) and <em>instrumentalis</em> — the only kind you actually hear.</p>
<p>Meanwhile, in the monasteries, the repertoire of <strong>Gregorian chant</strong> grew: hundreds of melodies memorized by ear. To help memory, <strong>neumes</strong> appeared — signs above the text showing whether the melody went up or down, but not by how much. Learning the repertoire took years.</p>
<p>Around 1025 the monk <strong>Guido of Arezzo</strong> proposed two ideas that changed everything. First: write notes on <strong>parallel lines</strong>, the grandparents of the five-line staff. Second, a memory trick: in a hymn to Saint John, each line starts one note higher than the one before. The opening syllables became the names of the notes — <strong>Ut, Re, Mi, Fa, Sol, La</strong>.</p>
<p><em>Ut</em> became <strong>Do</strong> in the 17th century, being easier to sing (the change is usually credited to Giovanni Battista Doni). <strong>Si</strong> (later <em>Ti</em> in English) came afterwards, from the initials of <em>Sancte Iohannes</em>, the last line. In English- and German-speaking countries the letters C D E F G A B prevailed instead — the heritage of another medieval tradition that named notes by the alphabet. Romance languages like Portuguese, Spanish, French and Italian still call the notes Do Re Mi.</p>
<p>Music of that era was organized in <strong>modes</strong> — Dorian, Phrygian, Lydian, Mixolydian… — scales on the same white keys but starting on different notes. The names are Greek but, through a historical mix-up, don’t match the original Greek modes. You’ll meet them again in later modules.</p>
<p class="tip">Click the steps to hear each line start one note higher, or play the whole staircase.</p>`,
      sing: '▶ Sing the staircase',
      utdo: 'Ut → Do',
      verses: [
        ['Ut queant laxis', 'so that with free voices'],
        ['resonare fibris', 'may resound'],
        ['Mira gestorum', 'the wonders of your deeds'],
        ['famuli tuorum', 'your servants,'],
        ['Solve polluti', 'wash from stained'],
        ['labii reatum', 'lips the guilt,'],
        ['Sancte Iohannes', 'O Saint John.'],
      ],
      siNote: '(Si was added centuries later)',
    },
    afinacao: {
      num: '05',
      title: 'The trouble with thirds',
      body: `
<p>In the Middle Ages the official consonances were the octave, fifth and fourth — exactly the ones Pythagorean tuning keeps pure. But from the 15th century on, music used more and more <strong>thirds</strong>, and the Pythagorean third (81:64, 408¢) is much wider than the pure third of the harmonic series (5:4, 386¢). Chords sounded rough, full of beats.</p>
<ul class="defs">
  <li><span class="sym">1</span><strong>Just intonation</strong> — championed by Gioseffo Zarlino (1558): pure thirds and fifths straight from the harmonic series. Perfect in C… and awful in distant keys, where some intervals come out badly wrong.</li>
  <li><span class="sym">2</span><strong>Meantone</strong> — popular in the 16th and 17th centuries: narrows each fifth slightly so the major thirds come out pure. Great in nearby keys, but one horrible fifth is left over: the <strong>wolf fifth</strong> — it “howls”.</li>
  <li><span class="sym">3</span><strong>Well temperaments</strong> — in the late 17th century tuners like Andreas Werckmeister spread the comma unevenly: every key became playable, each with its own color. Bach celebrated this freedom in <em>The Well-Tempered Clavier</em> (1722 and 1742), with preludes and fugues in all 24 major and minor keys.</li>
  <li><span class="sym">4</span><strong>Equal temperament</strong> — 12 identical semitones (ratio ¹²√2). Computed precisely by Zhu Zaiyu in China (1584) and Simon Stevin in Europe (c. 1605), it only became standard in the 19th century, with the piano. No interval except the octave is pure, but every key sounds equally good — and you can modulate anywhere.</li>
</ul>
<p>Equal temperament is a <strong>compromise</strong>: it trades purity for freedom. Fifths are only 2¢ narrow (barely noticeable); thirds are 14¢ wide (noticeable, but we got used to it). Singers, strings and winds still adjust their tuning in real time, pulling thirds toward pure.</p>
<p class="tip">Pick a system and play the chords. The grey ticks on the circle mark equal temperament. Compare C major with E major — and hear the wolf fifth.</p>`,
      systems: { pyth: 'Pythagorean', just: 'Just', mean: 'Meantone', equal: 'Equal' },
      chords: { cmaj: 'C major', emaj: 'E major', wolf: 'Fifth G#–Eb' },
      magnify: 'Magnify differences ×4',
      third: 'third',
      fifth: 'fifth',
      pure: 'from pure',
      wolfLabel: 'wolf fifth',
    },
    epilogo: {
      num: '06',
      title: 'Epilogue: from physics to A 440',
      body: `
<p>In the 19th century the physicist <strong>Hermann von Helmholtz</strong> (<em>On the Sensations of Tone</em>, 1863) explained what Pythagoras had sensed: consonance has to do with harmonics that line up, and dissonance with <strong>beats</strong> — the roughness of nearly equal frequencies. The physics of the <a href="./modulo-1.html#harmonicos">harmonic series</a> had met aesthetics.</p>
<p>What remained was agreeing on a reference pitch. For centuries A varied from city to city and instrument to instrument — from about 400 Hz to over 460 Hz. In <strong>1939</strong> an international conference in London fixed <strong>A = 440 Hz</strong>, later confirmed as an ISO standard. It’s the number your tuner uses.</p>
<p>So when you play a scale on the piano, you’re using ratios discovered in Greece, names invented by an Italian monk, letters from a medieval tradition, a temperament computed in China and Europe, and a reference agreed in London. Not bad for twelve keys.</p>`,
    },
    exercicios: {
      num: '07',
      title: 'Side quest challenge',
      intro: 'Six questions to wrap up the quest.',
      score: 'Score: {n} of {total}',
      retry: 'Try again',
      right: 'Correct!',
      wrong: 'Not quite.',
      questions: [
        { q: 'On the monochord, what fraction of the string sounds a fifth above the whole string?', o: ['1/2', '2/3', '3/4', '4/5'], a: 1, e: 'Two thirds of the length vibrate at 3/2 the frequency: the fifth.' },
        { q: 'What is the Pythagorean comma?', o: ['The gap between 12 pure fifths and 7 octaves', 'A kind of neume', 'The pure 5:4 third', 'The interval between E and F'], a: 0, e: '(3/2)¹² overshoots 2⁷ by about 23.5¢ — the spiral of fifths doesn’t close.' },
        { q: 'Where do the names Ut, Re, Mi, Fa, Sol, La come from?', o: ['A treatise by Boethius', 'The opening syllables of the lines of a hymn', 'The names of the planets', 'Pythagoras'], a: 1, e: 'Guido of Arezzo used the hymn <em>Ut queant laxis</em>, where each line starts one note higher.' },
        { q: 'Why does the Pythagorean major third sound rough?', o: ['Because it is 81:64, wider than the pure 5:4 third', 'Because it is too narrow', 'Because it isn’t in the harmonic series', 'Because it uses flats'], a: 0, e: '81:64 ≈ 408¢ versus 386¢ for the pure third: a 22¢ gap produces beats.' },
        { q: 'What is the big advantage of equal temperament?', o: ['Every interval is pure', 'Every key sounds equally good, so you can modulate freely', 'It removes the octave', 'It uses only pure fifths'], a: 1, e: 'It spreads the comma evenly: nothing is pure (except the octave), but nothing is bad.' },
        { q: 'When was A = 440 Hz adopted as the international reference?', o: ['In ancient Greece', 'With Guido of Arezzo', 'In 1939', 'With Bach, in 1722'], a: 2, e: 'At the 1939 London conference, later confirmed as an ISO standard.' },
      ],
    },
    footer: {
      text: 'Optional side quest of the Theory in 3D course. Original texts and scenes; approximate dates follow standard historiography.',
      back: '← Back to Module 1',
      home: 'All modules',
    },
  },
};
