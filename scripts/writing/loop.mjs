import { t } from './t.mjs';

// Nota en forma de conversación: tesis, antítesis, respuesta, síntesis y abierto.
// Nombra a Susana Cabado con su permiso para esta página, confirmado por José Luis
// el 30/12/2026 (BRAND.md §7.6).
export default {
  slug: 'loop',
  status: 'published',
  date: '2026-12-30',
  topic: t('AI and teamwork', 'IA y trabajo en equipo'),
  related: [{ file: 'case-42ds.html', name: '42DS' }],
  title: t('The loop was missing two humans', 'En el bucle faltaban dos humanos'),
  search: t('Will AI still need a human in the loop?', '¿Hará falta un humano si la IA mejora?'),
  description: t('I wondered what a human in the loop is for if AI keeps improving. A change in 42DS gave me an answer I was not looking for.', 'Me preguntaba para qué sirve un humano en el bucle si la IA no deja de mejorar. Un cambio en 42DS me dio una respuesta que no buscaba.'),
  lede: t('People talk about the “human in the loop”: AI does the work and a person checks it. I had a doubt about that. If AI gets better every few months, I could not see what the person was for. And the person was me.', 'Se habla mucho del «human in the loop», el humano en el bucle: la IA hace el trabajo y una persona lo revisa. Yo tenía una duda. Si la IA mejora cada pocos meses, no veía para qué hacía falta esa persona. Y esa persona era yo.'),
  summary: t('A doubt about my own job, and the change in 42DS that I could not settle alone with an AI.', 'Una duda sobre mi propio trabajo y el cambio de 42DS que no pude resolver a solas con una IA.'),
  cover: {
    nodes: [
      { id: 'ai', art: 'agent', text: t('AI', 'La IA') },
      { id: 'me', art: 'person', text: t('Me', 'Yo') },
      { id: 'other', art: 'person', kind: 'go', text: t('Two more people', 'Dos personas más') },
    ],
    edges: [['ai', 'me'], ['me', 'other']],
  },
  pills: [
    {
      id: 'thesis',
      kicker: t('Thesis', 'Tesis'),
      lines: [
        t('AI makes fewer mistakes.', 'La IA falla cada vez menos.'),
        t('One day nobody will need to check.', 'Un día no habrá nada que revisar.'),
        t('Then I am not needed.', 'Entonces sobro yo.'),
      ],
      figure: {
        type: 'board', id: 'loop-thesis', direction: 'down',
        name: t('The loop as I pictured it', 'El bucle como yo lo imaginaba'),
        nodes: [
          { id: 'ai', art: 'agent', text: t('AI does the work', 'La IA hace el trabajo') },
          { id: 'me', art: 'person', kind: 'ghost', text: t('I check it, for now', 'Yo lo reviso, por ahora') },
          { id: 'out', art: 'file', kind: 'go', text: t('It goes live', 'Se publica') },
        ],
        edges: [['ai', 'me'], ['me', 'out']],
      },
      caption: t('My starting point, on 30 December 2026.', 'Mi punto de partida, el 30 de diciembre de 2026.'),
      text: t('I have spent three years on <a href="case-42ds.html">42DS</a>, the design system at Prensa Ibérica. With each new model I feel a bit more pushed aside. Some days I wonder whether a design system will need someone like me once AI does most of it.', 'Llevo tres años en <a href="case-42ds.html">42DS</a>, el design system de Prensa Ibérica. Con cada modelo nuevo me siento un poco más desplazado. Hay días en que me pregunto si un design system necesitará a alguien como yo cuando la IA lo haga casi todo.'),
      tryIt: t('Write down which part of your job is only checking.', 'Apunta qué parte de tu trabajo es solo revisar.'),
    },
    {
      id: 'antithesis',
      kicker: t('Antithesis', 'Antítesis'),
      lines: [
        t('Whoever comes next has help.', 'Quien venga detrás tendrá ayuda.'),
        t('What I know is written down.', 'Lo que sé está escrito.'),
        t('That does not save me either.', 'Eso tampoco me salva.'),
      ],
      figure: {
        type: 'board', id: 'loop-antithesis', direction: 'down',
        name: t('The same loop, without me', 'El mismo bucle, sin mí'),
        nodes: [
          { id: 'docs', art: 'guide', shape: 'doc', text: t('What I wrote down', 'Lo que dejé escrito') },
          { id: 'ai', art: 'agent', text: t('AI reads it', 'La IA lo lee') },
          { id: 'anyone', art: 'person', text: t('Anyone can ask', 'Cualquiera puede pedirlo') },
          { id: 'me', art: 'missing', kind: 'ghost', text: t('My place', 'Mi sitio') },
        ],
        edges: [['docs', 'ai'], ['ai', 'anyone'], ['ai', 'me', null, 'weak']],
      },
      caption: t('In <a href="writing/room.html">the previous note</a> I said that documenting gave me room. It also lets others do without me.', 'En <a href="writing/room.html">la nota anterior</a> decía que documentar me deja sitio. También permite que otros se las arreglen sin mí.'),
      text: t('Whoever sat in my chair tomorrow would find the documentation, the automations and the prompts already there. They would be working with the AI and with my three years. If my value is knowing things that the AI does not, it lasts as long as it takes me to write them down.', 'Quien se sentara mañana en mi silla se encontraría la documentación, las automatizaciones y los prompts ya hechos. Trabajaría con la IA y con mis tres años. Si mi valor es saber cosas que la IA no sabe, dura lo que tarde en escribirlas.'),
      tryIt: t('Ask yourself what a newcomer would get wrong with all your documents at hand.', 'Piensa qué haría mal alguien nuevo con todos tus documentos delante.'),
    },
    {
      id: 'answer',
      kicker: t('Answer', 'Respuesta'),
      lines: [
        t('I had the AI.', 'Tenía la IA.'),
        t('I merged the change.', 'Integré el cambio.'),
        t('Two people had yet to check it.', 'Faltaba que dos personas lo comprobaran.'),
      ],
      figure: {
        type: 'board', id: 'loop-answer', direction: 'down',
        name: t('What each of us brought', 'Lo que ponía cada uno'),
        frames: [
          { name: t('The AI and me', 'La IA y yo'), nodes: ['scale', 'files'] },
          { name: t('Susana', 'Susana'), nodes: ['ads', 'player'] },
        ],
        nodes: [
          { id: 'scale', art: 'layers', text: t('One scale for every layer', 'Una escala para todas las capas') },
          { id: 'files', art: 'components', shape: 'stack', text: t('Our menus and notices', 'Nuestros menús y avisos') },
          { id: 'ads', art: 'button', kind: 'go', text: t('How ads stack up', 'Cómo se apila la publicidad') },
          { id: 'player', art: 'unseen', kind: 'go', text: t('What JW Player adds', 'Lo que añade JW Player') },
        ],
        edges: [['scale', 'files', null, { ends: 'none' }], ['ads', 'player', null, { ends: 'none' }]],
      },
      caption: t('The change was in for forty minutes, on 29 December 2026, according to the 42DS repository.', 'El cambio estuvo dentro cuarenta minutos, el 29 de diciembre de 2026, según el repositorio de 42DS.'),
      text: t('I was changing how 42DS decides what sits on top of what: a menu, a modal, a notice. I merged it and took it out again forty minutes later. Before it became part of 42DS, Susana Cabado, who created the system with me, and another person on the team had to check that everything fitted. Then I talked to Susana. Ads and the video player bring layers of their own, and the scale had to allow for them. She knew how they behave. I did not.', 'Estaba cambiando cómo decide 42DS qué va encima de qué: un menú, un modal, un aviso. Lo integré y lo retiré cuarenta minutos después. Antes de que formara parte de 42DS, Susana Cabado, que creó el sistema conmigo, y otra persona del equipo tenían que comprobar que todo cuadraba. Luego hablé con Susana. La publicidad y el reproductor de vídeo traen sus propias capas, y la escala tenía que contar con ellas. Ella sabía cómo se comportan. Yo no.'),
      tryIt: t('Before a big change, ask who has been burnt by something similar.', 'Antes de un cambio grande, pregunta quién se ha quemado ya con algo parecido.'),
    },
    {
      id: 'synthesis',
      kicker: t('Synthesis', 'Síntesis'),
      lines: [
        t('I was asking about one human.', 'Yo preguntaba por un humano.'),
        t('Two more were missing.', 'Faltaban dos más.'),
        t('My approval was not enough.', 'Mi visto bueno no bastaba.'),
      ],
      figure: {
        type: 'board', id: 'loop-synthesis', direction: 'down',
        name: t('The loop as I see it now', 'El bucle como lo veo ahora'),
        nodes: [
          { id: 'ai', art: 'agent', text: t('AI does the work', 'La IA hace el trabajo') },
          { id: 'me', art: 'person', text: t('I check it', 'Yo lo reviso') },
          { id: 'team', art: 'person', shape: 'stack', text: t('Two others check it', 'Otras dos personas lo comprueban') },
          { id: 'in', art: 'merge', kind: 'key', text: t('It becomes part of 42DS', 'Entra en 42DS') },
        ],
        edges: [['ai', 'me'], ['me', 'team'], ['team', 'in']],
      },
      caption: t('In the first drawing I was the dashed box. Here there are three of us.', 'En el primer dibujo yo era la caja discontinua. Aquí somos tres.'),
      text: t('AI takes me further with what I already know. It does not always warn me about what I do not know. I had pictured the human in the loop as one person watching over a machine. In 42DS it is a few people who know different things, and I am one of them. I bring the decision about what to change and why, and the judgement the AI needs to do it well. The others bring what happens outside my part.', 'La IA me lleva más lejos con lo que ya sé. No siempre me avisa de lo que no sé. Yo me imaginaba al humano del bucle como una persona que vigila a una máquina. En 42DS somos varios, cada uno sabe cosas distintas y yo soy uno de ellos. Yo pongo la decisión de qué cambiar y por qué, y el criterio para que la IA lo haga bien. Los demás, lo que pasa fuera de mi parte.'),
      tryIt: t('Next to each decision, write the name of the person you should ask.', 'Al lado de cada decisión, apunta a quién deberías preguntar.'),
    },
    {
      id: 'open',
      kicker: t('Open', 'Abierto'),
      lines: [
        t('We will write this down too.', 'Esto también lo escribiremos.'),
        t('The AI will read it.', 'La IA lo leerá.'),
        t('I hope we keep talking.', 'Espero que sigamos hablando.'),
      ],
      figure: {
        type: 'board', id: 'loop-open', direction: 'down',
        name: t('The next change', 'El próximo cambio'),
        nodes: [
          { id: 'next', art: 'new', text: t('Another big change', 'Otro cambio grande') },
          { id: 'who', shape: 'diamond', text: t('Who do I ask?', '¿A quién pregunto?') },
          { id: 'ai', art: 'agent', text: t('Only the AI', 'Solo a la IA') },
          { id: 'susana', art: 'person', kind: 'go', text: t('Susana as well', 'También a Susana') },
        ],
        edges: [['next', 'who'], ['who', 'ai', t('faster', 'más rápido')], ['who', 'susana', t('slower', 'más lento')]],
      },
      caption: t('Where this conversation stopped.', 'Hasta aquí llegó la conversación.'),
      text: t('Once the ads are documented, the AI will take them into account and I may not need to call Susana. It will be quicker. What I do not know is who will notice the next thing that nobody has written yet.', 'Cuando lo de la publicidad esté documentado, la IA lo tendrá en cuenta y quizá no me haga falta llamar a Susana. Será más rápido. Lo que no sé es quién se dará cuenta de lo siguiente que nadie haya escrito todavía.'),
      tryIt: t('This week, ask a colleague something you would have asked an AI.', 'Esta semana, pregunta a un compañero algo que le habrías preguntado a una IA.'),
    },
  ],
  closing: t('I was afraid there would be one human too many. There were two missing.', 'Me daba miedo que sobrara un humano. Faltaban dos.'),
  credit: t('This note comes from a conversation with an AI, Claude. The doubt, the answers and the example are mine. Claude raised the objections, searched the 42DS history for the case, proposed the synthesis, which I corrected, and wrote the draft.', 'Esta nota sale de una conversación con una IA, Claude. La duda, las respuestas y el ejemplo son míos. Claude puso las objeciones, buscó el caso en el historial de 42DS, propuso la síntesis, que yo corregí, y escribió el borrador.'),
};
