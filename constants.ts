import { SessionData, ToolType } from './types';

export const CURRICULUM_CONTEXT = `
Cronograma da Mentoria de Color Grading para Equipes
Objetivo Geral: Padronizar processos, unificar a linguagem visual e corrigir falhas técnicas.

Sessão 1: Da Luz ao Dado — Fundamentos de Fotometria e Exposição
Foco: Física da luz, histogramas, exposição.
Referências: Daniel Malacara (Física/Fotometria).
Conceitos: Irradiância (Lux), Radiância (Brilho), Curva V(λ), Temperatura de Cor (Kelvin).
Atividade: Diagnosticar imagens usando apenas Waveform/Parade.

Sessão 2: A Ciência da Correção — Padrões, Primários e Matching
Foco: Espaços de cor (Rec709, P3), Teoria Tricromática (Young-Helmholtz), Workflow.
Referências: Aaron Fine (Crítica ao universalismo da roda de cores), Malacara (Cromaticidade CIE).
Conceitos: Balanço -> Contraste -> Saturação -> Matiz. Matching de câmeras.

Sessão 3: Linguagem Visual e Identidade Estética — A Cor como Narrativa
Foco: Psicologia da cor, Teoria Oponente (Contraste), Looks.
Referências: Aaron Fine ("Pink is Primary", contexto cultural), Malacara (Oponente).
Conceitos: Power Windows, Densidade Neutra, LUTs de preservação.

Sessão 4: Padronização, Entrega e Futuro
Foco: HDR vs SDR, Gestão de Metadados, QC.
Referências: Fine (Pós-formalismo), Malacara (CIE Luv/Lab).
Conceitos: Proxies, Legal Limits, Checklist de entrega.
`;

export const SESSIONS: (SessionData & { tool: ToolType })[] = [
  {
    id: 's1',
    title: 'Sessão 1: Da Luz ao Dado',
    subtitle: 'Fundamentos de Fotometria e Exposição',
    duration: '2h',
    tool: ToolType.SCOPE_SIMULATOR,
    objectives: [
      'Entender a física da luz (Espectro Eletromagnético).',
      'Relação Fotometria (Lux/Nits) vs Qualidade.',
      'Ler histogramas e vetorescópios.',
    ],
    content: [
      {
        sectionTitle: 'Fotometria: A Matemática do Brilho',
        details: [
          'Fotometria é a ciência que mede a LUZ VISÍVEL considerando como o olho humano a percebe. Diferente da radiometria, que mede energia eletromagnética em qualquer comprimento de onda (Watts), a fotometria foca só no visível e “pesa” esses comprimentos de onda de acordo com a sensibilidade da visão humana.',
          'Essa diferença é crucial em vídeo porque monitores são projetados para o olho humano, câmeras e exposição são pensadas em termos de “brilho percebido”, e sistemas de cor (como Rec.709, HDR) são especificados em unidades fotométricas (nits, cd/m²).',
          'Radiometria = Energia física (Watts). Fotometria = Brilho percebido (Lumens, Lux, Nits).',
        ],
      },
      {
        sectionTitle: 'Diagnóstico Prático: Onde está o erro?',
        details: [
          'O erro principal a identificar no histograma é o Desequilíbrio dos Canais RGB (Color Cast). Se as barras R, G e B estão separadas lateralmente, a imagem não é neutra.',
          'Exemplo de Erro: Canal Vermelho empurrado para a direita (brilho alto) e Azul para a esquerda (brilho baixo) cria uma imagem amarronzada/quente.',
          'O Estado Ideal (Neutralidade): As três barras devem estar sobrepostas/empilhadas. Isso indica R=G=B, resultando em tons de cinza ou branco puros.',
          'Correção: Use Kelvin para alinhar Azul/Vermelho e Tint para alinhar o Verde. O objetivo visual no scope é a sobreposição total.',
        ],
      },
      {
        sectionTitle: 'Visão fotópica: a curva V(λ)',
        details: [
          'Em condições de boa luz (visão diurna, fotópica), o olho não enxerga todas as cores com a mesma eficiência. É mais sensível ao verde–amarelo (pico por volta de 555 nm) e muito menos sensível ao vermelho extremo e ao azul profundo.',
          'Isso é descrito pela função de eficiência luminosa espectral V(λ), que a CIE adotou como padrão. Em fotometria, todo cálculo de “brilho” é fisicamente a energia radiante multiplicada por essa curva.',
          'Por exemplo, 1 watt de luz verde–amarela produz muito mais “brilho percebido” do que 1 watt de luz azul. Por isso, não basta olhar só Watts; precisamos de unidades fotométricas para falar de exposição.',
        ],
      },
      {
        sectionTitle: 'Grandezas fotométricas principais',
        details: [
          'Fluxo luminoso (lúmen, lm): Total de luz visível emitida por uma fonte em todas as direções. Serve para comparar luminárias.',
          'Intensidade luminosa (candela, cd): Luz emitida numa direção específica. 1 cd = 1 lúmen por esferorradiano. Pense em “força” da luz numa direção (spot vs flood).',
          'Iluminância (lux, lx = lm/m²): Luz que “chega” numa superfície. É o que o luxímetro mede. Para câmera: mais lux no assunto = sinal mais forte no sensor (menos ISO, menos ruído).',
          'Luminância (cd/m² ou nit): Brilho de uma superfície emissiva ou refletiva numa certa direção (o que VOCÊ VÊ no monitor). Aqui conecta com nível de preto/branco, faixa dinâmica e clipping.',
        ],
      },
      {
        sectionTitle: 'Ligando fotometria com exposição de câmera',
        details: [
          'Quando você aponta um luxímetro pro assunto, está medindo ILUMINÂNCIA (lux). A câmera converte essa luz em sinal elétrico via abertura, obturador e ISO.',
          'O resultado, na imagem, é um certo nível de brilho no monitor (LUMINÂNCIA). No monitor, isso é mostrado em IRE (0–100) ou %.',
          'Fotometria na Captura: Mais lux = melhor relação sinal/ruído. Pouco lux = ruído e perda de cor nas sombras.',
          'Fotometria no Monitor: 100 IRE no Rec.709 corresponde a uma luminância alvo (ex: 100 cd/m²).',
        ],
      },
      {
        sectionTitle: 'False Color: O Mapa da Exposição',
        details: [
          'False Color é um recurso que pega a LUMINÂNCIA de cada área da imagem (o valor em IRE/%) e pinta a imagem com cores artificiais para facilitar a leitura de exposição. É basicamente um “mapa de calor”.',
          'Ao invés de só “sentir” que está claro ou escuro, você passa a ver: onde está estourando, onde está enterrado, onde estão os tons de pele e midtones.',
          'Cada cor corresponde a uma faixa de luminância (cd/m²) e, portanto, a um certo IRE.',
        ],
      },
      {
        sectionTitle: 'Lendo uma paleta típica de False Color',
        details: [
          'Roxo/azul escuro (≈ 0-10 IRE): Sombras profundas, áreas quase pretas. Informação aqui pode ficar enterrada.',
          'Azul claro / Ciano: Sombras com alguma textura.',
          'Verde / Cinza: Midtones, fundos, objetos secundários.',
          'Amarelo: Highlights médios a fortes. Zona "quente".',
          'Laranja / Pink (≈ 70 IRE): Onde se deseja que estejam tons de pele claros em muitas paletas.',
          'Vermelho (95-100 IRE): Próximo ao corte (clipping). Risco de perder detalhe irreversivelmente.',
        ],
      },
      {
        sectionTitle: 'Resumo do Fluxo',
        details: [
          'Luz no cenário (Lux) -> Captura (Camera) -> Sinal (Video) -> Monitor (Nits) -> Leitura (IRE/False Color).',
          'Fotometria é a "matemática do brilho". False Color é a tradução visual dessa matemática.',
        ],
      },
    ],
    takeaway: '"Não existe milagre no grade sem exposição correta. O False Color é a verdade objetiva sobre a luz da sua cena."',
  },
  {
    id: 's2',
    title: 'Sessão 2: A Ciência da Correção',
    subtitle: 'Padrões, Primários e Matching',
    duration: '2h',
    tool: ToolType.COLOR_MATCHER,
    objectives: [
      'Entender espaços de cor (Rec709, P3, S-Gamut).',
      'Dominar correção primária.',
      'Teoria tricromática em softwares de edição.',
    ],
    content: [
      {
        sectionTitle: 'Teoria Tricromática',
        details: [
          'Teoria de Young-Helmholtz (RGB).',
          'Rodas de Cor: Ferramenta cultural vs. Lei física (Fine).',
          'Diagramas CIE e Gamut.',
        ],
      },
      {
        sectionTitle: 'Workflow Otimizado',
        details: [
          'Hierarquia: WB -> Contraste -> Saturação -> Matiz.',
          'Uso correto de LUTs (Técnicas vs. Criativas).',
        ],
      },
      {
        sectionTitle: 'Matching',
        details: [
          'Comparação Side-by-Side.',
          'Correção de dominantes de pele e desequilíbrio.',
        ],
      },
    ],
    takeaway: '"Unidade técnica é o primeiro passo. Se a correção não é unificada, a criatividade fica prejudicada."',
  },
  {
    id: 's3',
    title: 'Sessão 3: Linguagem Visual',
    subtitle: 'Identidade Estética e Narrativa',
    duration: '2h',
    tool: ToolType.MOOD_BUILDER,
    objectives: [
      'Sensibilidade para cor como informação/emoção.',
      'Teoria das cores oponentes.',
      'Criar identidade visual padronizada.',
    ],
    content: [
      {
        sectionTitle: 'Psicologia e Contexto',
        details: [
          '"Pink is Primary" (Fine): Cor é cultural.',
          'Contexto histórico: Renascimento, Modernismo, Contemporâneo.',
        ],
      },
      {
        sectionTitle: 'Construção de Looks',
        details: [
          'Teoria Oponente (Separar protagonista do fundo).',
          'Densidade Neutra e Power Windows.',
          'Moodboards baseados em adjetivos.',
        ],
      },
      {
        sectionTitle: 'Sistematização',
        details: [
          'LUTs de preservação.',
          'Cor como código visual.',
        ],
      },
    ],
    takeaway: '"Não corrigimos apenas para ficar bonito. Colorimos para comunicar."',
  },
  {
    id: 's4',
    title: 'Sessão 4: Padronização e Entrega',
    subtitle: 'Otimizando o Time e o Futuro',
    duration: '2h',
    tool: ToolType.QC_CHECKLIST,
    objectives: [
      'Diferenças SDR vs HDR.',
      'Fluxo padronizado (Arquivos, Versionamento).',
      'Protocolos de Qualidade (QC).',
    ],
    content: [
      {
        sectionTitle: 'Era da Informação e HDR',
        details: [
          'Sistemas uniformes (CIE Luv/Lab).',
          'Desafios Web (sRGB) vs Cinema.',
        ],
      },
      {
        sectionTitle: 'Protocolos de Qualidade',
        details: [
          'Workflow Offline (Proxy) -> Online.',
          'Legal Limits (Broadcast Safe).',
          'Checklist de QC (Flicker, Artefatos, Clipping).',
        ],
      },
      {
        sectionTitle: 'Manual da Equipe',
        details: [
          'Documento vivo de padronização.',
          'Definição da "Assinatura de Cor".',
        ],
      },
    ],
    takeaway: '"A cor não é mágica, é disciplina."',
  },
];