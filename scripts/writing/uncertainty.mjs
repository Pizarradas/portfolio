import { t } from './t.mjs';

const link = (href, name) => `<a class="atom-text-link" href="${href}" rel="noopener" target="_blank">${name}</a>`;
const HELIO = link('https://pizarradas.github.io/helio/web/', 'Helio');
const POETICA = link('https://pizarradas.github.io/poetica/', 'POETICA');
const made = name => `<a class="atom-text-link" href="case-poetica.html">${name}</a>`;
const MADE = { en: made('How I made POETICA'), es: made('Cómo hice POETICA') };
const GUIDE = 'https://github.com/Pizarradas/character-build-stylized/blob/main/_modelado/sistema/ANIMACION.md';

export default {
  slug: 'uncertainty',
  // Donde estuvo publicado: build-writing deja ahí una redirección.
  was: 'writing-fear.html',
  status: 'published',
  date: '2026-12-27',
  topic: t('AI and 3D', 'IA y 3D'),
  related: [{ file: 'case-poetica.html', name: 'POETICA' }, { file: 'case-syx.html', name: 'SYX' }],
  title: t('AI makes me uncertain, and it has taken me further', 'La IA me da incertidumbre y me ha llevado más lejos'),
  search: t('AI uncertainty: what I learned making 3D', 'IA e incertidumbre: lecciones del 3D'),
  description: t('AI makes my job more uncertain. It also makes me more productive and more creative. Five lessons from seven 3D projects made in 2026.', 'La IA hace más incierto mi trabajo. También me hace más productivo y más creativo. Cinco lecciones de siete proyectos de 3D hechos en 2026.'),
  lede: t('AI has added uncertainty to my work: I do not know what my job will be like. It has also made me more productive and more creative than before. This is what I learned making 3D with it.', 'La IA ha traído incertidumbre a mi trabajo: no sé cómo será mi oficio. También me ha hecho más productivo y más creativo que antes. Esto es lo que aprendí haciendo 3D con ella.'),
  summary: t('Seven 3D projects in four months: what AI makes more uncertain, and where it makes me more productive and more creative.', 'Siete proyectos de 3D en cuatro meses: qué hace más incierto la IA y en qué me hace más productivo y más creativo.'),
  cover: {
    nodes: [
      { id: 'ai', art: 'agent', text: t('I work with AI', 'Trabajo con IA') },
      { id: 'doubt', art: 'unseen', kind: 'ghost', text: t('More uncertainty', 'Más incertidumbre') },
      { id: 'more', art: 'new', kind: 'go', text: t('I make and create more', 'Produzco y creo más') },
    ],
    edges: [['ai', 'doubt', null, 'weak'], ['ai', 'more']],
  },
  pills: [
    {
      id: 'doubt',
      kicker: t('Doubt', 'Dudar'),
      lines: [
        t('I do not know if I will keep my job.', 'No sé si conservaré el trabajo.'),
        t('I do not know if I will be a commodity.', 'No sé si seré una commodity.'),
        t('I do not know which part will still be mine.', 'No sé qué parte seguirá siendo mía.'),
      ],
      figure: {
        type: 'board', id: 'three-doubts', direction: 'down',
        name: t('One uncertainty, split in three', 'Una incertidumbre, partida en tres'),
        frames: [
          { name: t('Uncertainty 1', 'Incertidumbre 1'), nodes: ['job', 'pay'] },
          { name: t('Uncertainty 2', 'Incertidumbre 2'), nodes: ['same', 'value'] },
          { name: t('Uncertainty 3', 'Incertidumbre 3'), nodes: ['self', 'craft'] },
        ],
        nodes: [
          { id: 'job', art: 'stop', kind: 'ghost', text: t('Will I keep my job', 'Si conservaré el trabajo') },
          { id: 'pay', art: 'clock', text: t('It is about my salary', 'Va de mi sueldo') },
          { id: 'same', art: 'components', kind: 'ghost', text: t('Will I be one of many', 'Si seré uno más') },
          { id: 'value', art: 'gauge', text: t('It is about my value', 'Va de mi valor') },
          { id: 'self', art: 'unseen', kind: 'ghost', text: t('Which part is mine', 'Qué parte es mía') },
          { id: 'craft', art: 'person', text: t('It is about my craft', 'Va de mi oficio') },
        ],
        edges: [['job', 'pay'], ['same', 'value'], ['self', 'craft']],
      },
      caption: t('What I did not know in December 2026.', 'Lo que no sabía en diciembre de 2026.'),
      text: t('AI makes all three bigger and I have solved none. But in the same year I produced more and built ideas that had been out of my reach.', 'Con la IA crecen las tres, y no he resuelto ninguna. Pero ese mismo año produje más y construí ideas que antes no estaban a mi alcance.'),
      tryIt: t('Write down in one sentence what you do not know, without the word AI.', 'Escribe en una frase qué es lo que no sabes, sin usar la palabra IA.'),
    },
    {
      id: 'expand',
      kicker: t('Produce', 'Producir'),
      lines: [
        t('Four months.', 'Cuatro meses.'),
        t('Seven 3D projects.', 'Siete proyectos de 3D.'),
        t('Here AI made me more productive.', 'Aquí la IA me hizo más productivo.'),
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
      text: t('AI wrote code that I could not have written alone: shaders, physics, characters that move. It also brought a new doubt: whether what it wrote was true. So the first of the seven was a set of rules to stop an agent inventing Blender commands.', 'La IA escribió código que yo solo no habría podido escribir: shaders, físicas, personajes que se mueven. También trajo una duda nueva: si lo que escribía era verdad. Por eso el primero de los siete proyectos son unas reglas para que un agente no se invente comandos de Blender.'),
      tryIt: t('Take out that idea you filed away because you did not know how to build it.', 'Recupera esa idea que guardaste porque no sabías cómo construirla.'),
    },
    {
      id: 'bring',
      kicker: t('Create', 'Crear'),
      lines: [
        t('I did not start from zero.', 'No empecé de cero.'),
        t('I mixed what I already knew.', 'Mezclé lo que ya sabía.'),
        t('Here AI made me more creative.', 'Aquí la IA me hizo más creativo.'),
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
      caption: t(`Above, what I already knew. Below, what came out of it: my character system, POETICA and Helio. ${MADE.en}.`, `Arriba, lo que ya sabía. Abajo, lo que salió de ahí: mi sistema de personajes, POETICA y Helio. ${MADE.es}.`),
      text: t('In my system I describe characters instead of modelling them: a text file says how each one differs from a shared head. It is the same idea as a theme in a design system, and I brought it from <a href="case-syx.html">SYX</a>. The idea was mine. With AI I could try it in a field I did not know well.', 'En mi sistema describo los personajes en vez de modelarlos: un archivo de texto dice en qué se diferencia cada uno de una cabeza común. Es la misma idea que un tema en un sistema de diseño, y la traje de <a href="case-syx.html">SYX</a>. La idea era mía. Con la IA pude probarla en un terreno que no dominaba.'),
      tryIt: t('Before you learn a new tool, write down three things you know how to do without it.', 'Antes de aprender una herramienta, apunta tres cosas que sabes hacer sin ella.'),
    },
    {
      id: 'direct',
      kicker: t('Direct', 'Dirigir'),
      lines: [
        t('“Turn your head” is an order.', '«Gira la cabeza» es una orden.'),
        t('“Distrust” is an intention.', '«Desconfianza» es una intención.'),
        t('The second leaves less to chance.', 'La segunda deja menos al azar.'),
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
      text: t('I never know exactly what AI will give me back, but I decide what I ask for. In my characters, every beat has to say what they feel before saying how they move. If it is missing, the system warns me. That is directing: being clear about what I want to say even when I do not know how it will turn out.', 'Nunca sé exactamente qué me va a devolver la IA, pero decido qué le pido. En mis personajes, cada momento tiene que decir qué sienten antes que cómo se mueven. Si falta, el sistema me avisa. Dirigir es eso: tener claro qué quiero contar aunque no sepa cómo va a salir.'),
      tryIt: t('In your next request to an AI, write first what the person should feel, and then what you want to see.', 'En tu próximo encargo a una IA, escribe primero qué debe sentir la persona y después qué quieres ver.'),
    },
    {
      id: 'look',
      kicker: t('Look', 'Mirar'),
      lines: [
        t('A machine checks twelve principles.', 'Una máquina comprueba doce principios.'),
        t('It finds the known mistakes.', 'Encuentra los errores conocidos.'),
        t('The rest is uncertain, and I decide it.', 'Lo demás es incierto, y lo decido yo.'),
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
      text: t('My guide puts it this way: a clean result means there are no known mistakes, not that the acting is good. To know that, someone has to look. It is the part of my work I recognise as mine, and my best answer to uncertainty.', 'Mi guía lo explica así: un resultado limpio significa que no hay errores conocidos, no que la actuación sea buena. Para saber eso hay que mirar. Es la parte del trabajo que reconozco como mía, y hoy es mi mejor respuesta a la incertidumbre.'),
      tryIt: t('Separate your reviews in two: <a href="writing/rules.html">what a machine can check</a> and what someone has to look at.', 'Separa tus revisiones en dos: <a href="writing/rules.html">lo que puede comprobar una máquina</a> y lo que tiene que mirar alguien.'),
    },
  ],
  closing: t('I have got further than ever and I still do not know what comes next. I am still human.', 'He llegado más lejos que nunca y sigo sin saber qué viene después. No dejo de ser humano.'),
  credit: t('This article was written with the help of an AI, Claude, from my public repositories. The doubts are mine.', 'Este artículo se ha escrito con ayuda de una IA, Claude, a partir de mis repositorios públicos. Las dudas son mías.'),
};
