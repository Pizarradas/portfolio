import { t } from './t.mjs';

const link = (href, name) => `<a class="atom-text-link" href="${href}">${name}</a>`;
const WORLDCUP = { en: link('case-worldcup.html', 'World Cup 2026'), es: link('case-worldcup.html', 'Mundial 2026') };
const ATLAS = link('case-atlas.html', 'ATLAS');
const POETICA = link('case-poetica.html', 'POETICA');

export default {
  slug: 'rules',
  was: 'writing-rules.html',
  status: 'published',
  date: '2026-12-26',
  topic: t('Design systems and AI', 'Sistemas de diseño e IA'),
  related: [{ file: 'case-syx.html', name: 'SYX' }, { file: 'case-atlas.html', name: 'ATLAS × SYX' }, { file: 'case-42ds.html', name: '42DS' }],
  title: t('A rule that cannot fail is only advice', 'Una regla que no puede fallar es solo un consejo'),
  // Lo que sale en Google y en la pestaña: lo que alguien buscaría.
  search: t('A design system built with AI: 5 lessons', 'Sistema de diseño con IA: 5 lecciones'),
  description: t('What I learned in 2026 building a design system with AI: five lessons, the evidence for each one and something to try with your team.', 'Lo que aprendí en 2026 construyendo un sistema de diseño con IA: cinco lecciones, los datos de cada una y algo para probar con tu equipo.'),
  lede: t('If you work on a design system, you have a guide. Once an AI starts following it, it is worth knowing what happens if the guide is wrong. This is what I learned in 2026 building SYX, a system of my own.', 'Si trabajas en un sistema de diseño, tienes una guía. Cuando una IA empieza a seguirla, conviene saber qué pasa si la guía se equivoca. Esto es lo que aprendí en 2026 construyendo SYX, mi sistema propio.'),
  summary: t('Five lessons from building a design system with AI, and one small test for each.', 'Cinco lecciones que me dejó construir un sistema de diseño con IA, y una prueba pequeña para cada una.'),
  // La idea del artículo en un tablero: su portada en el índice.
  cover: {
    nodes: [
      { id: 'rule', art: 'file', shape: 'doc', text: t('A line in the guide', 'Una línea en la guía') },
      { id: 'fail', shape: 'diamond', text: t('Can it fail?', '¿Puede fallar?') },
      { id: 'real', art: 'search', kind: 'go', text: t('It is a rule', 'Es una regla') },
      { id: 'advice', art: 'advice', kind: 'ghost', text: t('It is only advice', 'Es solo un consejo') },
    ],
    edges: [['rule', 'fail'], ['fail', 'real', t('yes', 'sí')], ['fail', 'advice', t('no', 'no')]],
  },
  pills: [
    {
      id: 'write',
      kicker: t('Write', 'Escribir'),
      lines: [
        t('The guide was written.', 'La guía estaba escrita.'),
        t('Nobody checked it.', 'Nadie la comprobaba.'),
        t('It was wrong 99 times.', 'Se equivocaba 99 veces.'),
      ],
      figure: {
        type: 'dots',
        columns: 11,
        rows: 9,
        said: t('Names in the guide', 'Nombres en la guía'),
        found: t('Those names in the CSS', 'Esos nombres en el CSS'),
        some: t('Six of them', 'Seis de ellos'),
        // Reales: los da scripts/check-clases-docs.js de SYX sobre el commit a948acf^.
        names: ['.atom-btn--sm', '.atom-btn__icon', '.atom-tooltip', '.mol-search', '.org-header', '.org-navbar'],
        alt: t('99 empty labels, one for each class name that did not exist', '99 etiquetas vacías, una por cada nombre de clase que no existía'),
      },
      caption: t('One label per name. The second time they are empty, because there was no CSS behind them. Counted on 3 October 2026.', 'Una etiqueta por nombre. La segunda vez salen vacías, porque no había CSS detrás. Contadas el 3 de octubre de 2026.'),
      text: t('My documentation cited <a href="case-syx.html#correction-title">99 classes that did not exist</a> in the CSS. An automatic check found them.', 'Mi documentación citaba <a href="case-syx.html#correction-title">99 clases que no existían</a> en el CSS. Las encontró una comprobación automática.'),
      tryIt: t('Pick three names from your guide and look for them in the code.', 'Elige tres nombres de tu guía y búscalos en el código.'),
    },
    {
      id: 'check',
      kicker: t('Check', 'Comprobar'),
      lines: [
        t('Eight rules in March.', 'Ocho reglas en marzo.'),
        t('One of them, unchecked.', 'Una, sin comprobar.'),
        t('It stayed that way for almost seven months.', 'Estuvo así casi siete meses.'),
      ],
      figure: {
        type: 'lanes',
        months: [3, 12],
        key: [
          ['on', t('Checked', 'Se comprueba')],
          ['soft', t('Only a warning', 'Solo avisa')],
          ['ghost', t('Not checked', 'Sin comprobar')],
        ],
        rows: [
          ['R01', t('No primitives in components', 'Sin primitivos en componentes'), ['on', 3, 12]],
          ['R02', t('No !important', 'Sin !important'), ['on', 3, 12]],
          ['R03', t('Transitions through a mixin', 'Transiciones con mixin'), ['soft', 3, 9], ['on', 10, 12]],
          ['R04', t('Positions through a mixin', 'Posiciones con mixin'), ['soft', 3, 9], ['on', 10, 12]],
          ['R05', t('Component tokens on record', 'Tokens de componente registrados'), ['on', 3, 12]],
          ['R06', t('Tokens on record reach the CSS', 'Lo registrado llega al CSS'), ['on', 3, 12]],
          ['R07', t('Other variables are listed', 'Otras variables, catalogadas'), ['on', 3, 12]],
          ['R08', t('Every token is used', 'Todo token se usa'), ['ghost', 3, 9, t('Written, and nothing else', 'Escrita, y nada más')], ['on', 10, 12]],
          ['R09', t('Every mixin exists', 'Todo mixin existe'), ['on', 10, 12]],
          ['R10', t('Every exception has a reason', 'Toda excepción tiene motivo'), ['on', 10, 12]],
          ['R11', t('Components follow the theme', 'Los componentes siguen al tema'), ['on', 10, 12]],
        ],
      },
      caption: t('The rules of SYX from March to December 2026. The dashed bar ends on 30 September: that day R08 got its check.', 'Las reglas de SYX de marzo a diciembre de 2026. La barra discontinua acaba el 30 de septiembre: ese día la R08 tuvo su comprobación.'),
      text: t('R08 was in the document and no code looked at it. Two more were listed as errors and only gave a warning. Today there are eleven, and a machine checks them all.', 'La R08 estaba en el documento, pero nada la comprobaba. Otras dos figuraban como error y solo daban un aviso. Hoy son once, y una máquina las comprueba todas.'),
      tryIt: t('Choose the correction you repeat most in your reviews and make a script detect it.', 'Elige la corrección que más repites en tus revisiones y haz que la detecte un script.'),
    },
    {
      id: 'use',
      kicker: t('Use', 'Usar'),
      lines: [
        t('One system.', 'Un sistema.'),
        t('Twenty-eight projects.', 'Veintiocho proyectos.'),
        t('Each one put it to the test.', 'Cada uno lo puso a prueba.'),
      ],
      figure: {
        type: 'shelf',
        none: t('No version', 'Sin versión'),
        items: [
          ['2.0.1', t('Feb', 'feb'), t('Terra and Velox', 'Terra y Velox')],
          ['3.0.3', t('Feb', 'feb'), 'Emotions', 'Ingravity'],
          ['4.1.0', t('Mar', 'mar'), 'Meridian', 'Monitora', 'Music Identity Engine', 'Language Identity Engine', [t('World Cup 2026', 'Mundial 2026')], t('Emotional Weather Map', 'Mapa del clima emocional')],
          ['4.2.0', t('Apr', 'abr'), ['ATLAS']],
          ['5.0.0', t('Oct', 'oct'), 'Castlevania', 'Helio', 'Frame V', 'Frame IV', 'Pigmento', 'Pliego', 'Hemiciclo 2026', 'Strata'],
          ['5.1.0', t('Nov', 'nov'), ['POETICA'], 'CAST', t('Character heads', 'Cabezas de personaje'), 'Rédito', 'Lacre', 'Rotativa'],
          [null, t('on record', 'registrada'), t('Atelier and Obsidiana', 'Atelier y Obsidiana'), t('La Divisa and Bodega', 'La Divisa y Bodega'), t('Conversational newspaper', 'Diario conversacional'), t('Modes test', 'Prueba de modos')],
        ],
      },
      caption: t(`One card per project, by the version of SYX it used. In blue, the three with a case on this site: ${WORLDCUP.en}, ${ATLAS} and ${POETICA}. Dashed, the four with no version on record. Counted on 26 December 2026.`, `Una ficha por proyecto, según la versión de SYX que usó. En azul, los tres con un caso en esta web: ${WORLDCUP.es}, ${ATLAS} y ${POETICA}. En discontinuo, los cuatro sin versión registrada. Contados el 26 de diciembre de 2026.`),
      text: t('There are newspapers, a shop and a <a href="writing/uncertainty.html">3D journey to the Sun</a>. They are my own projects, and not all of them are finished.', 'Hay periódicos, una tienda y un <a href="writing/uncertainty.html">viaje en 3D al Sol</a>. Son proyectos propios, y no todos están terminados.'),
      tryIt: t('Before you add another piece to your system, use it for something you did not design it for.', 'Antes de añadir otra pieza a tu sistema, úsalo en algo para lo que no lo pensaste.'),
    },
    {
      id: 'measure',
      kicker: t('Measure', 'Medir'),
      lines: [
        t('The agent had the instructions.', 'El agente tenía las instrucciones.'),
        t('I gave it eighteen tasks.', 'Le puse dieciocho tareas.'),
        t('It passed five.', 'Superó cinco.'),
      ],
      figure: {
        type: 'cells',
        total: [
          ['on', t('passed', 'superadas')],
          ['bad', t('used a token that does not exist', 'usaron un token que no existe')],
          ['off', t('failed for another reason', 'suspendidas por otro motivo')],
        ],
        items: [
          ['ux', 'on on', '2/2'],
          ['audit', 'on off', '1/2'],
          ['migrate', 'on bad', '1/2'],
          ['brand', 'off on', '1/2'],
          ['ui', 'off off', '0/2'],
          ['token', 'off bad', '0/2'],
          ['theme', 'bad off', '0/2'],
          ['sketch', 'off bad', '0/2'],
          ['creative', 'off off', '0/2'],
        ],
      },
      caption: t('One mark per task, two for each working mode of SYX. Run on 1 October 2026.', 'Una marca por tarea, dos por cada modo de trabajo de SYX. Prueba del 1 de octubre de 2026.'),
      text: t('The marking was strict: one invented token failed the task. Even so, I would not have known without measuring.', 'La corrección era estricta: un token inventado suspendía la tarea. Aun así, si no lo mido, no me entero.'),
      tryIt: t('Write five tasks with a clear pass mark before you trust an agent.', 'Antes de confiar en un agente, escribe cinco tareas y di qué tiene que cumplir para aprobarlas.'),
    },
    {
      id: 'decide',
      kicker: t('Decide', 'Decidir'),
      lines: [
        t('Some things it does by itself.', 'Unas cosas las hace solo.'),
        t('Others it proposes.', 'Otras las propone.'),
        t('And others it does not touch.', 'Y otras no las toca.'),
      ],
      figure: {
        type: 'board',
        id: 'levels',
        direction: 'down',
        name: t('What an agent can change', 'Qué puede cambiar un agente'),
        frames: [
          { name: t('On its own', 'Por su cuenta'), nodes: ['files', 'writes'] },
          { name: t('With a proposal', 'Con una propuesta'), nodes: ['parts', 'branch', 'merge'] },
          { name: t('Only a person', 'Solo una persona'), nodes: ['core', 'advice', 'decides'] },
        ],
        nodes: [
          { id: 'files', art: 'file', shape: 'doc', text: t('Compiled files and reports', 'Compilados e informes') },
          { id: 'writes', art: 'agent', kind: 'go', text: t('The agent writes them', 'Los escribe el agente') },
          { id: 'parts', art: 'components', shape: 'stack', text: t('Components', 'Componentes') },
          { id: 'branch', art: 'branch', kind: 'idea', text: t('The agent prepares a branch', 'El agente prepara una rama') },
          { id: 'merge', art: 'person', shape: 'pill', text: t('A person merges it', 'Una persona la fusiona') },
          { id: 'core', art: 'layers', shape: 'data', text: t('Tokens, themes and rules', 'Tokens, temas y reglas') },
          { id: 'advice', art: 'advice', kind: 'ghost', text: t('The agent can only recommend', 'El agente solo puede recomendar') },
          { id: 'decides', art: 'person', kind: 'key', shape: 'pill', text: t('A person decides', 'Una persona decide') },
        ],
        edges: [
          ['files', 'writes'],
          ['parts', 'branch'],
          ['branch', 'merge'],
          ['core', 'advice', null, 'weak'],
          ['advice', 'decides', null, 'weak'],
        ],
      },
      caption: t('What an agent can change in SYX. The file that sets these limits is closed to agents.', 'Lo que un agente puede cambiar en SYX. El fichero que fija estos límites está cerrado a los agentes.'),
      text: t('The higher a change sits in the system, the more places it reaches, and the less an agent decides alone.', 'Cuanto más arriba está un cambio en el sistema, a más sitios llega y menos decide un agente por su cuenta.'),
      tryIt: t('Sort your own tasks into those three lists.', 'Reparte tus propias tareas en esas tres listas.'),
    },
  ],
  closing: t('A rule that cannot fail is only advice.', 'Una regla que no puede fallar es solo un consejo.'),
  credit: t('180 of the 595 commits in SYX carry Claude’s signature next to mine, counted on 26 December 2026. This article was also written with its help.', '180 de los 595 commits de SYX llevan la firma de Claude junto a la mía, contados el 26 de diciembre de 2026. Este artículo también se ha escrito con su ayuda.'),
};
