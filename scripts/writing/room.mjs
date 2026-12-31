import { t } from './t.mjs';

// Nota en forma de conversación: tesis, antítesis, respuesta, síntesis y abierto.
// El tablero de la tesis vuelve en la antítesis y en la síntesis, cambiado.
export default {
  slug: 'room',
  status: 'published',
  date: '2026-12-28',
  topic: t('AI and digital product', 'IA y producto digital'),
  related: [{ file: 'case-42ds.html', name: '42DS' }, { file: 'case-syx.html', name: 'SYX' }, { file: 'case-poetica.html', name: 'POETICA' }],
  title: t('Documenting gives me room to create', 'Documentar me deja sitio para crear'),
  search: t('How AI changed my digital product work', 'Cómo cambió la IA mi trabajo en producto'),
  description: t('I avoided documentation to protect the creative part of my work. AI made me change my mind. A thesis, its objections and where I ended up.', 'Evitaba documentar para proteger la parte creativa de mi trabajo. La IA me hizo cambiar de idea. Una tesis, sus objeciones y dónde acabé.'),
  lede: t('I was quite sure of one thing: AI had not transformed work in digital product, it had only exposed how it was. I asked an AI to argue against me. I came out of it thinking something else.', 'Estaba bastante seguro de una cosa: la IA no había transformado el trabajo en producto digital, solo había destapado cómo estaba. Le pedí a una IA que me llevara la contraria. Salí de la conversación pensando otra cosa.'),
  summary: t('A thesis about AI and work, the objections that broke it and the idea that was left.', 'Una tesis sobre la IA y el trabajo, las objeciones que la rompieron y la idea que quedó.'),
  cover: {
    nodes: [
      { id: 'avoid', art: 'guide', kind: 'ghost', shape: 'doc', text: t('What I avoided', 'Lo que evitaba') },
      { id: 'write', art: 'file', text: t('I write it down', 'Lo dejo escrito') },
      { id: 'room', art: 'new', kind: 'go', text: t('Room to create', 'Sitio para crear') },
    ],
    edges: [['avoid', 'write'], ['write', 'room']],
  },
  pills: [
    {
      id: 'thesis',
      kicker: t('Thesis', 'Tesis'),
      lines: [
        t('AI has not transformed the work.', 'La IA no ha transformado el trabajo.'),
        t('It has exposed it.', 'Lo ha destapado.'),
        t('Or so I thought.', 'O eso pensaba yo.'),
      ],
      figure: {
        type: 'board', id: 'room-thesis', direction: 'down',
        name: t('The idea I started with', 'La idea con la que empecé'),
        nodes: [
          { id: 'ai', art: 'agent', text: t('AI arrives', 'Llega la IA') },
          { id: 'order', art: 'layers', kind: 'go', text: t('It speeds up', 'Acelera') },
          { id: 'mess', art: 'search', text: t('The mess shows', 'El desorden se ve') },
        ],
        edges: [['ai', 'order', t('with order', 'con orden')], ['ai', 'mess', t('without it', 'sin él')]],
      },
      caption: t('My starting point, in December 2026.', 'Mi punto de partida, en diciembre de 2026.'),
      text: t('I pictured two teams. One has its house in order, and with AI it flies. The other has been putting it off for years, and with AI the mess comes out sooner and everybody sees it.', 'Me imaginaba dos equipos. Uno tiene la casa ordenada y con la IA vuela. El otro lleva años dejándolo para luego, y con la IA el desorden sale antes y lo ve todo el mundo.'),
      tryIt: t('Write your opinion about AI in one sentence that someone could deny.', 'Escribe tu opinión sobre la IA en una frase que alguien pueda negar.'),
    },
    {
      id: 'antithesis',
      kicker: t('Antithesis', 'Antítesis'),
      lines: [
        t('Order was not enough.', 'El orden no bastaba.'),
        t('The mess was not hidden.', 'El desorden no estaba oculto.'),
        t('I was leaving it for later.', 'Yo lo dejaba para luego.'),
      ],
      figure: {
        type: 'board', id: 'room-antithesis', direction: 'down',
        name: t('The same idea, with its two faults', 'La misma idea, con sus dos fallos'),
        nodes: [
          { id: 'ai', art: 'agent', text: t('AI arrives', 'Llega la IA') },
          { id: 'order', art: 'stop', kind: 'ghost', text: t('13 of 18 tasks failed', '13 de 18 tareas suspendidas') },
          { id: 'mess', art: 'person', kind: 'ghost', text: t('I already knew', 'Yo ya lo sabía') },
        ],
        edges: [['ai', 'order', t('with order', 'con orden'), 'weak'], ['ai', 'mess', t('without it', 'sin él'), 'weak']],
      },
      caption: t('Eighteen tasks given to AI agents in <a href="case-syx.html">SYX</a>, my design system, on 1 October 2026. Four of the thirteen failures had an invented token.', 'Dieciocho tareas encargadas a agentes de IA en <a href="case-syx.html">SYX</a>, mi design system, el 1 de octubre de 2026. Cuatro de los trece suspensos tenían un token inventado.'),
      text: t('SYX had its house in order and the agents still failed. The other half was about me. For a long time I kept documentation at a distance: I looked after the creative and visual part, which is why I chose this job, and left the rest for later. I knew it was there.', 'SYX tenía la casa ordenada y los agentes fallaron igual. La otra mitad iba por mí. Durante mucho tiempo mantuve la documentación a distancia: cuidaba la parte creativa y visual, que es por la que elegí este oficio, y dejaba lo demás para luego. Sabía que estaba ahí.'),
      tryIt: t('Ask an AI for the best objection to your idea, not for its opinion.', 'Pide a una IA la mejor objeción a tu idea, no su opinión.'),
    },
    {
      id: 'answer',
      kicker: t('Answer', 'Respuesta'),
      lines: [
        t('Now I do document.', 'Ahora sí documento.'),
        t('It lets me breathe.', 'Me deja respirar.'),
        t('It also lets more work in.', 'También deja entrar más trabajo.'),
      ],
      figure: {
        type: 'board', id: 'room-answer', direction: 'down',
        name: t('What happens when I write it down', 'Qué pasa cuando lo dejo escrito'),
        nodes: [
          { id: 'write', art: 'guide', shape: 'doc', text: t('I write it down', 'Lo dejo escrito') },
          { id: 'head', art: 'person', text: t('I stop carrying it in my head', 'Dejo de llevarlo en la cabeza') },
          { id: 'air', art: 'new', kind: 'go', text: t('I breathe', 'Respiro') },
          { id: 'load', art: 'components', shape: 'stack', text: t('More work fits', 'Cabe más trabajo') },
        ],
        edges: [['write', 'head'], ['head', 'air'], ['head', 'load']],
      },
      caption: t('SYX holds 323 Markdown documents. Counted in its repository on 28 December 2026.', 'SYX tiene 323 documentos Markdown. Contados en su repositorio el 28 de diciembre de 2026.'),
      text: t('Documenting saves time and helps the rest of the team know what I know. That was true before AI too, and it did not convince me then. What changed is how much there is to do. I still have plenty of work, but I no longer have to carry all of it in my head. That is what I call breathing.', 'Documentar ahorra tiempo y ayuda a que el resto del equipo sepa lo que yo sé. Antes de la IA también era verdad, y entonces no me convenció. Lo que ha cambiado es la cantidad de cosas que hay que hacer. Sigo teniendo mucho trabajo, pero ya no tengo que llevarlo todo en la cabeza. A eso lo llamo respirar.'),
      tryIt: t('Write down today the thing you have explained twice this week.', 'Deja escrito hoy lo que has explicado dos veces esta semana.'),
    },
    {
      id: 'synthesis',
      kicker: t('Synthesis', 'Síntesis'),
      lines: [
        t('AI did transform my work.', 'La IA sí transformó mi trabajo.'),
        t('I can no longer afford the mess.', 'Ya no puedo permitirme el desorden.'),
        t('What I avoided gives me room.', 'Lo que evitaba me deja sitio.'),
      ],
      figure: {
        type: 'board', id: 'room-synthesis', direction: 'down',
        name: t('The idea I ended up with', 'La idea con la que acabé'),
        nodes: [
          { id: 'ai', art: 'agent', text: t('AI arrives', 'Llega la IA') },
          { id: 'volume', art: 'components', shape: 'stack', text: t('The volume grows', 'Crece el volumen') },
          { id: 'write', art: 'guide', shape: 'doc', text: t('I write it down', 'Lo dejo escrito') },
          { id: 'room', art: 'new', kind: 'key', text: t('Room to create', 'Sitio para crear') },
        ],
        edges: [['ai', 'volume'], ['volume', 'write'], ['write', 'room']],
      },
      caption: t('The first drawing had two exits. This one has a path.', 'El primer dibujo tenía dos salidas. Este, un solo camino.'),
      text: t('I notice it in <a href="case-42ds.html#ai-operable-title">42DS</a>, the design system I work on with a small team. It has its documentation, its automations and its prompts written down. When an idea comes up, I can turn it into a proof of concept much sooner, and a more solid one. I try more ideas, and trying ideas is the part I was protecting.', 'Lo noto en <a href="case-42ds.html#ai-operable-title">42DS</a>, el design system en el que trabajo con un equipo pequeño. Tiene escritas su documentación, sus automatizaciones y sus prompts. Cuando surge una idea, puedo convertirla en una prueba de concepto mucho antes, y más sólida. Pruebo más ideas, y probar ideas es justo la parte que yo quería proteger.'),
      tryIt: t('Look at the task you always put off and write down what it would free you from.', 'Mira la tarea que siempre aplazas y apunta qué te quitarías de encima.'),
    },
    {
      id: 'open',
      kicker: t('Open', 'Abierto'),
      lines: [
        t('The room is there.', 'El sitio está ahí.'),
        t('Work wants it too.', 'El trabajo también lo quiere.'),
        t('Someone has to decide what fills it.', 'Hay que decidir con qué se llena.'),
      ],
      figure: {
        type: 'board', id: 'room-open', direction: 'down',
        name: t('What I have not solved', 'Lo que no he resuelto'),
        nodes: [
          { id: 'room', art: 'new', text: t('Room to create', 'Sitio para crear') },
          { id: 'who', shape: 'diamond', text: t('Who fills it?', '¿Quién lo llena?') },
          { id: 'me', art: 'person', kind: 'go', text: t('I create', 'Creo') },
          { id: 'tasks', art: 'loop', kind: 'ghost', text: t('More tasks come in', 'Entran más tareas') },
        ],
        edges: [['room', 'who'], ['who', 'me', t('I do', 'yo')], ['who', 'tasks', t('the volume', 'el volumen')]],
      },
      caption: t('Where we left the conversation.', 'Donde dejamos la conversación.'),
      text: t('On my own projects I decide when to stop, and I do not always get it right. In a team it is not only up to me. I am still thinking about that one.', 'En mis proyectos decido yo cuándo parar, y no siempre acierto. En un equipo no depende solo de mí. A eso todavía le estoy dando vueltas.'),
      tryIt: t('Before you save time on a task, decide what you will use it for.', 'Antes de ahorrar tiempo en una tarea, decide para qué lo vas a usar.'),
    },
  ],
  closing: t('I avoided documentation so that I could create. Now it is what gives me room to do it.', 'Evitaba documentar para poder crear. Ahora es lo que me deja sitio para hacerlo.'),
  credit: t('This note comes from a conversation with an AI, Claude. The thesis and the answers are mine. Claude raised the objections, proposed the synthesis, which I accepted, and helped to write the text.', 'Esta nota sale de una conversación con una IA, Claude. La tesis y las respuestas son mías. Claude puso las objeciones, propuso la síntesis, que yo acepté, y ayudó a escribir el texto.'),
};
