import { t } from './t.mjs';

const link = (href, name) => `<a class="atom-text-link" href="${href}" rel="noopener" target="_blank">${name}</a>`;
const HELIO = link('https://pizarradas.github.io/helio/web/', 'Helio');
const POETICA = link('https://pizarradas.github.io/poetica/', 'POETICA');
const GUIDE = 'https://github.com/Pizarradas/character-build-stylized/blob/main/_modelado/sistema/ANIMACION.md';

export default {
  slug: 'fear',
  status: 'published',
  date: '2026-12-26',
  topic: t('AI and 3D', 'IA y 3D'),
  related: { file: 'case-syx.html', name: 'SYX' },
  title: t('AI scares me, and it has taken me further', 'La IA me da miedo y me ha llevado más lejos'),
  search: t('Fear of AI: what I learned making 3D', 'Miedo a la IA: lo que aprendí haciendo 3D'),
  description: t('I am a designer and AI scares me. In 2026 it also took me to 3D, where I had never got so far. Five lessons from seven projects.', 'Soy diseñador y la IA me da miedo. En 2026 también me llevó al 3D, más lejos de lo que había llegado nunca. Cinco lecciones de siete proyectos.'),
  lede: t('In more than twenty years of work I had never got as far as I did in 2026. I did it with AI, the same thing that scares me. This is what I learned making 3D with it.', 'En más de veinte años de oficio nunca había llegado tan lejos como en 2026. Lo hice con la IA, la misma que me da miedo. Esto es lo que aprendí haciendo 3D con ella.'),
  summary: t('Seven 3D projects in four months, what my earlier career had to do with it and the fear that stays.', 'Siete proyectos de 3D en cuatro meses, lo que puso mi carrera anterior y el miedo que se queda.'),
  cover: {
    nodes: [
      { id: 'craft', art: 'person', text: t('My years of work', 'Mis años de oficio') },
      { id: 'ai', art: 'agent', text: t('AI', 'La IA') },
      { id: 'far', art: 'new', kind: 'go', text: t('I get further', 'Llego más lejos') },
      { id: 'fear', art: 'unseen', kind: 'ghost', text: t('The fear stays', 'El miedo se queda') },
    ],
    edges: [['craft', 'far'], ['ai', 'far'], ['far', 'fear', null, 'weak']],
  },
  pills: [
    {
      id: 'fear',
      kicker: t('Fear', 'Temer'),
      lines: [
        t('Losing my job.', 'Perder el trabajo.'),
        t('Becoming a commodity.', 'Ser una commodity.'),
        t('Losing my professional identity.', 'Perder mi identidad profesional.'),
      ],
      figure: {
        type: 'board', id: 'three-fears', direction: 'down',
        name: t('One fear, split in three', 'Un miedo, partido en tres'),
        frames: [
          { name: t('Fear 1', 'Miedo 1'), nodes: ['job', 'pay'] },
          { name: t('Fear 2', 'Miedo 2'), nodes: ['same', 'value'] },
          { name: t('Fear 3', 'Miedo 3'), nodes: ['self', 'craft'] },
        ],
        nodes: [
          { id: 'job', art: 'stop', kind: 'ghost', text: t('Losing my job', 'Perder el trabajo') },
          { id: 'pay', art: 'clock', text: t('It is about my salary', 'Habla de mi sueldo') },
          { id: 'same', art: 'components', kind: 'ghost', text: t('Being one of many', 'Ser uno más') },
          { id: 'value', art: 'gauge', text: t('It is about my value', 'Habla de mi valor') },
          { id: 'self', art: 'unseen', kind: 'ghost', text: t('Losing my identity', 'Perder mi identidad') },
          { id: 'craft', art: 'person', text: t('It is about my craft', 'Habla de mi oficio') },
        ],
        edges: [['job', 'pay'], ['same', 'value'], ['self', 'craft']],
      },
      caption: t('My three fears in December 2026.', 'Mis tres miedos en diciembre de 2026.'),
      text: t('I have not solved any of the three. But in the same year that I felt them, I did work that I could not have done before.', 'No he resuelto ninguno de los tres. Pero el mismo año en que los sentía hice cosas que antes no habría podido hacer.'),
      tryIt: t('Write down your own fear in one sentence, without the word AI.', 'Escribe tu miedo en una frase, sin usar la palabra IA.'),
    },
    {
      id: 'expand',
      kicker: t('Expand', 'Ampliar'),
      lines: [
        t('Four months.', 'Cuatro meses.'),
        t('Seven 3D projects.', 'Siete proyectos de 3D.'),
        t('Without AI, they were out of my reach.', 'Sin la IA, no estaban a mi alcance.'),
      ],
      figure: {
        type: 'board', id: 'seven', direction: 'down',
        name: t('Seven projects, by month of publication', 'Siete proyectos, por mes de publicación'),
        frames: [
          { name: t('September', 'Septiembre'), nodes: ['kb'] },
          { name: t('October', 'Octubre'), nodes: ['strata', 'iso', 'helio'] },
          { name: t('December', 'Diciembre'), nodes: ['heads', 'cast', 'poem'] },
        ],
        nodes: [
          { id: 'kb', art: 'guide', shape: 'doc', text: t('Blender rules for agents', 'Reglas de Blender para agentes') },
          { id: 'strata', art: 'layers', text: t('A phone, layer by layer', 'Un teléfono por capas') },
          { id: 'iso', art: 'components', text: t('An isometric drawing kit', 'Un kit de dibujo isométrico') },
          { id: 'helio', art: 'loop', text: t('The Sun, from the inside', 'El Sol, por dentro') },
          { id: 'heads', art: 'person', text: t('Two base heads', 'Dos cabezas base') },
          { id: 'cast', art: 'components', shape: 'stack', text: t('Twelve characters', 'Doce personajes') },
          { id: 'poem', art: 'file', text: t('A machine that makes poems', 'Una máquina de poemas') },
        ],
        // Sin puntas: es el orden de las fechas, no que uno salga de otro.
        edges: [['strata', 'iso'], ['iso', 'helio'], ['heads', 'cast'], ['cast', 'poem']].map(e => [...e, null, { ends: 'none' }]),
      },
      caption: t(`Personal projects, by the date of each public repository. Two you can open: ${HELIO} and ${POETICA}.`, `Proyectos propios, por la fecha de cada repositorio público. Dos que puedes abrir: ${HELIO} y ${POETICA}.`),
      text: t('AI wrote code that I could not have written alone: shaders, physics, characters that move. The first of the seven was not an image. It was a set of rules so that an agent would not invent Blender commands.', 'La IA escribió código que yo solo no habría podido escribir: shaders, físicas, personajes que se mueven. El primero de los siete no fue una imagen. Fueron unas reglas para que un agente no se inventara comandos de Blender.'),
      tryIt: t('Take out that idea you filed away because you did not know how to build it.', 'Recupera esa idea que guardaste porque no sabías cómo construirla.'),
    },
    {
      id: 'bring',
      kicker: t('Bring', 'Aportar'),
      lines: [
        t('I did not start from zero.', 'No empecé de cero.'),
        t('AI brought much of the code.', 'La IA puso buena parte del código.'),
        t('I brought what I already knew.', 'Yo puse lo que ya sabía.'),
      ],
      figure: {
        type: 'board', id: 'transfer', direction: 'down',
        name: t('What I already knew and where it went', 'Lo que ya sabía y adónde fue'),
        frames: [
          { name: t('Systems', 'Sistemas'), nodes: ['base', 'twelve'] },
          { name: t('Journalism', 'Periodismo'), nodes: ['cut', 'machine'] },
          { name: t('Explaining', 'Divulgación'), nodes: ['order', 'sun'] },
        ],
        nodes: [
          { id: 'base', art: 'layers', text: t('One base, small differences', 'Una base, diferencias pequeñas') },
          { id: 'twelve', art: 'components', shape: 'stack', kind: 'go', text: t('Twelve characters', 'Doce personajes') },
          { id: 'cut', art: 'file', text: t('Writing is taking away', 'Escribir es quitar') },
          { id: 'machine', art: 'agent', kind: 'go', text: t('A machine that filters letters', 'Una máquina que filtra letras') },
          { id: 'order', art: 'guide', text: t('One thing at a time', 'Una cosa cada vez') },
          { id: 'sun', art: 'loop', kind: 'go', text: t('From the core to the Earth', 'Del núcleo a la Tierra') },
        ],
        edges: [['base', 'twelve'], ['cut', 'machine'], ['order', 'sun']],
      },
      caption: t('Above, what I already knew. Below, what came out of it: my character system, POETICA and Helio.', 'Arriba, lo que ya sabía. Abajo, lo que salió de ahí: mi sistema de personajes, POETICA y Helio.'),
      text: t('In my system a character is not modelled, it is described: a text file says how it differs from a shared head. It is the same idea as a theme in a design system: one base and its differences. I did not learn it in Blender, I brought it from SYX.', 'En mi sistema, un personaje no se modela, se describe: un archivo de texto dice en qué se diferencia de una cabeza común. Es la misma idea que un tema en un sistema de diseño: una base y sus diferencias. No la aprendí en Blender, la traje de SYX.'),
      tryIt: t('Before you learn a new tool, write down three things you know how to do without it.', 'Antes de aprender una herramienta, apunta tres cosas que sabes hacer sin ella.'),
    },
    {
      id: 'direct',
      kicker: t('Direct', 'Dirigir'),
      lines: [
        t('«Turn your head» is an order.', '«Gira la cabeza» es una orden.'),
        t('«Distrust» is an intention.', '«Desconfianza» es una intención.'),
        t('AI needs the second one.', 'La IA necesita la segunda.'),
      ],
      figure: {
        type: 'board', id: 'intent', direction: 'down',
        name: t('Two ways to ask for the same shot', 'Dos maneras de pedir el mismo plano'),
        frames: [
          { name: t('An order', 'Una orden'), nodes: ['turn', 'empty'], line: 'dashed' },
          { name: t('An intention', 'Una intención'), nodes: ['feel', 'eyes'] },
        ],
        nodes: [
          { id: 'turn', art: 'agent', text: t('Turn your head', 'Gira la cabeza') },
          { id: 'empty', art: 'unseen', kind: 'ghost', text: t('It moves, for no reason', 'Se mueve, sin motivo') },
          { id: 'feel', art: 'person', text: t('She feels distrust', 'Siente desconfianza') },
          { id: 'eyes', art: 'search', kind: 'go', text: t('The eyes move first', 'Los ojos van primero') },
        ],
        edges: [['turn', 'empty', null, 'weak'], ['feel', 'eyes']],
      },
      caption: t(`The example comes from my ${link(GUIDE, 'animation guide')} for these characters, in Spanish.`, `El ejemplo sale de mi ${link(GUIDE, 'guía de animación')} para estos personajes.`),
      text: t('In my characters, every beat has to say what they feel before saying how they move. If it is missing, the system warns me. Directing is that: deciding what it means and leaving the how for later.', 'En mis personajes, cada compás tiene que decir qué sienten antes que cómo se mueven. Si falta, el sistema me avisa. Dirigir es eso: decidir qué significa y dejar el cómo para después.'),
      tryIt: t('In your next request to an AI, write what the person should feel before what you want to see.', 'En tu próximo encargo a una IA, escribe qué debe sentir la persona antes que lo que quieres ver.'),
    },
    {
      id: 'look',
      kicker: t('Look', 'Mirar'),
      lines: [
        t('A machine checks twelve principles.', 'Una máquina comprueba doce principios.'),
        t('It finds the known mistakes.', 'Encuentra los errores conocidos.'),
        t('It does not know if it moves you.', 'No sabe si emociona.'),
      ],
      figure: {
        type: 'board', id: 'moves', direction: 'down',
        name: t('When a shot is finished', 'Cuándo está acabado un plano'),
        nodes: [
          { id: 'shot', art: 'agent', text: t('An animated shot', 'Un plano animado') },
          { id: 'pass', shape: 'diamond', text: t('Any known mistakes?', '¿Hay errores conocidos?') },
          { id: 'fix', art: 'loop', kind: 'ghost', text: t('It gets fixed', 'Se corrige') },
          { id: 'eye', art: 'person', kind: 'key', text: t('I watch it and decide', 'Lo miro y decido') },
        ],
        edges: [['shot', 'pass'], ['pass', 'fix', t('yes', 'sí')], ['pass', 'eye', t('no', 'no')]],
      },
      caption: t('The review of my animations. The twelve principles are the classic ones of animation; the machine measures them on the movement curves.', 'La revisión de mis animaciones. Los doce principios son los clásicos de la animación; la máquina los mide en las curvas de movimiento.'),
      text: t('My guide says it like this: a clean result means there are no known mistakes, not that the acting is good. That is decided by looking. It is the part of my work I recognise as mine, and today it is my best answer to the fear of being a commodity.', 'Mi guía lo dice así: un resultado limpio significa que no hay errores conocidos, no que la actuación sea buena. Eso se decide mirando. Es la parte del trabajo que reconozco como mía, y hoy es mi mejor respuesta al miedo a ser una commodity.'),
      tryIt: t('Separate your reviews in two: what a machine can check and what someone has to look at.', 'Separa tus revisiones en dos: lo que puede comprobar una máquina y lo que tiene que mirar alguien.'),
    },
  ],
  closing: t('I have got further than ever and I still do not know what comes next. I am still human.', 'He llegado más lejos que nunca y sigo sin saber qué viene después. No dejo de ser humano.'),
  credit: t('This article was written with the help of an AI, Claude, from my public repositories. The fears are mine.', 'Este artículo se ha escrito con ayuda de una IA, Claude, a partir de mis repositorios públicos. Los miedos son míos.'),
};
