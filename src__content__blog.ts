/**
 * Artigos do Everest Blog. Conteúdo original, sem estatísticas ou previsões de
 * mercado. Para publicar um novo artigo, adicione um item a `articles`.
 */

export type Block =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'callout'; text: string };

export interface Article {
  slug: string;
  title: string;
  description: string;
  excerpt: string;
  category: string;
  publishedAt: string; // AAAA-MM-DD
  updatedAt?: string;
  readingMinutes: number;
  cover: 'timing' | 'checklist' | 'gearbox';
  cta: { title: string; text: string; href: string; label: string };
  body: Block[];
}

/**
 * Links internos usam a sintaxe [texto](/caminho). Somente caminhos internos
 * são aceitos pelo renderizador.
 */
export const articles: Article[] = [
  {
    slug: 'trocar-de-carro-agora-ou-esperar-2027',
    title: 'Vale a pena trocar de carro agora ou esperar 2027?',
    description:
      'Orçamento, necessidade, manutenção e condições de compra: os pontos que ajudam a decidir se é hora de trocar de carro ou se vale esperar.',
    excerpt:
      'Antes de olhar para o calendário, olhe para o seu uso, para o custo do carro atual e para o quanto você pode comprometer por mês.',
    category: 'Planejamento',
    publishedAt: '2026-11-18',
    readingMinutes: 6,
    cover: 'timing',
    cta: {
      title: 'Quer ver as opções que cabem no seu plano?',
      text: 'Filtre o estoque pela faixa de preço e compare modelos com calma.',
      href: '/estoque?ordem=menor-preco',
      label: 'Ver estoque por preço',
    },
    body: [
      {
        type: 'p',
        text: 'A virada do ano costuma trazer a mesma dúvida: trocar de carro agora ou deixar para depois. Não existe resposta única, porque o melhor momento depende menos do calendário e mais da sua situação. A boa notícia é que dá para decidir com segurança analisando alguns pontos objetivos.',
      },
      { type: 'h2', text: 'Comece pela necessidade, não pela data' },
      {
        type: 'p',
        text: 'Pergunte a si mesmo o que mudou desde que você comprou o carro atual. A família cresceu? Você passou a rodar mais na estrada? Começou a trabalhar de casa e quase não usa o veículo? Quando o carro já não atende à rotina, adiar a troca costuma custar mais em desconforto e em gastos do que a diferença de esperar alguns meses.',
      },
      {
        type: 'p',
        text: 'Por outro lado, se o carro cumpre bem o papel e está em dia, a troca pode ser planejada sem pressa. Nesse caso, esperar faz sentido se você usar o tempo para juntar uma entrada maior ou para pesquisar com mais calma.',
      },
      { type: 'h2', text: 'Coloque o orçamento no papel' },
      {
        type: 'p',
        text: 'O valor do carro é só uma parte da conta. Antes de decidir, some os custos fixos do veículo que você pretende comprar e veja se eles cabem no orçamento mensal sem aperto.',
      },
      {
        type: 'ul',
        items: [
          'Parcela do financiamento ou valor que sairá da reserva.',
          'Seguro, que pode variar bastante entre modelos parecidos.',
          'IPVA e licenciamento anuais.',
          'Combustível, considerando a sua quilometragem real.',
          'Revisões e itens de desgaste, como pneus, freios e bateria.',
        ],
      },
      {
        type: 'callout',
        text: 'Uma regra prática: a soma dos custos do carro não deve comprometer a sua reserva de emergência. Se para trocar agora você precisaria zerar essa reserva, talvez valha esperar.',
      },
      { type: 'h2', text: 'Avalie o custo de manter o carro atual' },
      {
        type: 'p',
        text: 'Às vezes, a decisão está no próprio carro. Se ele está perto de uma revisão cara, precisa de pneus novos ou começou a apresentar problemas que se repetem, esses gastos entram na comparação. Manter um carro que exige manutenção frequente pode sair mais caro do que antecipar a troca.',
      },
      {
        type: 'p',
        text: 'Também vale lembrar que um carro bem conservado, com revisões comprovadas e documentação em ordem, tende a ser mais bem avaliado na hora de entrar como parte do pagamento. Organizar notas de manutenção e o manual antes de negociar ajuda nessa avaliação.',
      },
      { type: 'h2', text: 'Fique atento ao IPVA e à virada do ano-modelo' },
      {
        type: 'p',
        text: 'Duas questões costumam pesar nas trocas de fim de ano. A primeira é o IPVA: o imposto é cobrado anualmente e, na negociação de um seminovo, vale combinar com clareza quem fica responsável pelo valor do ano seguinte e se os débitos atuais estão quitados.',
      },
      {
        type: 'p',
        text: 'A segunda é o ano-modelo. Com a chegada do novo ano, muita gente passa a enxergar o carro como "um ano mais velho", mesmo sem nenhuma mudança real no veículo. Isso pode influenciar tanto o valor do seu carro na troca quanto o do carro que você vai comprar. O mais importante é comparar veículos equivalentes e olhar o conjunto: estado, quilometragem e histórico.',
      },
      { type: 'h2', text: 'Condições de mercado: o que observar' },
      {
        type: 'p',
        text: 'Taxas de financiamento, oferta de modelos e valores de referência mudam ao longo do tempo, e ninguém consegue prever com precisão como estarão daqui a alguns meses. Em vez de tentar acertar o momento perfeito, foque no que você controla:',
      },
      {
        type: 'ul',
        items: [
          'Simule o financiamento com prazos diferentes e compare o custo total, não só a parcela.',
          'Consulte o valor de referência do seu carro e do carro desejado na tabela FIPE.',
          'Compare veículos parecidos em estado e quilometragem antes de fechar.',
          'Leve em conta que um bom carro disponível hoje pode não estar disponível depois.',
        ],
      },
      { type: 'h2', text: 'Então, trocar agora ou esperar?' },
      {
        type: 'p',
        text: 'Trocar agora tende a fazer sentido quando o carro atual não atende mais à sua rotina, quando a manutenção começou a pesar ou quando você encontrou um veículo que se encaixa no orçamento com folga. Esperar é uma boa escolha quando o carro atual está em ordem e alguns meses a mais vão permitir uma entrada maior ou uma compra mais tranquila.',
      },
      {
        type: 'p',
        text: 'Se quiser começar a pesquisa, você pode [conferir o estoque completo](/estoque) ou ler também [o que verificar antes de comprar um seminovo](/blog/o-que-verificar-antes-de-comprar-carro-seminovo).',
      },
    ],
  },
  {
    slug: 'o-que-verificar-antes-de-comprar-carro-seminovo',
    title: 'O que verificar antes de comprar um carro seminovo?',
    description:
      'Guia prático com os pontos de documentação, histórico, conservação e manutenção que você deve conferir antes de fechar a compra de um seminovo.',
    excerpt:
      'Documentação, histórico, estado de conservação e manutenção: um roteiro simples para comprar com mais segurança.',
    category: 'Guia de compra',
    publishedAt: '2026-11-18',
    readingMinutes: 7,
    cover: 'checklist',
    cta: {
      title: 'Encontrou um carro que chamou sua atenção?',
      text: 'Fale com a equipe da Everest e tire suas dúvidas sobre o veículo antes de visitar a loja.',
      href: '/estoque',
      label: 'Ver veículos disponíveis',
    },
    body: [
      {
        type: 'p',
        text: 'Comprar um seminovo é uma ótima forma de ter um carro melhor pelo mesmo investimento. Para que a compra seja tranquila, vale seguir um roteiro de verificação. Ele não precisa ser complicado, mas precisa ser feito com atenção.',
      },
      { type: 'h2', text: '1. Documentação' },
      {
        type: 'p',
        text: 'Comece pelo que está no papel. Documentação em ordem evita dor de cabeça na transferência e protege você de problemas que não aparecem na hora do test drive.',
      },
      {
        type: 'ul',
        items: [
          'Confira o CRLV (documento do veículo) e se os dados batem com o carro: placa, chassi, cor e ano.',
          'Consulte no Detran a existência de débitos de IPVA, licenciamento e multas.',
          'Verifique se há restrições, como alienação fiduciária (financiamento ainda ativo) ou bloqueios judiciais.',
          'Confirme que o número do chassi gravado no carro corresponde ao do documento.',
        ],
      },
      { type: 'h2', text: '2. Histórico do veículo' },
      {
        type: 'p',
        text: 'O histórico conta muito sobre como o carro foi usado. Pergunte quantos donos ele teve, se tem registro de leilão ou sinistro e se passou por alguma recuperação estrutural.',
      },
      {
        type: 'p',
        text: 'Um laudo cautelar feito por empresa especializada ajuda a identificar sinais de batidas mais graves, adulterações e registros de leilão. Também vale consultar no site do fabricante se o modelo teve algum chamado de recall e se ele foi atendido.',
      },
      {
        type: 'callout',
        text: 'Carros com registro de leilão ou apontamentos no documento não são necessariamente ruins, mas a informação precisa ser clara antes da compra, porque ela afeta o valor, o seguro e a revenda.',
      },
      { type: 'h2', text: '3. Estado de conservação' },
      {
        type: 'p',
        text: 'Olhe o carro com luz natural e sem pressa. Detalhes de acabamento dizem muito sobre o cuidado do dono anterior.',
      },
      {
        type: 'ul',
        items: [
          'Lataria e pintura: diferenças de tom entre peças, ondulações e frestas desalinhadas podem indicar reparos.',
          'Pneus: desgaste irregular pode sinalizar problema de alinhamento ou de suspensão. Confira também o estepe.',
          'Interior: bancos, volante e pedais com desgaste muito acima do esperado para a quilometragem merecem atenção.',
          'Vidros e faróis: trincas, umidade interna e etiquetas de vidros diferentes entre si.',
          'Itens elétricos: teste ar-condicionado, vidros, travas, retrovisores, multimídia e luzes do painel.',
        ],
      },
      { type: 'h2', text: '4. Manutenção' },
      {
        type: 'p',
        text: 'Peça o manual do proprietário e os comprovantes de revisão. Um carro com revisões feitas nos intervalos recomendados pelo fabricante tende a dar menos surpresas. Se o registro não estiver completo, pergunte quais serviços foram feitos recentemente: troca de óleo e filtros, correia dentada (quando houver), fluido de freio e bateria.',
      },
      {
        type: 'p',
        text: 'Também é importante saber se há chave reserva. Repor uma chave codificada pode ser caro em alguns modelos.',
      },
      { type: 'h2', text: '5. Test drive e avaliação' },
      {
        type: 'p',
        text: 'Dirija o carro em situações parecidas com a sua rotina. Preste atenção em ruídos na suspensão, vibrações no volante, trocas de marcha e na resposta dos freios. Ligue o motor a frio, se possível, e observe se há fumaça ou barulhos estranhos.',
      },
      {
        type: 'p',
        text: 'Se tiver dúvidas sobre algum ponto mecânico, levar o carro a um mecânico de confiança antes de fechar é um investimento pequeno perto do valor da compra.',
      },
      { type: 'h2', text: 'Resumo rápido' },
      {
        type: 'ol',
        items: [
          'Documento e débitos em ordem, sem restrições.',
          'Histórico claro, com laudo cautelar quando possível.',
          'Conservação compatível com o ano e a quilometragem.',
          'Manutenção comprovada e manual em mãos.',
          'Test drive na sua rotina e avaliação de confiança.',
        ],
      },
      {
        type: 'p',
        text: 'Com esse roteiro em mãos, fica mais fácil comparar opções. Você pode [explorar o estoque da Everest](/estoque) e, se estiver em dúvida sobre o tipo de câmbio, leia [carro automático ou manual: qual faz mais sentido para você](/blog/carro-automatico-ou-manual).',
      },
    ],
  },
  {
    slug: 'carro-automatico-ou-manual',
    title: 'Carro automático ou manual: qual faz mais sentido para você?',
    description:
      'Comparação entre câmbio automático e manual considerando rotina, conforto, manutenção e perfil de uso, para ajudar na escolha do seu próximo carro.',
    excerpt:
      'Trânsito, estrada, conforto e manutenção: entenda as diferenças e veja qual tipo de câmbio combina com a sua rotina.',
    category: 'Comparativo',
    publishedAt: '2026-11-18',
    readingMinutes: 6,
    cover: 'gearbox',
    cta: {
      title: 'Já sabe qual câmbio prefere?',
      text: 'Use o filtro de câmbio no estoque para ver apenas as opções que combinam com você.',
      href: '/estoque?cambio=automatico',
      label: 'Ver carros automáticos',
    },
    body: [
      {
        type: 'p',
        text: 'A escolha entre câmbio automático e manual deixou de ser só uma questão de preço. Hoje há opções dos dois tipos em praticamente todas as categorias, e a decisão passa principalmente pela forma como você usa o carro.',
      },
      { type: 'h2', text: 'Os tipos de câmbio mais comuns' },
      {
        type: 'p',
        text: 'Quando se fala em "automático", na prática existem algumas tecnologias diferentes. Conhecer cada uma ajuda a entender o comportamento do carro no dia a dia.',
      },
      {
        type: 'ul',
        items: [
          'Manual: o motorista troca as marchas pela alavanca e controla a embreagem com o pedal.',
          'Automático convencional: usa conversor de torque e faz as trocas sozinho, com funcionamento suave.',
          'CVT: não tem marchas fixas, varia a relação de forma contínua e costuma ser bem suave no trânsito.',
          'Automatizado: é um câmbio manual com embreagem acionada por um sistema eletrônico. Pode ter trocas mais perceptíveis.',
          'Dupla embreagem: trocas rápidas, comum em versões com proposta mais esportiva.',
        ],
      },
      { type: 'h2', text: 'Rotina: onde você mais dirige?' },
      {
        type: 'p',
        text: 'Para quem enfrenta trânsito diariamente, o automático faz muita diferença. Sem precisar acionar a embreagem a cada parada, a condução fica menos cansativa, principalmente em subidas e congestionamentos.',
      },
      {
        type: 'p',
        text: 'Quem roda mais em estrada ou em cidades com trânsito leve sente menos essa diferença. Nesse caso, o manual continua sendo uma escolha bastante coerente, especialmente para quem gosta de ter controle total sobre as trocas.',
      },
      { type: 'h2', text: 'Conforto e facilidade' },
      {
        type: 'p',
        text: 'O automático é mais simples de conduzir e costuma agradar quem divide o carro com outras pessoas da família, inclusive motoristas com menos experiência. Manobras em garagens e rampas também ficam mais fáceis.',
      },
      {
        type: 'p',
        text: 'O manual, por sua vez, oferece uma relação mais direta com o carro. Há quem prefira justamente por isso, e há quem já esteja tão acostumado que não sente qualquer incômodo.',
      },
      { type: 'h2', text: 'Manutenção' },
      {
        type: 'p',
        text: 'Os dois tipos exigem cuidados, mas de formas diferentes. No manual, o principal item de desgaste é o conjunto de embreagem, cuja durabilidade depende muito do jeito de dirigir. Nos automáticos, é importante seguir o que o manual do fabricante determina sobre o fluido do câmbio e as revisões.',
      },
      {
        type: 'callout',
        text: 'Ao avaliar um seminovo automático, pergunte sobre o histórico de manutenção do câmbio e preste atenção, no test drive, a trancos, demora nas trocas ou ruídos. Em um manual, observe se a embreagem patina ou se o pedal está muito alto ou duro.',
      },
      { type: 'h2', text: 'Consumo e valor' },
      {
        type: 'p',
        text: 'O consumo varia muito de modelo para modelo, e não dá para dizer que um tipo de câmbio é sempre mais econômico. Vale comparar os dados do próprio modelo que você está considerando. Em relação ao preço, versões automáticas costumam custar mais do que as manuais equivalentes, e essa diferença também aparece na revenda.',
      },
      { type: 'h2', text: 'Qual escolher?' },
      {
        type: 'ul',
        items: [
          'Trânsito pesado no dia a dia: o automático tende a ser a escolha mais confortável.',
          'Uso misto ou mais estrada: os dois atendem bem, e a decisão pode ser pelo preço ou pela preferência.',
          'Orçamento mais justo: o manual permite, em geral, chegar a um carro mais novo ou mais completo pelo mesmo valor.',
          'Carro compartilhado na família: o automático facilita a vida de todos.',
        ],
      },
      {
        type: 'p',
        text: 'No fim, o melhor câmbio é o que combina com a sua rotina e com o seu bolso. No estoque da Everest você pode filtrar por [carros automáticos](/estoque?cambio=automatico) ou [carros manuais](/estoque?cambio=manual) e comparar as opções. Se ainda está decidindo o momento da compra, veja também [se vale trocar de carro agora ou esperar 2027](/blog/trocar-de-carro-agora-ou-esperar-2027).',
      },
    ],
  },
];

export function getArticle(slug: string) {
  return articles.find((a) => a.slug === slug) ?? null;
}
