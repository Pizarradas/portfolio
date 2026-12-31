import { t } from './t.mjs';

// Nota en forma de conversación: tesis, antítesis, respuesta, síntesis y abierto.
// De 42DS se dice «cientos» y no la cifra, por decisión de José Luis (31/12/2026).
// Recuentos de SYX: commit 27959c2, sin comentarios. Navegadores: datos de
// compatibilidad de MDN del 17/12/2026.
export default {
  slug: 'sass',
  status: 'published',
  date: '2026-12-31',
  topic: t('CSS and design systems', 'CSS y sistemas de diseño'),
  related: [{ file: 'case-syx.html', name: 'SYX' }, { file: 'case-42ds.html', name: '42DS' }],
  title: t('I chose Sass for a problem I no longer have', 'Elegí Sass por un problema que ya no tengo'),
  search: t('Do you still need Sass with modern CSS?', '¿Hace falta Sass con el CSS actual?'),
  description: t('CSS now does much of what I used Sass for. I went through the code of SYX, my design system, to see what I still use it for.', 'CSS ya hace buena parte de lo que yo le pedía a Sass. Repasé el código de SYX, mi design system, para ver para qué lo sigo usando.'),
  lede: t('CSS has variables, nesting and, in some browsers, its own functions. I was wondering whether Sass would end up deprecated, and whether I would choose it again for SYX, my design system. To answer, I had to remember why I chose it.', 'CSS ya tiene variables, anidado y, en algunos navegadores, funciones propias. Me preguntaba si Sass acabaría obsoleto y si volvería a elegirlo para SYX, mi design system. Para contestar tuve que acordarme de por qué lo elegí.'),
  summary: t('A doubt about the future of Sass that ended up being about the tools I keep out of habit.', 'Una duda sobre el futuro de Sass que acabó siendo sobre las herramientas que conservo por costumbre.'),
  cover: {
    nodes: [
      { id: 'brands', art: 'layers', text: t('Many brands', 'Muchas marcas') },
      { id: 'sass', art: 'file', kind: 'ghost', text: t('Sass, just in case', 'Sass, por si acaso') },
      { id: 'css', art: 'components', kind: 'go', text: t('CSS variables', 'Variables CSS') },
    ],
    edges: [['brands', 'sass', null, 'weak'], ['brands', 'css']],
  },
  pills: [
    {
      id: 'thesis',
      kicker: t('Thesis', 'Tesis'),
      lines: [
        t('I needed many themes.', 'Necesitaba muchos temas.'),
        t('I needed functions.', 'Necesitaba funciones.'),
        t('That meant Sass.', 'Eso era Sass.'),
      ],
      figure: {
        type: 'board', id: 'sass-thesis', direction: 'down',
        name: t('Why I chose Sass', 'Por qué elegí Sass'),
        nodes: [
          { id: 'brands', art: 'layers', text: t('Many brands', 'Muchas marcas') },
          { id: 'sass', art: 'file', kind: 'go', text: t('Sass decides for each one', 'Sass decide para cada una') },
          { id: 'out', art: 'components', shape: 'stack', text: t('One stylesheet per brand', 'Una hoja de estilos por marca') },
        ],
        edges: [['brands', 'sass'], ['sass', 'out']],
      },
      caption: t('What I had in mind when I started SYX.', 'Lo que tenía en la cabeza al empezar SYX.'),
      text: t('I came from <a href="case-42ds.html">42DS</a>, where one system dresses many newspapers. From that experience, Sass looked like the best way to handle several brands. It also gave me things that I thought CSS could not do, such as functions.', 'Venía de <a href="case-42ds.html">42DS</a>, donde un mismo sistema viste a muchas cabeceras. Con esa experiencia, Sass me parecía la mejor manera de llevar varias marcas. Además me daba cosas que, según creía, CSS no permitía, como las funciones.'),
      tryIt: t('Pick a tool from your project and write down why you chose it.', 'Elige una herramienta de tu proyecto y apunta por qué la escogiste.'),
    },
    {
      id: 'antithesis',
      kicker: t('Antithesis', 'Antítesis'),
      lines: [
        t('Three functions.', 'Tres funciones.'),
        t('None of them makes a theme.', 'Ninguna hace un tema.'),
        t('CSS was doing that.', 'De eso se encargaba CSS.'),
      ],
      figure: {
        type: 'board', id: 'sass-antithesis', direction: 'down',
        name: t('What the code says', 'Lo que dice el código'),
        nodes: [
          { id: 'brands', art: 'layers', text: t('Many brands', 'Muchas marcas') },
          { id: 'sass', art: 'file', kind: 'ghost', text: t('Sass passes the name along', 'Sass solo pasa el nombre') },
          { id: 'css', art: 'components', kind: 'go', text: t('CSS variables change the look', 'Las variables CSS cambian el aspecto') },
        ],
        edges: [['brands', 'sass', null, 'weak'], ['brands', 'css']],
      },
      caption: t('Counted in the SYX repository on 31 December 2026.', 'Contado en el repositorio de SYX el 31 de diciembre de 2026.'),
      text: t('In <a href="case-syx.html">SYX</a>, the <code>$theme</code> parameter appears on 234 lines. Only one place asks what it is worth, and it belongs to the documentation website. I compared the compiled CSS of six themes. Leaving the variables aside, no more than 18 rules out of some 1,400 change from the first theme to any other.', 'En <a href="case-syx.html">SYX</a>, el parámetro <code>$theme</code> sale en 234 líneas. Solo un sitio pregunta cuánto vale, y es de la web de documentación. Comparé el CSS compilado de seis temas. Quitando las variables, del primero a cualquier otro cambian como mucho 18 reglas de unas 1.400.'),
      tryIt: t('Search your code for that reason. See if it is still there.', 'Busca ese motivo en tu código. Mira si sigue ahí.'),
    },
    {
      id: 'answer',
      kicker: t('Answer', 'Respuesta'),
      lines: [
        t('It was no accident.', 'No fue casualidad.'),
        t('I had seen the other way.', 'Ya había visto el otro camino.'),
        t('I did not want to repeat it.', 'No quería repetirlo.'),
      ],
      figure: {
        type: 'board', id: 'sass-answer', direction: 'down',
        name: t('Two ways to handle a brand', 'Dos maneras de llevar una marca'),
        frames: [
          { name: t('42DS', '42DS'), nodes: ['ask', 'write'] },
          { name: t('SYX', 'SYX'), nodes: ['same', 'values'] },
        ],
        nodes: [
          { id: 'ask', art: 'branch', shape: 'stack', text: t('Components ask the brand', 'Hay componentes que preguntan la marca') },
          { id: 'write', art: 'file', text: t('Sass writes its rules', 'Sass escribe sus reglas') },
          { id: 'same', art: 'button', text: t('The component does not ask', 'El componente no pregunta') },
          { id: 'values', art: 'layers', kind: 'go', text: t('The theme gives it values', 'El tema le da los valores') },
        ],
        edges: [['ask', 'write'], ['values', 'same']],
      },
      caption: t('Both compile with Sass. Only the first one needs it to tell brands apart.', 'Los dos se compilan con Sass. Solo el primero lo necesita para distinguir marcas.'),
      text: t('42DS has hundreds of conditions in Sass that ask which brand it is. That is why I moved the brands of SYX to CSS variables, and I did it on purpose. I changed the solution and kept the tool of the previous one.', 'En 42DS hay cientos de condiciones en Sass que preguntan de qué marca se trata. Por eso llevé las marcas de SYX a variables CSS, y lo hice a propósito. Cambié la solución y me quedé con la herramienta de la anterior.'),
      tryIt: t('Look for a decision you brought from another project without checking it.', 'Busca una decisión que trajeras de otro proyecto sin revisarla.'),
    },
    {
      id: 'synthesis',
      kicker: t('Synthesis', 'Síntesis'),
      lines: [
        t('I asked if Sass would die.', 'Preguntaba si Sass iba a morir.'),
        t('I was looking at the wrong thing.', 'Miraba donde no era.'),
        t('The problem had already gone.', 'El problema ya se había ido.'),
      ],
      figure: {
        type: 'board', id: 'sass-synthesis', direction: 'down',
        name: t('How I would look at it now', 'Cómo lo miro ahora'),
        nodes: [
          { id: 'tool', art: 'file', text: t('A tool I use', 'Una herramienta que uso') },
          { id: 'why', shape: 'diamond', text: t('Is the problem still there?', '¿Sigue el problema?') },
          { id: 'keep', art: 'lock', kind: 'go', text: t('It stays', 'Se queda') },
          { id: 'again', art: 'search', kind: 'key', text: t('I choose again', 'Vuelvo a elegir') },
        ],
        edges: [['tool', 'why'], ['why', 'keep', t('yes', 'sí')], ['why', 'again', t('no', 'no')]],
      },
      caption: t('In the first drawing the tool came with the answer. Here it has to give a reason.', 'En el primer dibujo la herramienta venía con la respuesta. Aquí tiene que dar un motivo.'),
      text: t('Sass is not dying: version 2 came out this December. But I chose it to handle brands and I ended up handling them with CSS. What I ask myself now is how many of my tools are still there for a problem I no longer have.', 'Sass no se está muriendo: la versión 2 ha salido este diciembre. Pero lo elegí para resolver las marcas y acabé resolviéndolas con CSS. Lo que me pregunto ahora es cuántas de mis herramientas siguen ahí por un problema que ya no tengo.'),
      tryIt: t('Next to each dependency, write the problem it solves today.', 'Al lado de cada dependencia, escribe qué problema resuelve hoy.'),
    },
    {
      id: 'open',
      kicker: t('Open', 'Abierto'),
      lines: [
        t('For themes, not any more.', 'Para los temas, ya no.'),
        t('For mixins, still yes.', 'Para los mixins, todavía sí.'),
        t('Would I choose it again?', '¿Volvería a elegirlo?'),
      ],
      figure: {
        type: 'board', id: 'sass-open', direction: 'down',
        name: t('Where Sass makes sense today', 'Dónde tiene sentido Sass hoy'),
        frames: [
          { name: t('CSS does it', 'Ya lo hace CSS'), nodes: ['themes', 'colour', 'nesting'] },
          { name: t('Sass still does it', 'Aún lo hace Sass'), nodes: ['mixins', 'media', 'errors'] },
        ],
        nodes: [
          { id: 'themes', art: 'layers', kind: 'go', text: t('Themes and brands', 'Temas y marcas') },
          { id: 'colour', art: 'components', kind: 'go', text: t('Colour mixing', 'Mezclar colores') },
          { id: 'nesting', art: 'branch', kind: 'go', text: t('Nesting', 'Anidado') },
          { id: 'mixins', art: 'file', text: t('Mixins', 'Mixins') },
          { id: 'media', art: 'gauge', text: t('Named breakpoints', 'Breakpoints con nombre') },
          { id: 'errors', art: 'stop', text: t('Errors that stop the build', 'Errores que paran la compilación') },
        ],
        edges: [['themes', 'colour', null, { ends: 'none' }], ['colour', 'nesting', null, { ends: 'none' }], ['mixins', 'media', null, { ends: 'none' }], ['media', 'errors', null, { ends: 'none' }]],
      },
      caption: t('No browser has mixins or named breakpoints on by default. MDN compatibility data, 17 December 2026.', 'Ningún navegador trae activados los mixins ni los breakpoints con nombre. Datos de compatibilidad de MDN, 17 de diciembre de 2026.'),
      text: t('Today Sass is no longer needed for themes, colours or nesting. It does make sense for the 188 mixins of SYX, for its breakpoints and for stopping the build when a name is wrong. Functions are halfway: they work in Chrome and Safari, but not in Firefox. I would not rewrite what works. If I started from scratch, I am not sure that I would begin with Sass.', 'Hoy Sass ya no hace falta para los temas, los colores o el anidado. Sí tiene sentido para los 188 mixins de SYX, para sus breakpoints y para parar la compilación cuando un nombre está mal. Las funciones van a medias: funcionan en Chrome y Safari, pero no en Firefox. No reescribiría lo que funciona. Si empezara de cero, no tengo claro que lo hiciera con Sass.'),
      tryIt: t('Make those two lists for a tool of yours: what it still gives you and what you already have without it.', 'Haz esas dos listas con una herramienta tuya: lo que aún te da y lo que ya tienes sin ella.'),
    },
  ],
  closing: t('I was asking how long Sass had left. I had not asked what I still wanted it for.', 'Me preguntaba cuánto le quedaba a Sass. No me había preguntado para qué lo seguía queriendo.'),
  credit: t('This note comes from a conversation with an AI, Claude. The doubt, the reasons for choosing Sass and the decision to move the brands to CSS are mine. Claude checked the state of CSS, counted what the code of both systems says, raised the objections, proposed the synthesis, which I accepted, and wrote the draft.', 'Esta nota sale de una conversación con una IA, Claude. La duda, los motivos para elegir Sass y la decisión de llevar las marcas a CSS son míos. Claude comprobó el estado de CSS, contó lo que dice el código de los dos sistemas, puso las objeciones, propuso la síntesis, que yo acepté, y escribió el borrador.'),
};
