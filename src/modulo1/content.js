/**
 * Conteúdo do Módulo 1 — Definições básicas.
 * Texto autoral, baseado nos tópicos do Módulo 1 da apostila
 * "Descomplicando a Música" (usada como roteiro de estudo).
 */
export default {
  pt: {
    meta: { title: 'Módulo 1 · Definições básicas — Teoria Musical em 3D' },
    nav: {
      brand: 'Teoria em 3D',
      module: 'Módulo 1',
      musica: 'Música',
      notas: 'Notas',
      fisica: 'Física',
      harmonicos: 'Harmônicos',
      timbre: 'Timbre',
      alteracoes: '# e b',
      tons: 'Tons',
      instrumentos: 'Instrumentos',
      exercicios: 'Exercícios',
    },
    common: {
      play: '▶ Tocar',
      stop: '■ Parar',
      listen: '▶ Ouvir',
      dragHint: 'Arraste para girar a cena',
      soundHint: 'Ative o som do seu dispositivo',
    },
    hero: {
      kicker: 'Módulo 1',
      title: 'Definições <em>básicas</em>',
      lead: 'Antes de acordes, escalas e improviso, vale entender do que a música é feita. Neste módulo você constrói os três primeiros blocos da trilha (Som → Nota → base dos Intervalos) com cenas 3D interativas.',
      trail: {
        summary: 'Construindo os blocos 01, 02 e a régua do 03',
        steps: {
          som: { status: 'active', href: '#fisica', tag: 'aqui' },
          nota: { status: 'active', href: '#notas', tag: 'aqui' },
          intervalo: { status: 'active', href: '#tons', tag: 'base' },
          escala: { status: 'upcoming', href: './modulo-2.html' },
          acorde: { status: 'upcoming', href: './modulo-3.html' },
          campo: { status: 'upcoming' },
        },
      },
      topics: [
        ['musica', 'O que é música'],
        ['notas', 'O que são notas musicais'],
        ['fisica', 'A física do som'],
        ['harmonicos', 'A série harmônica'],
        ['timbre', 'O que é timbre'],
        ['alteracoes', 'Sustenido e bemol'],
        ['tons', 'Tons e semitons'],
        ['instrumentos', 'As notas nos instrumentos'],
      ],
    },
    musica: {
      num: '01',
      title: 'O que é música?',
      body: `
<p>Uma definição clássica diz que música é <strong>som e silêncio organizados no tempo</strong>. O chiado de um rádio fora de estação é som — mas som sem organização, e por isso ninguém o chama de música.</p>
<p>A definição não é perfeita: um alarme de carro também alterna som e silêncio com regularidade, e dificilmente alguém o colocaria numa playlist. Ainda assim, ela aponta para o essencial: <strong>escolhas</strong>. Que sons, em que ordem e quando ficar em silêncio.</p>
<p class="tip">Na grade ao lado, cada coluna é um instante de tempo e cada linha é uma nota. Compare o <em>ruído</em> com a <em>música</em> — depois clique nas células para compor a sua.</p>`,
      seq: {
        music: '▶ Música',
        noise: '📻 Ruído',
        clear: 'Limpar',
        reset: 'Melodia original',
        statusIdle: 'Escolha: ruído ou música?',
        statusMusic: 'Sons e silêncios em ordem: isto é música.',
        statusNoise: 'Sons aleatórios, sem organização: isto é ruído.',
        caption: 'Linhas = notas (grave → agudo) · Colunas = tempo',
      },
      layersTitle: 'Melodia, harmonia e ritmo',
      layersBody: `
<p>Para estudar música, costumamos separá-la em três camadas:</p>
<ul class="defs">
  <li><span class="dot dot-melody"></span><strong>Melodia</strong> — a linha principal, aquilo que dá para cantarolar.</li>
  <li><span class="dot dot-harmony"></span><strong>Harmonia</strong> — notas soando juntas que sustentam a melodia. Quem canta acompanhado ao violão faz melodia com a voz e harmonia com os acordes (cada acorde é um bloco de notas simultâneas).</li>
  <li><span class="dot dot-rhythm"></span><strong>Ritmo</strong> — a organização do tempo. Como um relógio marca as horas, o ritmo marca quando cada coisa acontece.</li>
</ul>
<p>Uma imagem ajuda: a <strong>harmonia é o navio</strong> e a <strong>melodia são os passageiros</strong>. Eles andam livres pelo convés, mas sempre dentro do navio — quem pula para fora cai no mar. A melodia também passeia livre, apoiada na harmonia. E o farol pisca no pulso: é o ritmo.</p>
<p class="tip">Ligue e desligue cada camada e repare no que falta. A melodia nem sempre é uma voz só (às vezes duas caminham juntas), mas a lógica é a mesma.</p>`,
      ship: {
        melody: 'Melodia',
        harmony: 'Harmonia',
        rhythm: 'Ritmo',
        caption: 'Passageiros = melodia · Navio = harmonia · Farol = ritmo',
      },
      math: {
        title: 'Analogia matemática',
        body: `
<p>Se você gosta de matemática, dá para escrever a mesma ideia como funções do <strong>tempo</strong>:</p>
<div class="math-box">
  <p><span class="dot dot-rhythm"></span><code>t₁, t₂, t₃, …</code> <strong>Ritmo</strong>: os instantes em que algo acontece. É o domínio — o eixo do tempo.</p>
  <p><span class="dot dot-harmony"></span><code>H(t) = {Dó, Mi, Sol}</code> <strong>Harmonia</strong>: para cada instante, um <em>conjunto</em> de notas — o acorde que está soando.</p>
  <p><span class="dot dot-melody"></span><code>m(t) = Mi</code> <strong>Melodia</strong>: para cada instante, <em>uma</em> nota. A sequência m(t₁), m(t₂), … é a linha que você canta.</p>
</div>
<p>A relação entre elas é quase uma regra de pertinência: <strong>nos tempos fortes, m(t) ∈ H(t)</strong> — a nota da melodia costuma pertencer ao acorde. Nos tempos fracos, a melodia pode sair do conjunto (são as <strong>notas de passagem</strong>), desde que volte logo. É o passageiro que se debruça na amurada, mas não pula.</p>
<p>Repare que harmonia e melodia <em>não</em> são função uma da outra: as duas são funções do tempo. A mesma melodia pode ganhar outros acordes (isso se chama <em>rearmonização</em>), e um mesmo acorde aceita infinitas melodias.</p>
<p class="tip">No gráfico, o eixo horizontal é t e o vertical é a altura. As faixas coloridas são H(t); os pontos são m(t). <span class="legend-in">●</span> dentro do acorde · <span class="legend-out">●</span> nota de passagem. Toque e acompanhe.</p>`,
        axisT: 'tempo t',
        axisP: 'altura',
        readIn: 't{n}: m(t) = {note} ∈ H(t) = {{set}}',
        readOut: 't{n}: m(t) = {note} ∉ H(t) = {{set}} → nota de passagem',
        caption: 'Faixas = H(t), o acorde · Pontos = m(t), a melodia · Grade = ritmo',
      },
    },
    notas: {
      num: '02',
      title: 'O que são notas musicais?',
      body: `
<p>Quando uma corda vibra, ela empurra e puxa as moléculas de ar ao redor. Essas regiões de ar comprimido e rarefeito viajam como uma onda até o seu ouvido, sempre no mesmo ritmo da corda. Esse ritmo é a <strong>frequência</strong>, medida em hertz (Hz, vibrações por segundo).</p>
<p>O cérebro interpreta cada frequência como uma <strong>altura</strong> diferente: vibrações rápidas soam agudas; lentas, graves. Uma <strong>nota musical</strong> é isso — um som de frequência definida, o menor tijolo com que construímos música.</p>
<p>Para escrever notas depressa, usamos sete letras, numa notação compreendida no mundo todo:</p>`,
      after: `
<p>Existe também a <strong>partitura</strong>, que registra altura e ritmo com muito mais detalhe. Ela terá um capítulo próprio — por enquanto, memorize as letras.</p>
<p class="tip">Escolha uma nota: a corda vibra, o ar se agita e o som chega ao ouvido. A animação está bem mais lenta que a realidade — um Lá vibra 440 vezes por segundo!</p>`,
      octave: { low: 'Grave', mid: 'Médio', high: 'Agudo' },
      caption: 'Corda → ar comprimido e rarefeito → ouvido',
      readout: '{name} · {freq} Hz',
      ear: 'ouvido',
    },
    fisica: {
      num: '03',
      title: 'A física do som',
      body: `
<p>Som é uma <strong>onda mecânica</strong>: uma perturbação que viaja empurrando as moléculas de um meio — ar, água, madeira, metal. Sem meio não há som: no vácuo do espaço, uma explosão seria silenciosa.</p>
<p>As moléculas de ar não viajam junto com o som. Cada uma apenas vai e volta em torno da sua posição, passando o empurrão adiante. Por isso a onda sonora é <strong>longitudinal</strong>: o vaivém acontece na mesma direção em que ela avança. A “ondinha” que costumamos desenhar é só um <strong>gráfico</strong> da pressão do ar ao longo do caminho — na cena você vê os dois juntos.</p>
<ul class="defs">
  <li><span class="sym">f</span><strong>Frequência</strong> — quantas vezes por segundo o ar vai e volta, em hertz (Hz). Define a <strong>altura</strong>: grave ou agudo. O ouvido humano capta de ~20 Hz a ~20.000 Hz.</li>
  <li><span class="sym">A</span><strong>Amplitude</strong> — o tamanho do vaivém (a variação de pressão). Define a <strong>intensidade</strong>: forte ou fraco, medida em decibéis (dB). Atenção: em música, <em>alto</em> quer dizer <em>agudo</em>, não “com volume forte”.</li>
  <li><span class="sym">T</span><strong>Período</strong> — a duração de um ciclo: T = 1/f. Um Lá de 440 Hz completa um ciclo a cada 2,27 milissegundos.</li>
  <li><span class="sym">λ</span><strong>Comprimento de onda</strong> — a distância entre duas cristas: λ = v / f. No ar, o som viaja a cerca de 343 m/s; na água, a ~1.480 m/s.</li>
</ul>
<p>Faça a conta com o Lá 440: λ = 343 ÷ 440 ≈ 0,78 m. Uma nota grave de 55 Hz tem mais de 6 metros de onda; um apito de 4.000 Hz, menos de 9 centímetros.</p>
<p>E um fato que sustenta toda a teoria musical: <strong>dobrar a frequência soa como “a mesma nota”, só que mais aguda</strong>. Essa distância é a <strong>oitava</strong>: Lá 110, Lá 220, Lá 440, Lá 880 Hz.</p>
<p class="tip">Mexa na frequência e na amplitude e compare: uma muda a altura, a outra só o volume. Use ×2 e ÷2 para pular oitavas. A régua está em escala real (metros).</p>`,
      freq: 'Frequência',
      amp: 'Amplitude',
      octDown: '÷2 oitava abaixo',
      octUp: '×2 oitava acima',
      readout: '{f} Hz · {note} · T = {T} ms · λ = {lambda} m',
      graph: 'gráfico da pressão',
      air: 'o ar de verdade',
      caption: 'Alto-falante → ar (partículas) · gráfico de pressão (fita) · régua em metros',
    },
    harmonicos: {
      num: '04',
      title: 'A série harmônica',
      body: `
<p>Uma corda presa nas duas pontas não vibra de um jeito só. Ela pode vibrar inteira, em duas metades, em três terços, em quatro quartos… Em cada um desses <strong>modos de vibração</strong> cabe um número inteiro de “barrigas”, e os pontos que ficam parados são os <strong>nós</strong>.</p>
<p>Metade do comprimento vibra com o dobro da frequência; um terço, com o triplo. Se a corda inteira dá 65 Hz, os modos dão 131, 196, 262, 327 Hz… sempre <strong>múltiplos inteiros</strong> da fundamental: f, 2f, 3f, 4f… Essa sequência é a <strong>série harmônica</strong>.</p>
<p>O mais surpreendente: quando você toca a corda, <strong>todos esses modos acontecem ao mesmo tempo</strong>. Percebemos uma nota só — a fundamental — mas ela vem acompanhada dos harmônicos, mais fracos. A corda dourada, no topo, mostra a soma: é o movimento real da corda.</p>
<p>Convertendo as frequências em notas (a partir de Dó), a série revela um acorde escondido dentro de cada som:</p>
<div class="series-row"><span class="fam-root"><b>1</b>Dó</span><span class="fam-root"><b>2</b>Dó</span><span class="fam-fifth"><b>3</b>Sol</span><span class="fam-root"><b>4</b>Dó</span><span class="fam-third"><b>5</b>Mi</span><span class="fam-fifth"><b>6</b>Sol</span><span class="fam-other"><b>7</b>Sib*</span><span class="fam-root"><b>8</b>Dó</span></div>
<div class="key-idea">
  <p class="key-title">A ideia-chave: um Dó já é um acorde</p>
  <p>Quando você toca <strong>um único Dó</strong>, não está tocando uma nota só. Dentro dele, mais baixinho, soam outras notas. Tirando as repetições de oitava, sobram só três:</p>
  <ul class="fam-list">
    <li class="fam-root"><b>Dó</b> harmônicos 1, 2, 4, 8 · a própria nota, em oitavas</li>
    <li class="fam-fifth"><b>Sol</b> harmônicos 3, 6 · a <strong>quinta</strong></li>
    <li class="fam-third"><b>Mi</b> harmônico 5 · a <strong>terça</strong> maior</li>
  </ul>
  <p>Ou seja: <strong>Dó–Mi–Sol já está escondido dentro do Dó.</strong> Por isso a oitava, a quinta e a terça soam como <strong>repouso</strong> quando se juntam a ele: não acrescentam nada estranho, só tocam em voz alta o que o Dó já continha. O acorde maior é a nota “aberta”.</p>
  <p>Já uma nota que não aparece entre os primeiros harmônicos, como Ré ou Si, esbarra neles e cria <strong>tensão</strong>. Essa tensão pede para voltar ao repouso. É a base de quase toda a harmonia que você vai estudar.</p>
</div>
<p>Esses intervalos estáveis são todos razões simples: <strong>oitava 2:1</strong>, <strong>quinta 3:2</strong>, <strong>quarta 4:3</strong>, <strong>terça maior 5:4</strong>. O acorde maior aparece inteiro, em ordem, nos harmônicos 4, 5 e 6 (4:5:6).</p>
<p><strong>No violão:</strong> encoste o dedo de leve sobre o traste 12 (metade da corda) e toque — soa o harmônico 2. Sobre o traste 7 (um terço), o harmônico 3; sobre o 5 (um quarto), o 4. O dedo força um nó ali e cala os modos que não têm nó naquele ponto.</p>
<p><strong>E as 12 notas?</strong> Nossa afinação, o <em>temperamento igual</em>, divide a oitava em 12 passos iguais: cada semitom multiplica a frequência por ¹²√2 ≈ 1,0595, e doze semitons dão exatamente ×2. O preço é pequeno: a quinta temperada fica 2 centésimos de semitom (2¢) abaixo da quinta pura 3:2, e a terça maior, 14¢ acima da pura 5:4. São os números que aparecem ao lado de cada harmônico. (*O 7º harmônico fica 31¢ abaixo do Sib do piano.)</p>
<p class="tip">Aperte <strong>“O acorde escondido”</strong>: você ouve um Dó, depois as notas que estão dentro dele, família por família, e por fim o acorde Dó–Mi–Sol. Também dá para clicar numa corda para ouvir só aquele harmônico.</p>`,
      hidden: '▶ O acorde escondido',
      hiddenSteps: [
        'Você toca um único {r}. Parece uma nota só…',
        '…mas dentro dele já soam {r}, {r}, {r}, {r} (harmônicos 1, 2, 4, 8): a mesma nota, em oitavas.',
        '…e {f}, {f} (harmônicos 3 e 6): a quinta.',
        '…e {t} (harmônico 5): a terça maior.',
        'Abra essas notas: {r}–{t}–{f}. O acorde maior é o próprio {r} “aberto”, e por isso soa como repouso.',
      ],
      arp: '▶ Arpejo da série',
      all: '▶ Tudo junto',
      sum: 'soma = a corda real',
      fundamental: 'Fundamental:',
      readout: 'Harmônico {n} · {f} Hz · {note}{cents}',
      ratio: ' · {r} em relação ao anterior ({name})',
      guitar: ' · no violão: {where}',
      intervals: { 2: 'oitava', 3: 'quinta justa', 4: 'quarta justa', 5: 'terça maior', 6: 'terça menor', 7: 'terça menor estreita', 8: 'segunda maior larga' },
      frets: { 2: 'traste 12', 3: 'traste 7', 4: 'traste 5', 5: 'perto do traste 4', 6: 'perto do traste 3' },
      allReadout: 'Todos juntos, cada um mais fraco (1/n): é assim que soa uma corda de verdade.',
      caption: 'Cada corda = um modo de vibração · pontos = nós · topo = soma · cores: tônica/oitavas, quinta, terça',
    },
    timbre: {
      num: '05',
      title: 'O que é timbre?',
      body: `
<p>Na escola, o som aparece como uma onda bonitinha, uma senoide perfeita. Na prática, quase nenhum som é assim: cada instrumento produz uma onda com <strong>formato próprio</strong>, que depende do material, da construção e de como é tocado. Esse formato é o <strong>timbre</strong>.</p>
<p>Timbre é o que diferencia dois sons de <strong>mesma frequência</strong>. Um Lá no violão e um Lá na flauta têm a mesma altura — repare que o período da onda (as faixas verticais) é idêntico — mas o desenho dentro de cada ciclo muda.</p>
<p>Esse desenho vem da <strong>série harmônica</strong> que você acabou de ver: todo som afinado traz os harmônicos 2×, 3×, 4×… junto com a fundamental, mas cada instrumento reforça uns e enfraquece outros. A clarineta, por exemplo, quase não tem os harmônicos pares (2, 4, 6…). As barras ao fundo mostram essa “receita”.</p>
<p>Ouvidos treinados percebem diferenças sutis: dois violões do mesmo modelo podem soar diferentes por detalhes de fabricação, e trocar as cordas muda o timbre. Em instrumentos eletrônicos, alto-falantes, cabos e circuitos também contam.</p>
<p class="tip">Escolha um instrumento — ou <strong>arraste as barras</strong> para cima e para baixo e invente o seu timbre.</p>`,
      custom: 'Personalizado',
      names: { diapasao: 'Diapasão', clarineta: 'Clarineta', trompete: 'Trompete', violao: 'Violão', flauta: 'Flauta' },
      period: 'mesmo período',
      caption: 'Onda (frente) = soma dos harmônicos (barras)',
    },
    alteracoes: {
      num: '06',
      title: 'Sustenido e bemol',
      body: `
<p>A música ocidental divide a oitava em <strong>12 notas</strong>. Sete têm nome próprio — Dó, Ré, Mi, Fá, Sol, Lá, Si — e as outras cinco recebem o nome de uma vizinha com uma <strong>alteração</strong>:</p>
<ul class="defs">
  <li><span class="sym">#</span><strong>Sustenido</strong> — sobe a nota no menor passo possível.</li>
  <li><span class="sym">b</span><strong>Bemol</strong> — desce a nota no menor passo possível.</li>
</ul>
<p>Por isso a mesma nota pode ter dois nomes: <strong>Dó# e Réb</strong> são o mesmo som, visto de baixo ou de cima. A escolha do nome só indica de que lado estamos chegando.</p>
<p>Repare em dois pares especiais: entre <strong>Mi e Fá</strong> e entre <strong>Si e Dó</strong> não há nota intermediária. Assim, Mi# = Fá, Fáb = Mi e Si# = Dó. Da mesma forma, Ré## = Mi e Mibb = Ré.</p>
<p>No dia a dia dizemos “Mi”, e não “Ré##”. Mas nomes como Mi# às vezes são os mais corretos: na escala de Dó# maior (C# D# E# F# G# A# B#) cada letra aparece uma única vez. Escrever F no lugar de E# faria o Fá surgir duas vezes, com e sem sustenido, confundindo a leitura. Guarde esse detalhe para mais tarde.</p>
<p class="tip">Clique numa nota do círculo e aplique sustenidos e bemóis. No piano, as teclas brancas são as sete notas naturais; as pretas, as alterações.</p>`,
      sharp: '# Sustenido',
      flat: 'b Bemol',
      reset: '↺ Recomeçar',
      pick: 'Clique numa nota do círculo para começar.',
      same: 'mesmo som que',
      noBlack: 'sem nota entre elas',
      center: '12 notas',
    },
    tons: {
      num: '07',
      title: 'Tons e semitons',
      body: `
<p><strong>Semitom</strong> é a menor distância entre duas notas — um passo no círculo das 12, o mesmo que um # ou um b. <strong>Tom</strong> são dois semitons.</p>
<p>De Dó a Ré há <strong>um tom</strong>: Dó → Dó# → Ré, dois passos. De Sol a Si: Sol → Sol# → Lá → Lá# → Si, quatro semitons, ou <strong>dois tons</strong>. E de Ré a Fá? Ré → Ré# → Mi → Fá: três semitons, <strong>um tom e meio</strong> (um tom + um semitom).</p>
<p>Em instrumentos de trastes — violão, guitarra, baixo, cavaquinho, ukulele — <strong>cada casa vale um semitom</strong>.</p>
<p class="tip">Clique em duas teclas para medir a distância entre elas, ou use os exemplos.</p>`,
      pickFirst: 'Clique na primeira tecla.',
      pickSecond: 'Agora clique na segunda tecla.',
      result: '{a} → {b}: {semis} = {dist}',
      examples: 'Exemplos:',
    },
    instrumentos: {
      num: '08',
      title: 'As notas nos instrumentos',
      body: `
<p>No <strong>teclado</strong>, o desenho se repete a cada 12 teclas: grupos de duas e de três teclas pretas. O Dó fica sempre logo à esquerda do grupo de duas pretas — é o melhor ponto de referência.</p>
<p>No <strong>violão</strong> e na <strong>guitarra</strong>, cada corda solta tem uma nota. Da mais aguda para a mais grave: <strong>E B G D A E</strong> (Mi, Si, Sol, Ré, Lá, Mi). A cada casa a nota sobe um semitom, e na casa 12 o ciclo recomeça uma oitava acima.</p>
<p>Decorar o braço inteiro parece difícil no começo, mas os atalhos dos próximos módulos (graus, acordes, escalas) tornam isso natural.</p>
<p class="tip">Escolha uma nota para ver onde ela aparece em cada instrumento — ou clique direto nas casas e teclas. <span class="legend-exact">■</span> mesma altura exata · <span class="legend-octave">■</span> mesma nota em outra oitava.</p>`,
      showAll: 'Mostrar todas as notas',
      count: '{name}: {g} posições no braço (casas 0–12) e {p} teclas no piano.',
      pick: 'Escolha uma nota.',
    },
    exercicios: {
      num: '09',
      title: 'Exercícios',
      intro: 'Catorze perguntas para fixar o módulo. Responda e veja a explicação na hora.',
      score: 'Acertos: {n} de {total}',
      retry: 'Refazer',
      right: 'Certo!',
      wrong: 'Não exatamente.',
      questions: [
        { q: 'Qual frase descreve melhor uma nota musical?', o: ['Um conjunto de acordes', 'Um som de frequência definida', 'Qualquer ruído', 'O pulso da música'], a: 1, e: 'Nota é o “tijolo” do som: uma vibração com frequência definida, que o cérebro percebe como uma altura.' },
        { q: 'O que define se um som é grave ou agudo?', o: ['A amplitude', 'A frequência', 'O timbre', 'A velocidade do som'], a: 1, e: 'Frequência = altura. A amplitude muda só a intensidade (volume).' },
        { q: 'Um Lá vibra a 440 Hz. Qual a frequência do Lá uma oitava acima?', o: ['450 Hz', '660 Hz', '880 Hz', '220 Hz'], a: 2, e: 'Subir uma oitava é dobrar a frequência: 440 × 2 = 880 Hz. (660 Hz seria uma quinta acima: 440 × 3/2.)' },
        { q: 'A fundamental de uma corda é 100 Hz. Qual a frequência do 3º harmônico?', o: ['103 Hz', '150 Hz', '300 Hz', '900 Hz'], a: 2, e: 'Os harmônicos são múltiplos inteiros da fundamental: 3 × 100 = 300 Hz.' },
        { q: 'Qual razão de frequências corresponde à quinta justa?', o: ['2:1', '3:2', '4:3', '5:4'], a: 1, e: '2:1 é a oitava, 3:2 a quinta, 4:3 a quarta e 5:4 a terça maior — todas tiradas da série harmônica.' },
        { q: 'Qual letra representa a nota Sol?', o: ['C', 'E', 'G', 'A'], a: 2, e: 'C D E F G A B = Dó Ré Mi Fá Sol Lá Si. Sol é G.' },
        { q: 'Réb (Db) é o mesmo som que:', o: ['Ré#', 'Dó#', 'Mi', 'Dó'], a: 1, e: 'Descer Ré um semitom ou subir Dó um semitom leva à mesma tecla preta.' },
        { q: 'Qual a distância entre Mi e Sol?', o: ['1 tom', '1 tom e meio', '2 tons', 'Meio tom'], a: 1, e: 'Mi → Fá → Fá# → Sol: três semitons = um tom e meio. Lembre: entre Mi e Fá há só meio tom.' },
        { q: 'Duas pessoas cantam exatamente a mesma nota e mesmo assim você reconhece cada voz. Por quê?', o: ['Cantam em frequências diferentes', 'Cada voz tem seu timbre', 'Uma está meio tom acima', 'Não é possível distinguir'], a: 1, e: 'Mesma frequência, formas de onda diferentes: isso é timbre.' },
        { q: 'Qual destes instrumentos é harmônico, isto é, toca acordes?', o: ['Flauta', 'Trompete', 'Violão', 'Clarineta'], a: 2, e: 'O violão toca várias notas ao mesmo tempo (acordes). Os outros produzem uma nota por vez — são melódicos.' },
        { q: 'Entre quais pares de notas naturais não existe nota intermediária?', o: ['Dó–Ré e Fá–Sol', 'Mi–Fá e Si–Dó', 'Ré–Mi e Lá–Si', 'Sol–Lá e Dó–Ré'], a: 1, e: 'Mi–Fá e Si–Dó estão a apenas um semitom — no piano, não há tecla preta entre elas.' },
        { q: 'Dois tons acima de Lá chegamos em:', o: ['Si', 'Dó', 'Dó#', 'Ré'], a: 2, e: 'Lá → Lá# → Si → Dó → Dó#: quatro semitons = dois tons.' },
        { q: 'No violão, avançar uma casa na mesma corda faz a nota subir:', o: ['Um tom', 'Meio tom', 'Uma oitava', 'Depende da corda'], a: 1, e: 'Cada casa equivale a um semitom (meio tom), em qualquer corda.' },
        { q: 'Que nota soa na corda Lá (5ª corda) presa na casa 5?', o: ['Ré', 'Dó', 'Mi', 'Sol'], a: 0, e: 'Lá + 5 semitons: Lá# (1), Si (2), Dó (3), Dó# (4), Ré (5). É por isso que se afina a 4ª corda (Ré) por ali!' },
      ],
    },
    footer: {
      text: 'Roteiro de estudo baseado nos tópicos do Módulo 1 da apostila <em>Descomplicando a Música</em>. Textos, cenas e exercícios desta página são originais.',
      side: '★ Side-quest opcional: De Pitágoras ao piano →',
      next: 'Próximo: Módulo 2 — Aprendendo a se localizar →',
      home: '← Todos os módulos',
    },
  },

  en: {
    meta: { title: 'Module 1 · The basics — Music Theory in 3D' },
    nav: {
      brand: 'Theory in 3D',
      module: 'Module 1',
      musica: 'Music',
      notas: 'Notes',
      fisica: 'Physics',
      harmonicos: 'Harmonics',
      timbre: 'Timbre',
      alteracoes: '# & b',
      tons: 'Steps',
      instrumentos: 'Instruments',
      exercicios: 'Exercises',
    },
    common: {
      play: '▶ Play',
      stop: '■ Stop',
      listen: '▶ Listen',
      dragHint: 'Drag to rotate the scene',
      soundHint: 'Turn your sound on',
    },
    hero: {
      kicker: 'Module 1',
      title: 'The <em>basics</em>',
      lead: 'Before chords, scales and improvisation, it helps to understand what music is made of. Here you build the first three blocks of the path (Sound → Note → Interval basics) with interactive 3D scenes.',
      trail: {
        summary: 'Building blocks 01, 02 and the ruler of 03',
        steps: {
          som: { status: 'active', href: '#fisica', tag: 'here' },
          nota: { status: 'active', href: '#notas', tag: 'here' },
          intervalo: { status: 'active', href: '#tons', tag: 'base' },
          escala: { status: 'upcoming', href: './modulo-2.html' },
          acorde: { status: 'upcoming', href: './modulo-3.html' },
          campo: { status: 'upcoming' },
        },
      },
      topics: [
        ['musica', 'What is music'],
        ['notas', 'What are musical notes'],
        ['fisica', 'The physics of sound'],
        ['harmonicos', 'The harmonic series'],
        ['timbre', 'What is timbre'],
        ['alteracoes', 'Sharps and flats'],
        ['tons', 'Whole steps and half steps'],
        ['instrumentos', 'Notes on instruments'],
      ],
    },
    musica: {
      num: '01',
      title: 'What is music?',
      body: `
<p>A classic definition says music is <strong>sound and silence organized in time</strong>. The hiss of a radio between stations is sound — but sound without organization, so nobody calls it music.</p>
<p>The definition isn’t perfect: a car alarm also alternates sound and silence regularly, and hardly anyone would add it to a playlist. Still, it points to what matters: <strong>choices</strong>. Which sounds, in what order, and when to stay silent.</p>
<p class="tip">In the grid, each column is a moment in time and each row is a note. Compare <em>noise</em> with <em>music</em> — then click the cells to compose your own.</p>`,
      seq: {
        music: '▶ Music',
        noise: '📻 Noise',
        clear: 'Clear',
        reset: 'Original melody',
        statusIdle: 'Your pick: noise or music?',
        statusMusic: 'Sounds and silences in order: this is music.',
        statusNoise: 'Random sounds, no organization: this is noise.',
        caption: 'Rows = notes (low → high) · Columns = time',
      },
      layersTitle: 'Melody, harmony and rhythm',
      layersBody: `
<p>To study music we usually split it into three layers:</p>
<ul class="defs">
  <li><span class="dot dot-melody"></span><strong>Melody</strong> — the main line, the part you can hum.</li>
  <li><span class="dot dot-harmony"></span><strong>Harmony</strong> — notes sounding together that support the melody. Someone singing with a guitar makes melody with the voice and harmony with the chords (each chord is a block of simultaneous notes).</li>
  <li><span class="dot dot-rhythm"></span><strong>Rhythm</strong> — the organization of time. Just as a clock marks the hours, rhythm marks when each thing happens.</li>
</ul>
<p>Picture it this way: <strong>harmony is the ship</strong> and <strong>melody is the passengers</strong>. They walk freely around the deck, but always inside the ship — whoever jumps overboard ends up in the sea. Melody also roams freely, supported by harmony. And the lighthouse blinks on the pulse: that’s rhythm.</p>
<p class="tip">Turn each layer on and off and notice what goes missing. A melody isn’t always a single voice (sometimes two move together), but the idea is the same.</p>`,
      ship: {
        melody: 'Melody',
        harmony: 'Harmony',
        rhythm: 'Rhythm',
        caption: 'Passengers = melody · Ship = harmony · Lighthouse = rhythm',
      },
      math: {
        title: 'A math analogy',
        body: `
<p>If you like math, you can write the same idea as functions of <strong>time</strong>:</p>
<div class="math-box">
  <p><span class="dot dot-rhythm"></span><code>t₁, t₂, t₃, …</code> <strong>Rhythm</strong>: the instants when something happens. It’s the domain — the time axis.</p>
  <p><span class="dot dot-harmony"></span><code>H(t) = {C, E, G}</code> <strong>Harmony</strong>: for each instant, a <em>set</em> of notes — the chord that is sounding.</p>
  <p><span class="dot dot-melody"></span><code>m(t) = E</code> <strong>Melody</strong>: for each instant, <em>one</em> note. The sequence m(t₁), m(t₂), … is the line you sing.</p>
</div>
<p>The relationship is almost a membership rule: <strong>on strong beats, m(t) ∈ H(t)</strong> — the melody note usually belongs to the chord. On weak beats the melody may step outside the set (these are <strong>passing notes</strong>), as long as it comes back soon. It’s the passenger leaning over the rail, but not jumping.</p>
<p>Notice that harmony and melody are <em>not</em> functions of each other: both are functions of time. The same melody can get different chords (that’s called <em>reharmonization</em>), and one chord accepts endless melodies.</p>
<p class="tip">In the graph, the horizontal axis is t and the vertical axis is pitch. The colored bands are H(t); the dots are m(t). <span class="legend-in">●</span> inside the chord · <span class="legend-out">●</span> passing note. Press play and follow along.</p>`,
        axisT: 'time t',
        axisP: 'pitch',
        readIn: 't{n}: m(t) = {note} ∈ H(t) = {{set}}',
        readOut: 't{n}: m(t) = {note} ∉ H(t) = {{set}} → passing note',
        caption: 'Bands = H(t), the chord · Dots = m(t), the melody · Grid = rhythm',
      },
    },
    notas: {
      num: '02',
      title: 'What are musical notes?',
      body: `
<p>When a string vibrates, it pushes and pulls the air molecules around it. These regions of compressed and rarefied air travel as a wave to your ear, always at the same rate as the string. That rate is the <strong>frequency</strong>, measured in hertz (Hz, vibrations per second).</p>
<p>The brain hears each frequency as a different <strong>pitch</strong>: fast vibrations sound high; slow ones, low. A <strong>musical note</strong> is exactly that — a sound with a definite frequency, the smallest brick we build music with.</p>
<p>To write notes quickly we use seven letters, a notation understood worldwide (in many countries people also sing them as Do Re Mi):</p>`,
      after: `
<p>There is also <strong>sheet music</strong>, which records pitch and rhythm in much more detail. It gets its own chapter — for now, memorize the letters.</p>
<p class="tip">Pick a note: the string vibrates, the air stirs and the sound reaches the ear. The animation is far slower than reality — an A vibrates 440 times per second!</p>`,
      octave: { low: 'Low', mid: 'Middle', high: 'High' },
      caption: 'String → compressed and rarefied air → ear',
      readout: '{name} · {freq} Hz',
      ear: 'ear',
    },
    fisica: {
      num: '03',
      title: 'The physics of sound',
      body: `
<p>Sound is a <strong>mechanical wave</strong>: a disturbance that travels by pushing the molecules of a medium — air, water, wood, metal. No medium, no sound: in the vacuum of space an explosion would be silent.</p>
<p>Air molecules don’t travel along with the sound. Each one just moves back and forth around its spot, passing the push along. That’s why a sound wave is <strong>longitudinal</strong>: the back-and-forth happens in the same direction the wave moves. The “wiggly line” we usually draw is only a <strong>graph</strong> of air pressure along the way — in the scene you see both together.</p>
<ul class="defs">
  <li><span class="sym">f</span><strong>Frequency</strong> — how many times per second the air moves back and forth, in hertz (Hz). It sets the <strong>pitch</strong>: low or high. Human hearing spans roughly 20 Hz to 20,000 Hz.</li>
  <li><span class="sym">A</span><strong>Amplitude</strong> — the size of the back-and-forth (the pressure change). It sets the <strong>loudness</strong>, measured in decibels (dB). Careful: in music, <em>high</em> and <em>low</em> describe pitch, not volume.</li>
  <li><span class="sym">T</span><strong>Period</strong> — the duration of one cycle: T = 1/f. A 440 Hz A completes a cycle every 2.27 milliseconds.</li>
  <li><span class="sym">λ</span><strong>Wavelength</strong> — the distance between two crests: λ = v / f. In air, sound travels at about 343 m/s; in water, ~1,480 m/s.</li>
</ul>
<p>Do the math for A 440: λ = 343 ÷ 440 ≈ 0.78 m. A low 55 Hz note has a wave over 6 meters long; a 4,000 Hz whistle, under 9 centimeters.</p>
<p>And one fact that holds up all of music theory: <strong>doubling the frequency sounds like “the same note”, only higher</strong>. That distance is the <strong>octave</strong>: A 110, A 220, A 440, A 880 Hz.</p>
<p class="tip">Move frequency and amplitude and compare: one changes the pitch, the other only the volume. Use ×2 and ÷2 to jump octaves. The ruler is at real scale (meters).</p>`,
      freq: 'Frequency',
      amp: 'Amplitude',
      octDown: '÷2 octave down',
      octUp: '×2 octave up',
      readout: '{f} Hz · {note} · T = {T} ms · λ = {lambda} m',
      graph: 'pressure graph',
      air: 'the actual air',
      caption: 'Speaker → air (particles) · pressure graph (ribbon) · ruler in meters',
    },
    harmonicos: {
      num: '04',
      title: 'The harmonic series',
      body: `
<p>A string fixed at both ends doesn’t vibrate in just one way. It can vibrate as a whole, in two halves, in three thirds, in four quarters… Each of these <strong>modes of vibration</strong> fits a whole number of “loops”, and the points that stay still are the <strong>nodes</strong>.</p>
<p>Half the length vibrates at twice the frequency; a third, at three times. If the whole string gives 65 Hz, the modes give 131, 196, 262, 327 Hz… always <strong>whole-number multiples</strong> of the fundamental: f, 2f, 3f, 4f… This sequence is the <strong>harmonic series</strong>.</p>
<p>The surprising part: when you pluck the string, <strong>all these modes happen at the same time</strong>. We hear a single note — the fundamental — but it comes with the weaker harmonics on top. The golden string at the top shows the sum: the real motion of the string.</p>
<p>Turning the frequencies into notes (starting from C), the series reveals a chord hidden inside every sound:</p>
<div class="series-row"><span class="fam-root"><b>1</b>C</span><span class="fam-root"><b>2</b>C</span><span class="fam-fifth"><b>3</b>G</span><span class="fam-root"><b>4</b>C</span><span class="fam-third"><b>5</b>E</span><span class="fam-fifth"><b>6</b>G</span><span class="fam-other"><b>7</b>Bb*</span><span class="fam-root"><b>8</b>C</span></div>
<div class="key-idea">
  <p class="key-title">The key idea: a single C is already a chord</p>
  <p>When you play <strong>one C</strong>, you are not playing just one note. Inside it, more quietly, other notes are sounding. Leave out the octave repeats and only three are left:</p>
  <ul class="fam-list">
    <li class="fam-root"><b>C</b> harmonics 1, 2, 4, 8 · the note itself, in octaves</li>
    <li class="fam-fifth"><b>G</b> harmonics 3, 6 · the <strong>fifth</strong></li>
    <li class="fam-third"><b>E</b> harmonic 5 · the major <strong>third</strong></li>
  </ul>
  <p>In other words: <strong>C–E–G is already hidden inside C.</strong> That’s why the octave, the fifth and the third sound like <strong>rest</strong> when they join it: they add nothing foreign, they just say out loud what the C already contained. The major chord is the note “opened up”.</p>
  <p>A note that doesn’t show up among the first harmonics, like D or B, rubs against them and creates <strong>tension</strong>. That tension wants to return to rest. It’s the basis of almost all the harmony you’ll study.</p>
</div>
<p>These stable intervals are all simple ratios: <strong>octave 2:1</strong>, <strong>fifth 3:2</strong>, <strong>fourth 4:3</strong>, <strong>major third 5:4</strong>. The major chord appears whole, in order, in harmonics 4, 5 and 6 (4:5:6).</p>
<p><strong>On guitar:</strong> rest a finger lightly right over the 12th fret (half the string) and pluck — you hear harmonic 2. Over the 7th fret (a third), harmonic 3; over the 5th (a quarter), harmonic 4. Your finger forces a node there and silences the modes that don’t have one at that spot.</p>
<p><strong>So why 12 notes?</strong> Our tuning, <em>equal temperament</em>, splits the octave into 12 equal steps: each semitone multiplies the frequency by ¹²√2 ≈ 1.0595, and twelve semitones make exactly ×2. The cost is small: the tempered fifth is 2 cents (2¢, hundredths of a semitone) below the pure 3:2 fifth, and the major third is 14¢ above the pure 5:4. Those are the numbers shown next to each harmonic. (*Harmonic 7 is 31¢ below the piano’s Bb.)</p>
<p class="tip">Press <strong>“The hidden chord”</strong>: you hear a C, then the notes inside it, family by family, and finally the C–E–G chord. You can also click a string to hear just that harmonic.</p>`,
      hidden: '▶ The hidden chord',
      hiddenSteps: [
        'You play a single {r}. It sounds like one note…',
        '…but inside it {r}, {r}, {r}, {r} are already sounding (harmonics 1, 2, 4, 8): the same note, in octaves.',
        '…and {f}, {f} (harmonics 3 and 6): the fifth.',
        '…and {t} (harmonic 5): the major third.',
        'Open those notes up: {r}–{t}–{f}. The major chord is {r} itself “opened up”, and that’s why it sounds like rest.',
      ],
      arp: '▶ Series arpeggio',
      all: '▶ All together',
      sum: 'sum = the real string',
      fundamental: 'Fundamental:',
      readout: 'Harmonic {n} · {f} Hz · {note}{cents}',
      ratio: ' · {r} to the previous one ({name})',
      guitar: ' · on guitar: {where}',
      intervals: { 2: 'octave', 3: 'perfect fifth', 4: 'perfect fourth', 5: 'major third', 6: 'minor third', 7: 'narrow minor third', 8: 'wide major second' },
      frets: { 2: '12th fret', 3: '7th fret', 4: '5th fret', 5: 'near the 4th fret', 6: 'near the 3rd fret' },
      allReadout: 'All together, each one weaker (1/n): this is how a real string sounds.',
      caption: 'Each string = one mode of vibration · dots = nodes · top = sum · colors: root/octaves, fifth, third',
    },
    timbre: {
      num: '05',
      title: 'What is timbre?',
      body: `
<p>In school, sound is drawn as a neat wave, a perfect sine. In practice almost no sound looks like that: each instrument makes a wave with its <strong>own shape</strong>, which depends on the material, the construction and the way it is played. That shape is its <strong>timbre</strong> (tone color).</p>
<p>Timbre is what tells apart two sounds of the <strong>same frequency</strong>. An A on guitar and an A on flute have the same pitch — notice the wave’s period (the vertical bands) is identical — but the drawing inside each cycle changes.</p>
<p>That drawing comes from the <strong>harmonic series</strong> you just saw: every pitched sound carries harmonics 2×, 3×, 4×… along with the fundamental, but each instrument boosts some and weakens others. The clarinet, for instance, has almost no even harmonics (2, 4, 6…). The bars in the back show this “recipe”.</p>
<p>Trained ears notice subtle differences: two guitars of the same model can sound different because of manufacturing details, and changing strings changes the timbre. In electronic instruments, speakers, cables and circuits matter too.</p>
<p class="tip">Pick an instrument — or <strong>drag the bars</strong> up and down to invent your own timbre.</p>`,
      custom: 'Custom',
      names: { diapasao: 'Tuning fork', clarineta: 'Clarinet', trompete: 'Trumpet', violao: 'Guitar', flauta: 'Flute' },
      period: 'same period',
      caption: 'Wave (front) = sum of the harmonics (bars)',
    },
    alteracoes: {
      num: '06',
      title: 'Sharps and flats',
      body: `
<p>Western music divides the octave into <strong>12 notes</strong>. Seven have their own name — C, D, E, F, G, A, B — and the other five borrow a neighbor’s name plus an <strong>accidental</strong>:</p>
<ul class="defs">
  <li><span class="sym">#</span><strong>Sharp</strong> — raises the note by the smallest possible step.</li>
  <li><span class="sym">b</span><strong>Flat</strong> — lowers the note by the smallest possible step.</li>
</ul>
<p>That’s why one note can have two names: <strong>C# and Db</strong> are the same sound, approached from below or from above. These are called <em>enharmonic</em> notes.</p>
<p>Notice two special pairs: between <strong>E and F</strong> and between <strong>B and C</strong> there is no note in between. So E# = F, Fb = E and B# = C. Likewise, D## = E and Ebb = D.</p>
<p>Day to day we say “E”, not “D##”. But names like E# are sometimes the most correct: in the C# major scale (C# D# E# F# G# A# B#) each letter appears exactly once. Writing F instead of E# would make F show up twice, with and without a sharp, and confuse the reader. Save this detail for later.</p>
<p class="tip">Click a note on the circle and apply sharps and flats. On the piano, the white keys are the seven natural notes; the black keys, the accidentals.</p>`,
      sharp: '# Sharp',
      flat: 'b Flat',
      reset: '↺ Start over',
      pick: 'Click a note on the circle to begin.',
      same: 'same sound as',
      noBlack: 'nothing in between',
      center: '12 notes',
    },
    tons: {
      num: '07',
      title: 'Whole steps and half steps',
      body: `
<p>A <strong>half step</strong> (semitone) is the smallest distance between two notes — one step around the circle of 12, the same as one # or one b. A <strong>whole step</strong> (tone) is two half steps.</p>
<p>From C to D is <strong>one whole step</strong>: C → C# → D, two moves. From G to B: G → G# → A → A# → B, four semitones, or <strong>two whole steps</strong>. And from D to F? D → D# → E → F: three semitones, <strong>a step and a half</strong> (one tone + one semitone).</p>
<p>On fretted instruments — guitar, bass, cavaquinho, ukulele — <strong>each fret is one half step</strong>.</p>
<p class="tip">Click two keys to measure the distance between them, or use the examples.</p>`,
      pickFirst: 'Click the first key.',
      pickSecond: 'Now click the second key.',
      result: '{a} → {b}: {semis} = {dist}',
      examples: 'Examples:',
    },
    instrumentos: {
      num: '08',
      title: 'Notes on instruments',
      body: `
<p>On the <strong>keyboard</strong>, the pattern repeats every 12 keys: groups of two and three black keys. C always sits just left of the group of two black keys — the best landmark.</p>
<p>On <strong>acoustic and electric guitar</strong>, each open string has a note. From highest to lowest: <strong>E B G D A E</strong>. Each fret raises the note by a half step, and at the 12th fret the cycle starts again an octave higher.</p>
<p>Memorizing the whole neck seems hard at first, but the shortcuts in the next modules (scale degrees, chords, scales) make it natural.</p>
<p class="tip">Pick a note to see where it appears on each instrument — or click frets and keys directly. <span class="legend-exact">■</span> exact same pitch · <span class="legend-octave">■</span> same note, another octave.</p>`,
      showAll: 'Show all notes',
      count: '{name}: {g} spots on the neck (frets 0–12) and {p} keys on the piano.',
      pick: 'Pick a note.',
    },
    exercicios: {
      num: '09',
      title: 'Exercises',
      intro: 'Fourteen questions to lock in the module. Answer and see the explanation right away.',
      score: 'Score: {n} of {total}',
      retry: 'Try again',
      right: 'Correct!',
      wrong: 'Not quite.',
      questions: [
        { q: 'Which sentence best describes a musical note?', o: ['A set of chords', 'A sound with a definite frequency', 'Any noise', 'The pulse of the music'], a: 1, e: 'A note is the “brick” of sound: a vibration with a definite frequency, heard by the brain as a pitch.' },
        { q: 'What determines whether a sound is low or high?', o: ['Amplitude', 'Frequency', 'Timbre', 'The speed of sound'], a: 1, e: 'Frequency = pitch. Amplitude only changes loudness.' },
        { q: 'An A vibrates at 440 Hz. What is the frequency of the A one octave higher?', o: ['450 Hz', '660 Hz', '880 Hz', '220 Hz'], a: 2, e: 'Going up an octave doubles the frequency: 440 × 2 = 880 Hz. (660 Hz would be a fifth up: 440 × 3/2.)' },
        { q: 'A string’s fundamental is 100 Hz. What is the frequency of the 3rd harmonic?', o: ['103 Hz', '150 Hz', '300 Hz', '900 Hz'], a: 2, e: 'Harmonics are whole-number multiples of the fundamental: 3 × 100 = 300 Hz.' },
        { q: 'Which frequency ratio is the perfect fifth?', o: ['2:1', '3:2', '4:3', '5:4'], a: 1, e: '2:1 is the octave, 3:2 the fifth, 4:3 the fourth and 5:4 the major third — all taken from the harmonic series.' },
        { q: 'Which letter stands for the note Sol?', o: ['C', 'E', 'G', 'A'], a: 2, e: 'Do Re Mi Fa Sol La Si = C D E F G A B. Sol is G.' },
        { q: 'Db is the same sound as:', o: ['D#', 'C#', 'E', 'C'], a: 1, e: 'Lowering D by a half step or raising C by a half step lands on the same black key.' },
        { q: 'What is the distance from E to G?', o: ['1 whole step', '1½ steps', '2 whole steps', '1 half step'], a: 1, e: 'E → F → F# → G: three semitones = a step and a half. Remember: E to F is only a half step.' },
        { q: 'Two people sing exactly the same note and you can still tell the voices apart. Why?', o: ['They sing different frequencies', 'Each voice has its own timbre', 'One is a half step higher', 'You can’t tell them apart'], a: 1, e: 'Same frequency, different wave shapes: that’s timbre.' },
        { q: 'Which of these is a harmonic instrument, i.e. plays chords?', o: ['Flute', 'Trumpet', 'Guitar', 'Clarinet'], a: 2, e: 'The guitar plays several notes at once (chords). The others play one note at a time — they are melodic.' },
        { q: 'Between which pairs of natural notes is there no note in between?', o: ['C–D and F–G', 'E–F and B–C', 'D–E and A–B', 'G–A and C–D'], a: 1, e: 'E–F and B–C are only a half step apart — on the piano there is no black key between them.' },
        { q: 'Two whole steps above A is:', o: ['B', 'C', 'C#', 'D'], a: 2, e: 'A → A# → B → C → C#: four semitones = two whole steps.' },
        { q: 'On guitar, moving up one fret on the same string raises the note by:', o: ['A whole step', 'A half step', 'An octave', 'It depends on the string'], a: 1, e: 'Each fret is one semitone (half step), on any string.' },
        { q: 'Which note sounds on the A string (5th string) at the 5th fret?', o: ['D', 'C', 'E', 'G'], a: 0, e: 'A + 5 semitones: A# (1), B (2), C (3), C# (4), D (5). That’s why the 4th string (D) is tuned from there!' },
      ],
    },
    footer: {
      text: 'Study path based on the topics of Module 1 of the Brazilian course book <em>Descomplicando a Música</em>. Texts, scenes and exercises on this page are original.',
      side: '★ Optional side quest: From Pythagoras to the piano →',
      next: 'Next: Module 2 — Finding your way around →',
      home: '← All modules',
    },
  },
};
