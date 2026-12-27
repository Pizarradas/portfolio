// Los tableros del muestrario (writing/boards.html, solo en local). Sirve para elegir
// la forma mirando y para ver de un vistazo si un cambio del motor rompe alguna.
export const SAMPLES = [
  {
    kicker: 'Formas', title: 'La forma dice qué es.',
    use: 'Paso, actor, pregunta, estado, dato, fichero, montón y nota. Se elige por lo que la pieza es, no para variar.',
    board: {
      id: 's-shapes', name: 'shape',
      nodes: [
        { id: 'pill', art: 'person', shape: 'pill', text: 'pill: quién actúa' }, { id: 'box', art: 'agent', text: 'box: un paso' },
        { id: 'diamond', shape: 'diamond', text: 'diamond: una pregunta' }, { id: 'circle', shape: 'circle', text: 'circle: un estado' },
        { id: 'doc', art: 'file', shape: 'doc', text: 'doc: un fichero' }, { id: 'stack', art: 'components', shape: 'stack', text: 'stack: varias iguales' },
        { id: 'data', art: 'layers', shape: 'data', text: 'data: lo que otros leen' }, { id: 'note', kind: 'note', text: 'note: un comentario' },
      ],
      edges: [['pill', 'diamond'], ['box', 'circle'], ['diamond', 'doc'], ['circle', 'stack'], ['doc', 'data'], ['stack', 'note', null, { ends: 'none', line: 'weak' }]],
    },
  },
  {
    kicker: 'Dibujos', title: 'El dibujo dice de qué se habla.',
    use: 'Se pide con art. En una pieza ancha va en un panel; en una estrecha, en una franja; en una píldora, en un medallón. Los trazos están en scripts/writing/art.mjs.',
    board: {
      id: 's-art', name: 'art',
      frames: [{ name: 'Quién', nodes: ['person', 'agent'] }, { name: 'Qué', nodes: ['file', 'guide', 'components', 'layers'] }, { name: 'Qué, y qué le pasa', nodes: ['button', 'new', 'missing', 'lock'] }, { name: 'Qué ocurre', nodes: ['branch', 'merge', 'advice', 'search'] }, { name: 'Qué se mide', nodes: ['scan', 'unseen', 'stop', 'gauge'] }, { name: 'Tiempo', nodes: ['clock', 'loop'] }],
      nodes: [{ id: 'person', art: 'person', kind: 'code', text: 'person' }, { id: 'agent', art: 'agent', kind: 'code', text: 'agent' }, { id: 'file', art: 'file', kind: 'code', text: 'file' }, { id: 'guide', art: 'guide', kind: 'code', text: 'guide' }, { id: 'components', art: 'components', kind: 'code', text: 'components' }, { id: 'layers', art: 'layers', kind: 'code', text: 'layers' }, { id: 'button', art: 'button', kind: 'code', text: 'button' }, { id: 'new', art: 'new', kind: 'code', text: 'new' }, { id: 'missing', art: 'missing', kind: 'code', text: 'missing' }, { id: 'lock', art: 'lock', kind: 'code', text: 'lock' }, { id: 'branch', art: 'branch', kind: 'code', text: 'branch' }, { id: 'merge', art: 'merge', kind: 'code', text: 'merge' }, { id: 'advice', art: 'advice', kind: 'code', text: 'advice' }, { id: 'search', art: 'search', kind: 'code', text: 'search' }, { id: 'scan', art: 'scan', kind: 'code', text: 'scan' }, { id: 'unseen', art: 'unseen', kind: 'code', text: 'unseen' }, { id: 'stop', art: 'stop', kind: 'code', text: 'stop' }, { id: 'gauge', art: 'gauge', kind: 'code', text: 'gauge' }, { id: 'clock', art: 'clock', kind: 'code', text: 'clock' }, { id: 'loop', art: 'loop', kind: 'code', text: 'loop' }],
      edges: [['person', 'agent', null, { ends: 'none' }], ['file', 'guide', null, { ends: 'none' }], ['guide', 'components', null, { ends: 'none' }], ['components', 'layers', null, { ends: 'none' }], ['button', 'new', null, { ends: 'none' }], ['new', 'missing', null, { ends: 'none' }], ['missing', 'lock', null, { ends: 'none' }], ['branch', 'merge', null, { ends: 'none' }], ['merge', 'advice', null, { ends: 'none' }], ['advice', 'search', null, { ends: 'none' }], ['scan', 'unseen', null, { ends: 'none' }], ['unseen', 'stop', null, { ends: 'none' }], ['stop', 'gauge', null, { ends: 'none' }], ['clock', 'loop', null, { ends: 'none' }]],
    },
  },
  {
    kicker: 'Tono y contorno', title: 'El color dice cuánto vale.',
    use: 'Verde: existe, pasa o tiene vía libre. Azul: la conclusión, una por tablero. Discontinuo: falta. Grueso: el límite.',
    board: {
      id: 's-tones', name: 'tone y line',
      frames: [{ name: 'Tono', nodes: ['plain', 'go', 'key'] }, { name: 'Contorno', nodes: ['dashed', 'bold', 'code'], line: 'dashed' }],
      nodes: [
        { id: 'plain', text: 'plain' }, { id: 'go', kind: 'go', text: 'go' }, { id: 'key', kind: 'key', text: 'key' },
        { id: 'dashed', line: 'dashed', text: 'dashed' }, { id: 'bold', line: 'bold', text: 'bold' }, { id: 'code', kind: 'code', text: 'code' },
      ],
      edges: [['plain', 'go'], ['go', 'key', null, { ends: 'both' }], ['dashed', 'bold', null, 'weak'], ['bold', 'code', null, { ends: 'none' }]],
    },
  },
  {
    kicker: 'Vertical', title: 'De arriba abajo.',
    use: 'Para una decisión con dos salidas, o cuando los pasos son pocos y las frases largas. Es la dirección que ya usa el móvil.',
    board: {
      id: 's-down', name: 'direction: down', direction: 'down',
      nodes: [
        { id: 'a', art: 'agent', shape: 'pill', text: 'El agente propone un cambio' }, { id: 'b', shape: 'diamond', text: '¿Pasa las reglas?' },
        { id: 'c', art: 'person', kind: 'go', text: 'Lo revisa una persona' }, { id: 'd', art: 'loop', line: 'dashed', text: 'Vuelve al agente' },
      ],
      edges: [['a', 'b'], ['b', 'c', 'sí'], ['b', 'd', 'no']],
    },
  },
  {
    kicker: 'Columnas', title: 'Caminos en paralelo.',
    use: 'Los marcos, uno al lado del otro. En horizontal se apilan como carriles. Un marco también puede llevar contorno.',
    board: {
      id: 's-columns', name: 'frames + direction: down', direction: 'down',
      frames: [{ name: 'Antes', nodes: ['a', 'b'], line: 'dashed' }, { name: 'Ahora', nodes: ['c', 'd'] }, { name: 'Después', nodes: ['e', 'f'] }],
      nodes: [
        { id: 'a', shape: 'doc', art: 'guide', text: 'Una guía' }, { id: 'b', kind: 'ghost', art: 'unseen', text: 'Nadie la comprueba' },
        { id: 'c', shape: 'doc', art: 'file', text: 'Una regla' }, { id: 'd', kind: 'go', art: 'search', text: 'Un script la comprueba' },
        { id: 'e', shape: 'data', art: 'layers', text: 'Un registro' }, { id: 'f', kind: 'key', shape: 'pill', art: 'person', text: 'Una persona decide' },
      ],
      edges: [['a', 'b', null, 'weak'], ['c', 'd'], ['e', 'f']],
    },
  },
  {
    kicker: 'Ciclo', title: 'Lo que vuelve a empezar.',
    use: 'De tres a seis partes en corro. Las flechas salen solas. En el móvil es una columna con una flecha de vuelta.',
    board: {
      id: 's-cycle', name: 'layout: cycle', layout: 'cycle',
      nodes: [{ id: 'a', shape: 'pill', text: 'Escribir' }, { id: 'b', shape: 'pill', kind: 'go', text: 'Comprobar' }, { id: 'c', shape: 'pill', text: 'Usar' }, { id: 'd', shape: 'pill', text: 'Medir' }, { id: 'e', shape: 'pill', kind: 'key', text: 'Decidir' }],
    },
  },
  {
    kicker: 'Matriz', title: 'Dos preguntas a la vez.',
    use: 'Cuando lo que importa es en qué casilla cae cada cosa. Cada pieza dice su sitio con at: [x, y].',
    board: {
      id: 's-matrix', name: 'layout: matrix', layout: 'matrix',
      axes: { x: ['Llega a poco', 'Llega a mucho'], y: ['Fácil de deshacer', 'Difícil de deshacer'] },
      nodes: [
        { id: 'a', at: [0, 0], kind: 'go', art: 'file', text: 'Un informe' }, { id: 'b', at: [1, 0], art: 'components', shape: 'stack', text: 'Los componentes' },
        { id: 'c', at: [0, 1], art: 'stop', text: 'Borrar un fichero' }, { id: 'd', at: [1, 1], kind: 'key', shape: 'data', art: 'layers', text: 'Los tokens' },
      ],
    },
  },
  {
    kicker: 'Dentro de', title: 'Un contorno dentro de otro.',
    use: 'Para lo que contiene a lo demás: capas, permisos, alcance. De fuera adentro, hasta cinco niveles.',
    board: {
      id: 's-nest', name: 'layout: nest', layout: 'nest',
      nodes: [{ id: 'a', text: 'El sistema' }, { id: 'b', line: 'dashed', text: 'Los componentes' }, { id: 'c', kind: 'key', shape: 'pill', text: 'El token que usan todos' }],
    },
  },
];
