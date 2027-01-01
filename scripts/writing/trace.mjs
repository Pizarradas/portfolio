import { t } from './t.mjs';

// Nota en forma de conversación (01/01/2027): tesis de José Luis, objeciones y fuentes
// de la IA. Material: Claude outputs/investigacion-nota-2027-trazabilidad.md.
// Las fuentes se enlazan a la primaria en los pies de los dos idiomas.
export default {
  slug: 'trace',
  status: 'published',
  date: '2027-01-01',
  topic: t('AI and digital product', 'IA y producto digital'),
  related: [{ file: 'case-42ds.html', name: '42DS' }],
  title: t('AI does the work. What gets checked is how it was done', 'La IA hace el trabajo. Lo que se comprueba es cómo se hizo'),
  search: t('AI, traceability and transparency', 'IA, trazabilidad y transparencia'),
  description: t('I thought AI would make traceability and transparency key in digital products. The sources held up half of it. What is left, with its data.', 'Creía que la IA haría clave la trazabilidad y la transparencia en producto digital. Las fuentes sostienen la mitad. Lo que queda, con sus datos.'),
  lede: t('I was sure AI would make traceability and transparency key in digital products. I asked an AI to argue against me, with sources. Half of my idea held up.', 'Estaba seguro de que la IA haría clave la trazabilidad y la transparencia en los productos digitales. Le pedí a una IA que me llevara la contraria, con fuentes. Aguantó la mitad de la idea.'),
  summary: t('A thesis about AI and traceability, the data against it and the idea that was left.', 'Una tesis sobre la IA y la trazabilidad, los datos en contra y la idea que quedó.'),
  cover: {
    nodes: [
      { id: 'make', art: 'agent', text: t('AI makes it', 'La IA lo hace') },
      { id: 'trace', art: 'file', shape: 'doc', text: t('A trace remains', 'Queda una traza') },
      { id: 'ask', art: 'person', kind: 'go', text: t('Someone asks how', 'Alguien pregunta cómo') },
    ],
    edges: [['make', 'trace'], ['trace', 'ask']],
  },
  pills: [
    {
      id: 'thesis',
      kicker: t('Thesis', 'Tesis'),
      lines: [
        t('AI makes more and more things.', 'La IA hace cada vez más cosas.'),
        t('Someone will want to know where they come from.', 'Alguien querrá saber de dónde salen.'),
        t('Traceability will be key.', 'La trazabilidad será clave.'),
      ],
      figure: {
        type: 'board', id: 'trace-thesis', direction: 'down',
        name: t('The idea I started with', 'La idea con la que empecé'),
        nodes: [
          { id: 'ai', art: 'agent', text: t('AI arrives', 'Llega la IA') },
          { id: 'from', art: 'file', text: t('Where it comes from', 'De dónde sale') },
          { id: 'how', art: 'search', text: t('How it was made', 'Cómo se hizo') },
          { id: 'key', art: 'gauge', text: t('It becomes key', 'Se vuelve clave') },
        ],
        edges: [['ai', 'from', t('traceability', 'trazabilidad')], ['ai', 'how', t('transparency', 'transparencia')], ['from', 'key'], ['how', 'key']],
      },
      caption: t('The EU <a href="https://digital-strategy.ec.europa.eu/en/policies/code-practice-ai-generated-content">AI Act transparency rules</a> apply from 2 August 2026. Under the <a href="https://digital-strategy.ec.europa.eu/en/policies/cra-reporting">Cyber Resilience Act</a>, manufacturers must report exploited vulnerabilities from 11 September 2026 and keep a list of software components from 11 December 2027.', 'Las <a href="https://digital-strategy.ec.europa.eu/en/policies/code-practice-ai-generated-content">normas de transparencia de la Ley de IA</a> se aplican desde el 2 de agosto de 2026. Con la <a href="https://digital-strategy.ec.europa.eu/en/policies/cra-reporting">Cyber Resilience Act</a>, quien fabrica tiene que avisar de las vulnerabilidades explotadas desde el 11 de septiembre de 2026 y tener la lista de componentes de su software desde el 11 de diciembre de 2027.'),
      text: t('I thought that if a machine can make almost anything, where a product comes from and how it was made would matter as much as the product.', 'Pensaba que, si una máquina puede hacer casi cualquier cosa, de dónde sale un producto y cómo se hizo importarían tanto como el producto.'),
      tryIt: t('Pick something your team shipped this month and write down where each part came from.', 'Elige algo que tu equipo entregó este mes y apunta de dónde salió cada parte.'),
    },
    {
      id: 'antithesis',
      kicker: t('Antithesis', 'Antítesis'),
      lines: [
        t('Transparency did not spread on its own.', 'La transparencia no se extendió sola.'),
        t('AI companies disclosed less in 2025.', 'Las empresas de IA contaron menos en 2025.'),
        t('Saying “AI” lowers the wish to buy.', 'Decir «IA» baja las ganas de comprar.'),
      ],
      figure: {
        type: 'board', id: 'trace-antithesis', direction: 'down',
        name: t('The same idea, with its two faults', 'La misma idea, con sus dos fallos'),
        nodes: [
          { id: 'ai', art: 'agent', text: t('AI arrives', 'Llega la IA') },
          { id: 'from', art: 'stop', kind: 'ghost', text: t('From 58 to 41 in transparency', 'De 58 a 41 en transparencia') },
          { id: 'how', art: 'stop', kind: 'ghost', text: t('Saying AI lowers purchase intent', 'Decir IA baja la intención de compra') },
          { id: 'key', art: 'gauge', text: t('It becomes key', 'Se vuelve clave') },
        ],
        edges: [['ai', 'from', t('traceability', 'trazabilidad')], ['ai', 'how', t('transparency', 'transparencia')], ['from', 'key', '', 'weak'], ['how', 'key', '', 'weak']],
      },
      caption: t('The average score of the big AI developers in the <a href="https://crfm.stanford.edu/fmti/December-2025">Foundation Model Transparency Index</a>, by Stanford and three other universities: 58 in 2024, 40.7 in 2025, with updated indicators. The drop in purchase intent comes from <a href="https://news.wsu.edu/press-release/2024/07/30/using-the-term-artificial-intelligence-in-product-descriptions-reduces-purchase-intentions/">experiments with over 1,000 US adults</a> in 2024.', 'La nota media de las grandes desarrolladoras de IA en el <a href="https://crfm.stanford.edu/fmti/December-2025">Foundation Model Transparency Index</a>, de Stanford y otras tres universidades: 58 en 2024 y 40,7 en 2025, con los indicadores actualizados. La caída de la intención de compra sale de <a href="https://news.wsu.edu/press-release/2024/07/30/using-the-term-artificial-intelligence-in-product-descriptions-reduces-purchase-intentions/">experimentos con más de 1.000 adultos de EE. UU.</a> en 2024.'),
      text: t('What they told least about was training data, compute and environmental impact. In a product description, the words “artificial intelligence” made people less willing to buy. In Europe, marking generated content moves forward because a law sets a date.', 'De lo que menos contaron fue de los datos de entrenamiento, la computación y el impacto ambiental. En la ficha de un producto, las palabras «inteligencia artificial» quitaron ganas de comprar. En Europa, el marcado del contenido generado avanza porque una ley le pone fecha.'),
      tryIt: t('Find the last thing your product discloses only because a rule forces it.', 'Busca lo último que tu producto cuenta solo porque una norma le obliga.'),
    },
    {
      id: 'answer',
      kicker: t('Answer', 'Respuesta'),
      lines: [
        t('Transparency does not sell on its own.', 'La transparencia no vende sola.'),
        t('A machine has to check before it uses anything.', 'Una máquina tiene que comprobar antes de usar algo.'),
        t('For that it needs a trace.', 'Para eso necesita una traza.'),
      ],
      figure: {
        type: 'board', id: 'trace-answer', direction: 'down',
        name: t('When the one who buys is a machine', 'Cuando quien compra es una máquina'),
        nodes: [
          { id: 'buy', art: 'agent', text: t('An agent buys for you', 'Un agente compra por ti') },
          { id: 'sign', art: 'lock', text: t('Each step is signed', 'Cada paso va firmado') },
          { id: 'check', art: 'search', kind: 'go', text: t('The bank or the shop checks it', 'El banco o la tienda lo comprueban') },
        ],
        edges: [['buy', 'sign'], ['sign', 'check']],
      },
      caption: t('In <a href="https://cloud.google.com/blog/products/ai-machine-learning/announcing-agents-to-payments-ap2-protocol/">AP2</a>, the payments protocol Google presented in September 2025, an agent pays with signed mandates: intent, cart and payment. And 53% of 5,023 US adults are not confident they can tell what AI made (<a href="https://www.pewresearch.org/science/2025/09/17/how-americans-view-ai-and-its-impact-on-people-and-society/">Pew Research Center</a>, June 2025).', 'En <a href="https://cloud.google.com/blog/products/ai-machine-learning/announcing-agents-to-payments-ap2-protocol/">AP2</a>, el protocolo de pagos que Google presentó en septiembre de 2025, un agente paga con mandatos firmados: intención, carrito y pago. Y el 53\u00a0% de 5.023 adultos de EE. UU. no se ve capaz de distinguir lo que hizo una IA (<a href="https://www.pewresearch.org/science/2025/09/17/how-americans-view-ai-and-its-impact-on-people-and-society/">Pew Research Center</a>, junio de 2025).'),
      text: t('I concede that. I keep the other half. When a machine buys, publishes or installs something, it needs a trace it can verify, like the signed mandates of AP2. More than half of Pew’s respondents are not confident they can tell, so I think they will need that trace too.', 'Eso lo concedo. Me quedo con la otra mitad. Cuando una máquina compra, publica o instala algo, necesita una traza que pueda verificar, como los mandatos firmados de AP2. Más de la mitad de los encuestados por Pew no se ve capaz de distinguirlo, así que creo que también necesitarán esa traza.'),
      tryIt: t('Write down what a machine would need to check your last delivery without asking you.', 'Apunta qué necesitaría una máquina para comprobar tu última entrega sin preguntarte.'),
    },
    {
      id: 'synthesis',
      kicker: t('Synthesis', 'Síntesis'),
      lines: [
        t('AI does the work.', 'La IA hace el trabajo.'),
        t('What gets checked is how it was done.', 'Lo que se comprueba es cómo se hizo.'),
        t('In products, and in people.', 'En los productos y en las personas.'),
      ],
      figure: {
        type: 'board', id: 'trace-synthesis', direction: 'down',
        name: t('The idea I ended up with', 'La idea con la que acabé'),
        nodes: [
          { id: 'ai', art: 'agent', text: t('AI arrives', 'Llega la IA') },
          { id: 'result', art: 'components', shape: 'stack', text: t('It does the work', 'Hace el trabajo') },
          { id: 'machine', art: 'file', shape: 'doc', text: t('Traceability, for the machine', 'Trazabilidad, para la máquina') },
          { id: 'people', art: 'person', text: t('Transparency, for people', 'Transparencia, para las personas') },
          { id: 'path', art: 'search', kind: 'key', text: t('How it was done gets checked', 'Se comprueba cómo se hizo') },
        ],
        edges: [['ai', 'result'], ['result', 'machine'], ['result', 'people'], ['machine', 'path'], ['people', 'path']],
      },
      caption: t('Disclosing that you used AI lowers trust. Being exposed by someone else lowers it more: <a href="https://news.arizona.edu/news/disclosing-ai-use-can-backfire-research-shows">13 experiments with over 5,000 participants</a> (Schilke and Reimann, 2025).', 'Declarar que has usado IA baja la confianza. Que lo descubra otro la baja más: <a href="https://news.arizona.edu/news/disclosing-ai-use-can-backfire-research-shows">13 experimentos con más de 5.000 participantes</a> (Schilke y Reimann, 2025).'),
      text: t('I see it when companies look at my applications. With <a href="case-42ds.html#business-problem-title">42DS</a>, the technical people often asked which business problems it solved, exactly. The architecture sounded too abstract to them. They wanted concrete cases and how each one had been solved. My two words were not synonyms. Traceability is for the machine that verifies. Transparency is for the people who have to trust you.', 'Lo veo cuando las empresas valoran mis candidaturas. Con <a href="case-42ds.html#business-problem-title">42DS</a>, el personal técnico me preguntaba a menudo qué problemas de negocio resolvía, exactamente. La arquitectura les sonaba demasiado abstracta. Querían casos concretos y cómo se había resuelto cada uno. Mis dos palabras no eran sinónimos. La trazabilidad es para la máquina que verifica. La transparencia, para las personas que tienen que fiarse de ti.'),
      tryIt: t('Take one case from your portfolio and write in one sentence the business problem it solved.', 'Coge un caso de tu portfolio y escribe en una frase qué problema de negocio resolvió.'),
    },
    {
      id: 'open',
      kicker: t('Open', 'Abierto'),
      lines: [
        t('A trace can be made up too.', 'Una traza también se puede fabricar.'),
        t('Then what matters is who signs it.', 'Entonces importa quién la firma.'),
        t('And I do not know what HR checks.', 'Y no sé qué comprueba Recursos Humanos.'),
      ],
      figure: {
        type: 'board', id: 'trace-open', direction: 'down',
        name: t('What I have not solved', 'Lo que no he resuelto'),
        nodes: [
          { id: 'trace', art: 'file', text: t('The trace', 'La traza') },
          { id: 'who', shape: 'diamond', text: t('Who signs it?', '¿Quién la firma?') },
          { id: 'someone', art: 'person', kind: 'go', text: t('Someone who answers for it', 'Alguien que responde') },
          { id: 'other', art: 'agent', kind: 'ghost', text: t('Another machine', 'Otra máquina') },
        ],
        edges: [['trace', 'who'], ['who', 'someone', t('a person', 'una persona')], ['who', 'other', t('nobody', 'nadie')]],
      },
      caption: t('Watermarks can be removed. <a href="https://spectrum.ieee.org/ai-watermark-remover">UnMarker</a>, presented at the IEEE Symposium on Security and Privacy in 2025, strips them from images. Google disputes its success rate against SynthID.', 'Las marcas de agua se pueden quitar. <a href="https://spectrum.ieee.org/ai-watermark-remover">UnMarker</a>, presentado en el IEEE Symposium on Security and Privacy de 2025, las borra de las imágenes. Google discute su tasa de acierto contra SynthID.'),
      text: t('If AI can do the work, it can also make a believable story of how it was made. Then a trace is worth what the person who signs it is worth. Sometimes someone from HR asks too, and I still do not know what they are looking for.', 'Si la IA puede hacer el trabajo, también puede hacer una historia creíble de cómo se hizo. Entonces una traza vale lo que vale quien la firma. A veces también pregunta alguien de Recursos Humanos, y todavía no sé qué busca.'),
      tryIt: t('Before you publish a process, decide who could answer for it.', 'Antes de publicar un proceso, decide quién podría responder por él.'),
    },
  ],
  closing: t('AI does the work. In products and in people, what gets checked is how it was done.', 'La IA hace el trabajo. En los productos y en las personas, lo que se comprueba es cómo se hizo.'),
  credit: t('This note comes from a conversation with an AI, Claude. The thesis, the answers and the example are mine. Claude looked for the sources and scored them, raised the objections, proposed the synthesis, which I accepted, and helped to write the text.', 'Esta nota sale de una conversación con una IA, Claude. La tesis, las respuestas y el ejemplo son míos. Claude buscó las fuentes y las puntuó, puso las objeciones, propuso la síntesis, que yo acepté, y ayudó a escribir el texto.'),
};
