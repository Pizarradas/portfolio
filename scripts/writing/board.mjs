// Dibuja un tablero: cajas, flechas y marcos escritos como datos.
//
// Lo llama build-writing.mjs con la figura `board` de un artículo. Cómo se escribe
// uno: .claude/skills/writing/SKILL.md.
//
// elkjs corre aquí, en build, y la
// página recibe SVG plano. Dos cosas cambian respecto a aquel:
//
//   · El texto va en `<foreignObject>`, no en `<text>`. Una idea es una frase y
//     tiene que partirse en líneas, y en español parte por otro sitio: lo hace el
//     navegador. Aquí solo se reserva el alto, con la lengua que más ocupe.
//   · El estrecho es el mismo grafo hacia abajo, no una lista: las bifurcaciones
//     son el pensamiento y no se pueden perder en un móvil.
//
// Lo que se puede decir con un tablero son cuatro cosas independientes, como en
// FigJam: la forma (qué es), el tono (qué valor tiene), el contorno (si existe) y la
// composición (cómo se relaciona). El muestrario, en writing/boards.html.
//
// Cada tablero sale también escrito como lista de relaciones, para quien no ve
// el dibujo. Sale de los mismos datos, así que no puede contar otra cosa.

import ELK from 'elkjs';
import { ARTS } from './art.mjs';

const elk = new ELK();

// Inglés → español, solo para reservar el alto con la lengua más larga.
let DICT = {};

/* ------------------------------------------------------------ dimensiones */

// Unidades del dibujo, escala S(n) = ∛φⁿ sobre 12 (PROPORTIONS §1): texto S(1),
// etiqueta S(0). El CSS pone color, familia y peso; la geometría es de aquí.
const TEXT = 14.1;
const LABEL = 12;
const LEADING = 1.382;
const PAD = 12.6; // E(−1) × 16
const FRAME_HEAD = 36;

// Ancho medio de carácter. Pasa de la medida real a propósito: si falla, que
// sobre una línea y no que falte.
const CH = { text: 0.55, code: 0.62 };

// Los dos topes salen del sitio que hay: 880px es el contenedor a partir del cual
// se enseña el ancho ($cq-lg); 293, lo que queda en un móvil de 360.
const WIDE = { node: 172, max: 1000, gap: 24, layer: 46, direction: 'RIGHT' };
// Con marcos, las piezas van en carriles que se comparan. Las medidas salen de la
// columna del titular: tres piezas y dos flechas caben en ella sin reducir el texto.
const LANES = { ...WIDE, node: 164, layer: 34 };
// Los mismos marcos en columnas, para lo que se lee de arriba abajo.
const COLUMNS = { ...WIDE, node: 240, layer: 30, direction: 'DOWN' };
// Hasta aquí el dibujo va al lado del texto; más ancho, de lado a lado.
const COLUMN = 640;
// Y hasta aquí se lee ya en un portátil pequeño (1024) sin encoger el texto.
const LAPTOP = 880;
const NARROW = { node: 134, max: 345, gap: 14, layer: 32, direction: 'DOWN', phone: true };

// Atajos: lo que casi siempre quiere decir una pieza. `shape`, `tone` y `line` se
// pueden escribir al lado y mandan sobre el atajo.
const KINDS = {
  idea: { shape: 'box', tone: 'plain', line: 'solid' },
  code: { shape: 'box', tone: 'plain', line: 'solid', mono: true },
  note: { shape: 'note', tone: 'soft', line: 'none' },
  ghost: { shape: 'box', tone: 'plain', line: 'dashed' },
  go: { shape: 'box', tone: 'go', line: 'solid' },
  key: { shape: 'box', tone: 'key', line: 'solid' },
};
const TONES = new Set(['plain', 'soft', 'go', 'key']);
const LINES = new Set(['solid', 'dashed', 'bold', 'none']);
const LAYOUTS = new Set(['flow', 'cycle', 'matrix', 'nest']);

// La sombra dura de SYX (`--semantic-shadow-hard-offset`, 4px). Lo que no existe no
// da sombra, un comentario tampoco, y un montón ya tiene detrás a los demás.
const SHADOW = 4;
const flat = n => n.line === 'dashed' || n.shape === 'note' || n.shape === 'stack';

// Un tablero que ocupa las dos columnas se amplía un √φ si hay sitio: a su tamaño
// natural quedaba perdido en el centro del papel.
// `full` lo pide para uno estrecho: en un caso, todos van a lo ancho.
const GROW = 1.272, ROOM = 1120;

const lines = (text, inner, ch) => {
  const room = Math.floor(inner / (TEXT * ch));
  let count = 1, used = 0;
  for (const word of text.split(/\s+/)) {
    if (used && used + 1 + word.length > room) { count++; used = word.length; }
    else used += (used ? 1 : 0) + word.length;
  }
  return count;
};

/* ------------------------------------------------------------------ formas */

const n1 = v => Number(v.toFixed(1));
const FOLD = 14;  // la esquina doblada de un documento
const CAP = 9;    // media tapa de un tambor
const RING = 7;   // y la distancia de su aro
const BACK = 4;   // lo que asoma cada copia de un montón

// Cada forma dice su contorno, dónde cabe el texto y cuánto alto pide. `detail` es
// el trazo que la distingue y no forma parte del contorno.
const SHAPES = {
  // Un paso, una cosa cualquiera.
  box: {
    inner: w => w - PAD * 2, tall: t => t + PAD * 2,
    path: (x, y, w, h) => `M${x + 2} ${y}H${x + w - 2}Q${x + w} ${y} ${x + w} ${y + 2}V${y + h - 2}Q${x + w} ${y + h} ${x + w - 2} ${y + h}H${x + 2}Q${x} ${y + h} ${x} ${y + h - 2}V${y + 2}Q${x} ${y} ${x + 2} ${y}Z`,
  },
  // Quien actúa, o dónde empieza y acaba.
  pill: {
    centred: true, inner: w => w - PAD * 3, tall: t => t + PAD * 2,
    path: (x, y, w, h) => { const r = Math.min(h / 2, 34); return `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`; },
  },
  // Una pregunta. En un rombo, el texto usa el 62% del ancho y el 38% del alto.
  diamond: {
    centred: true, inner: w => w * 0.62, tall: t => t / 0.38,
    path: (x, y, w, h) => `M${x + w / 2} ${y}L${x + w} ${y + h / 2}L${x + w / 2} ${y + h}L${x} ${y + h / 2}Z`,
    hair: 0.9,
    reach: (dx, dy, w, h) => [w / 2 * (1 - Math.abs(dy) / (h / 2)), h / 2 * (1 - Math.abs(dx) / (w / 2))],
  },
  // Un estado, una parte de un ciclo.
  circle: {
    centred: true, round: true, inner: w => w * 0.74,
    path: (x, y, w, h) => `M${x} ${y + h / 2}A${w / 2} ${h / 2} 0 1 1 ${x + w} ${y + h / 2}A${w / 2} ${h / 2} 0 1 1 ${x} ${y + h / 2}Z`,
    hair: 0.9,
    reach: (dx, dy, w, h) => [w / 2 * Math.sqrt(Math.max(0, 1 - (dy / (h / 2)) ** 2)), h / 2 * Math.sqrt(Math.max(0, 1 - (dx / (w / 2)) ** 2))],
  },
  // Lo que se guarda y otros leen: un tambor tumbado. De pie, a este ancho, la tapa
  // se aplastaba y parecía un error.
  data: {
    inner: w => w - PAD * 2 - CAP * 3 - RING, tall: t => t + PAD * 2, left: CAP, right: CAP * 2 + RING,
    path: (x, y, w, h) => `M${x + CAP} ${y}H${x + w - CAP}A${CAP} ${h / 2} 0 0 1 ${x + w - CAP} ${y + h}H${x + CAP}A${CAP} ${h / 2} 0 0 1 ${x + CAP} ${y}Z`,
    detail: (x, y, w, h) => [0, RING].map(d => `M${x + w - CAP - d} ${y}A${CAP} ${h / 2} 0 0 0 ${x + w - CAP - d} ${y + h}`).join(''),
  },
  // Un fichero.
  doc: {
    inner: w => w - PAD * 2 - FOLD / 2, tall: t => t + PAD * 2,
    path: (x, y, w, h) => `M${x} ${y}H${x + w - FOLD}L${x + w} ${y + FOLD}V${y + h}H${x}Z`,
    detail: (x, y, w) => `M${x + w - FOLD} ${y}V${y + FOLD}H${x + w}`,
  },
  // Varias cosas iguales.
  stack: {
    inner: w => w - PAD * 2 - BACK * 2, tall: t => t + PAD * 2 + BACK * 2, right: BACK * 2, bottom: BACK * 2,
    path: (x, y, w, h) => SHAPES.box.path(x, y, w - BACK * 2, h - BACK * 2),
    back: (x, y, w, h) => [2, 1].map(i => SHAPES.box.path(x + BACK * i, y + BACK * i, w - BACK * 2, h - BACK * 2)),
  },
  // Un comentario al margen: un papel con la esquina cortada.
  note: {
    inner: w => w - PAD * 2, tall: t => t + PAD * 2,
    path: (x, y, w, h) => `M${x} ${y}H${x + w}V${y + h - FOLD}L${x + w - FOLD} ${y + h}H${x}Z`,
    detail: (x, y, w, h) => `M${x + w} ${y + h - FOLD}H${x + w - FOLD}V${y + h}`,
  },
};

// Dónde va el dibujo de una pieza (art.mjs): en un panel a la izquierda si hay ancho,
// en una franja arriba si no lo hay y, en quien actúa, en un medallón.
const SIDE = 54, BAND = 48, MEDAL = 52, ROOMY = 200;
const seat = (n, width) => !n.art ? null : n.shape === 'pill' ? (width >= 160 ? 'medal' : null) : width >= ROOMY ? 'side' : 'band';

const size = (n, width) => {
  const s = SHAPES[n.shape];
  const rows = inner => Math.max(...[n.text, DICT[n.text] || ''].map(t => lines(t, inner, n.mono ? CH.code : CH.text)));
  if (!s.round) {
    const at = seat(n, width);
    const inner = at === 'medal' ? width - MEDAL - PAD * 1.6 : s.inner(width) - (at === 'side' ? SIDE : 0);
    const height = s.tall(rows(inner) * TEXT * LEADING) + (at === 'band' ? BAND : 0);
    return { width, height: Math.ceil(Math.max(height, at === 'side' ? 58 + (s.bottom || 0) : at === 'medal' ? 56 : 0)) };
  }
  // Un círculo crece hasta que cabe la frase; nunca pasa a ser un óvalo.
  const longest = Math.max(...`${n.text} ${DICT[n.text] || ''}`.split(/\s+/).map(word => word.length)) * TEXT * CH.text;
  let d = 96;
  while (s.inner(d) < longest || rows(s.inner(d)) * TEXT * LEADING > d * 0.66) d += 4;
  return { width: d, height: d };
};

// El panel del dibujo sigue la silueta de la pieza: [relleno, línea que lo separa].
const panel = (shape, at, x, y, w, h) => {
  if (shape === 'data' && at === 'side') {
    const edge = x + SIDE + CAP;
    return [`M${x + CAP} ${y}H${edge}A${CAP} ${h / 2} 0 0 0 ${edge} ${y + h}H${x + CAP}A${CAP} ${h / 2} 0 0 1 ${x + CAP} ${y}Z`, `M${edge} ${y}A${CAP} ${h / 2} 0 0 0 ${edge} ${y + h}`];
  }
  if (at === 'side') return [`M${x + 2} ${y}H${x + SIDE}V${y + h}H${x + 2}Q${x} ${y + h} ${x} ${y + h - 2}V${y + 2}Q${x} ${y} ${x + 2} ${y}Z`, `M${x + SIDE} ${y}V${y + h}`];
  if (shape === 'data') {
    // La franja corta el tambor: sus extremos son los de la elipse a esa altura, y
    // acaba en el aro para no teñir la tapa.
    const cut = CAP * Math.sqrt(1 - ((h / 2 - BAND) / (h / 2)) ** 2), ring = x + w - CAP - RING;
    return [`M${x + CAP} ${y}H${ring}A${CAP} ${h / 2} 0 0 0 ${ring - cut} ${y + BAND}H${x + CAP - cut}A${CAP} ${h / 2} 0 0 1 ${x + CAP} ${y}Z`, `M${x + CAP - cut} ${y + BAND}H${ring - cut}`];
  }
  const corner = shape === 'doc' ? `H${x + w - FOLD}L${x + w} ${y + FOLD}` : `H${x + w - 2}Q${x + w} ${y} ${x + w} ${y + 2}`;
  return [`M${x + 2} ${y}${corner}V${y + BAND}H${x}V${y + 2}Q${x} ${y} ${x + 2} ${y}Z`, `M${x} ${y + BAND}H${x + w}`];
};

// Un dibujo centrado en un punto.
const art = (name, cx, cy, side) => {
  const k = side / 32;
  return `<g class="atom-board-art" transform="translate(${n1(cx - side / 2)} ${n1(cy - side / 2)}) scale(${Number(k.toFixed(3))})">` +
    ARTS[name].map(([kind, d]) => `<path${kind ? ` class="is-${kind}"` : ''} d="${d}"></path>`).join('') + '</g>';
};

// Todas las etiquetas de un tablero reservan el mismo ancho, el de la más larga:
// así las columnas de dos marcos que se comparan caen en la misma vertical.
const labelWidth = b => Math.ceil(Math.max(0, ...b.edges.map(e => e[2]).filter(Boolean)
  .flatMap(s => [s.length, (DICT[s] || '').length])) * LABEL * 0.62 + 10);

/* -------------------------------------------------------------- validación */

function validate(b) {
  const fail = m => { throw new Error(`board «${b.id}»: ${m}`); };
  const ids = new Set(b.nodes.map(n => n.id));
  if (ids.size !== b.nodes.length) fail('hay dos nodos con el mismo id');
  if (!LAYOUTS.has(b.layout)) fail(`no existe la composición «${b.layout}»`);
  if (!['right', 'down'].includes(b.direction)) fail(`la dirección es right o down, no «${b.direction}»`);
  for (const n of b.nodes) {
    if (!SHAPES[n.shape]) fail(`el nodo ${n.id} tiene una forma que no existe: ${n.shape}`);
    if (!TONES.has(n.tone)) fail(`el nodo ${n.id} tiene un tono que no existe: ${n.tone}`);
    if (n.art && !ARTS[n.art]) fail(`el nodo ${n.id} pide un dibujo que no existe: ${n.art}`);
    if (n.art && SHAPES[n.shape].reach) fail(`en un ${n.shape} no cabe un dibujo (${n.id})`);
    if (!LINES.has(n.line)) fail(`el nodo ${n.id} tiene un contorno que no existe: ${n.line}`);
  }
  for (const [from, to] of b.edges) for (const id of [from, to]) if (!ids.has(id)) fail(`una flecha apunta a ${id}, que no existe`);
  for (const f of b.frames || []) for (const id of f.nodes) if (!ids.has(id)) fail(`el marco ${f.name} incluye ${id}, que no existe`);
  if (b.layout === 'cycle' && (b.nodes.length < 3 || b.nodes.length > 6)) fail('un ciclo tiene de 3 a 6 partes');
  if (b.layout === 'cycle') {
    const at = Object.fromEntries(b.nodes.map((n, i) => [n.id, i]));
    for (const [f, t] of b.edges) if ((at[f] + 1) % b.nodes.length !== at[t]) fail(`en un ciclo cada pieza lleva a la siguiente, y ${f} salta a ${t}`);
  }
  if (b.layout === 'nest' && (b.nodes.length < 2 || b.nodes.length > 5)) fail('un «dentro de» tiene de 2 a 5 niveles');
  if (b.layout === 'matrix') {
    if (b.axes?.x?.length !== 2 || b.axes?.y?.length !== 2) fail('una matriz necesita axes: { x: [poco, mucho], y: [poco, mucho] }');
    for (const n of b.nodes) if (![0, 1].includes(n.at?.[0]) || ![0, 1].includes(n.at?.[1])) fail(`${n.id} necesita at: [0 o 1, 0 o 1]`);
  }
  // BRAND.md §4: si dos cosas van en azul, una de las dos no es la importante.
  if (b.nodes.filter(n => n.tone === 'key').length > 1) fail('solo puede haber una conclusión (key)');
}

// Lo que el autor escribe, con los atajos y los valores por defecto resueltos.
function normal(b) {
  const nodes = b.nodes.map(n => {
    if (n.kind && !KINDS[n.kind]) throw new Error(`board «${b.id}»: el nodo ${n.id} es de un tipo que no existe: ${n.kind}`);
    return { ...KINDS[n.kind || 'idea'], ...n };
  });
  const layout = b.layout || 'flow';
  const around = layout === 'cycle' && !b.edges ? nodes.map((n, i) => [n.id, nodes[(i + 1) % nodes.length].id]) : [];
  const edges = (b.edges || around).map(([f, t, label, o]) => [f, t, label, typeof o === 'string' ? { line: o } : o || {}]);
  return { ...b, nodes, edges, layout, direction: b.direction || 'right' };
}

// Cuántas flechas hay hasta cada pieza. Las que cierran un ciclo no cuentan: con
// ellas, la profundidad no acabaría nunca.
function depths(b) {
  const state = {}, back = new Set();
  const visit = id => {
    state[id] = 1;
    b.edges.forEach(([f, t], i) => { if (f !== id) return; if (state[t] === 1) back.add(i); else if (!state[t]) visit(t); });
    state[id] = 2;
  };
  for (const n of b.nodes) if (!state[n.id]) visit(n.id);
  const deep = Object.fromEntries(b.nodes.map(n => [n.id, 0]));
  for (let k = 0; k < b.nodes.length; k++) b.edges.forEach(([f, t], i) => { if (!back.has(i)) deep[t] = Math.max(deep[t], deep[f] + 1); });
  return deep;
}

/* ------------------------------------------------------------------ layout */

// Marcos que no se tocan: se comparan, y comparar es leer uno debajo de otro. ELK
// los reparte a lo ancho, así que cada uno se calcula por separado y se apilan
// aquí, todos con el ancho del mayor.
async function layout(b, v) {
  const frameOf = id => (b.frames || []).findIndex(f => f.nodes.includes(id));
  const apart = b.frames && b.nodes.every(n => frameOf(n.id) >= 0) && b.edges.every(([s, t]) => frameOf(s) === frameOf(t));
  if (!apart) return graph(b, v);

  const parts = await Promise.all(b.frames.map((f, i) => graph(b, v, i)));
  // Carriles uno debajo de otro si se leen a lo ancho; columnas si se leen hacia abajo.
  const side = v.direction === 'DOWN' && !v.phone;
  const [along, across, size_, other] = side ? ['x', 'y', 'width', 'height'] : ['y', 'x', 'height', 'width'];
  const most = Math.max(...parts.map(g => g[other]));
  const shift = (o, d) => {
    if (typeof o[along] === 'number') o[along] += d;
    for (const k of o.children || []) shift(k, d);
    for (const e of o.edges || []) {
      for (const l of e.labels || []) l[along] += d;
      for (const s of e.sections || []) for (const q of [s.startPoint, ...(s.bendPoints || []), s.endPoint]) q[along] += d;
    }
  };
  let at = 0;
  for (const g of parts) {
    shift(g, at);
    for (const k of g.children) k[other] = most - 8;
    at += g[size_] + v.gap;
  }
  return { [size_]: at - v.gap, [other]: most, children: parts.flatMap(g => g.children), edges: parts.flatMap(g => g.edges || []) };
}

/* --------------------------------------------------------- otras formas de estar */

// Un ciclo: las piezas en corro y las flechas sobre el propio corro.
function ring(b) {
  const n = b.nodes.length;
  const boxes = b.nodes.map(k => ({ id: k.id, ...size(k, 150) }));
  const w = Math.max(...boxes.map(k => k.width)), h = Math.max(...boxes.map(k => k.height));
  const rx = Math.max(200, w * 1.25), ry = Math.max(118, h * (n > 4 ? 1.7 : 1.35));
  const turn = i => -Math.PI / 2 + (2 * Math.PI * i) / n;
  const spot = a => ({ x: rx + w / 2 + 4 + rx * Math.cos(a), y: ry + h / 2 + 4 + ry * Math.sin(a) });
  const children = boxes.map((k, i) => { const p = spot(turn(i)); return { ...k, x: p.x - k.width / 2, y: p.y - k.height / 2 }; });
  const index = Object.fromEntries(b.nodes.map((k, i) => [k.id, i]));
  const out = (p, k, m) => p.x < k.x - m || p.x > k.x + k.width + m || p.y < k.y - m || p.y > k.y + k.height + m;
  const edges = b.edges.map(([f, t, label], i) => {
    const from = index[f], to = index[t] <= from ? index[t] + n : index[t];
    const all = Array.from({ length: 121 }, (_, s) => spot(turn(from + ((to - from) * s) / 120)));
    const line = all.filter(p => out(p, children[from], 5) && out(p, children[to % n], 5));
    const mid = line[Math.floor(line.length / 2)];
    const lw = labelWidth(b);
    return { id: `e${i}`, smooth: true, sections: [{ startPoint: line[0], bendPoints: line.slice(1, -1).filter((_, s) => s % 4 === 3), endPoint: line.at(-1) }], labels: label ? [{ x: mid.x - lw / 2, y: mid.y - 9, width: lw, height: 18 }] : [] };
  });
  return { width: rx * 2 + w + 14, height: ry * 2 + h + 14, children, edges };
}

// El mismo ciclo en el móvil: una columna, y la vuelta por un carril a la derecha.
function column(b, v) {
  const width = 252, rail = 22, label = b.edges.some(e => e[2]) ? 26 : 0;
  let y = 2;
  const children = b.nodes.map(n => { const s = size(n, width); const k = { id: n.id, ...s, x: 2 + (width - s.width) / 2, y }; y += s.height + v.layer + label; return k; });
  const lw = labelWidth(b), middle = 2 + width / 2;
  const edges = b.edges.map(([f, t, text], i) => {
    const from = children.find(k => k.id === f), to = children.find(k => k.id === t);
    const down = to.y > from.y;
    const [y1, y2] = down ? [from.y + from.height, to.y] : [from.y + from.height / 2, to.y + to.height / 2];
    const points = down ? [{ x: middle, y: y1 }, { x: middle, y: y2 }]
      : [{ x: from.x + from.width, y: y1 }, { x: 2 + width + rail, y: y1 }, { x: 2 + width + rail, y: y2 }, { x: to.x + to.width, y: y2 }];
    // El rótulo de la vuelta no cabe en el carril: va junto a la última pieza.
    const at = down ? { x: middle - lw / 2, y: (y1 + y2) / 2 - 9 } : { x: 2 + width + rail - lw, y: from.y - 24 };
    return { id: `e${i}`, sections: [{ startPoint: points[0], bendPoints: points.slice(1, -1), endPoint: points.at(-1) }], labels: text ? [{ ...at, width: lw, height: 18 }] : [] };
  });
  return { width: width + rail + 8, height: y - v.layer - label + 8, children, edges };
}

// Una matriz: cuatro casillas y dos ejes. En el móvil, una debajo de otra. El nombre
// de la casilla va en dos líneas, una por eje: en una sola no cabe en los dos idiomas.
const CELL_HEAD = 52;
function quadrants(b, v) {
  const node = v.phone ? 257 : 236, gap = 12, wide = node + PAD * 2, aisle = v.phone ? v.gap : 34;
  const cells = [[0, 1], [1, 1], [0, 0], [1, 0]].map(([x, y]) => {
    let top = CELL_HEAD;
    const children = b.nodes.filter(n => n.at[0] === x && n.at[1] === y).map(n => { const s = size(n, node); const k = { id: n.id, ...s, x: PAD + (node - s.width) / 2, y: top }; top += s.height + gap; return k; });
    return { x, y, children, height: Math.max(top - gap + PAD, CELL_HEAD + 44) };
  });
  const rows = v.phone ? cells.map(c => [c]) : [cells.slice(0, 2), cells.slice(2)];
  const children = [];
  let y = 2;
  const cuts = [];
  for (const row of rows) {
    const height = Math.max(...row.map(c => c.height));
    row.forEach((c, i) => {
      const x = 2 + i * (wide + aisle);
      children.push({ id: `cell-${c.x}-${c.y}`, x, y, width: wide, height, title: [b.axes.y[c.y], b.axes.x[c.x]], children: c.children.map(k => ({ ...k, x: k.x + x, y: k.y + y })) });
    });
    y += height + aisle;
    cuts.push(y - aisle / 2);
  }
  const width = v.phone ? wide + 8 : wide * 2 + aisle + 8, height = y - aisle + 6;
  const axes = v.phone ? [] : [[2, cuts[0], width - 6, cuts[0]], [2 + wide + aisle / 2, height - 6, 2 + wide + aisle / 2, 4]];
  return { width, height, children, edges: [], axes };
}

// Una cosa dentro de otra: cada contorno contiene al siguiente.
function nested(b, v) {
  const full = v.phone ? 287 : 580, side = v.phone ? 10 : 22, head = 38;
  const last = b.nodes.length - 1;
  const core = size(b.nodes[last], full - 8 - side * 2 * last);
  const children = b.nodes.map((n, i) => ({
    id: n.id, shell: i < last,
    x: 2 + side * i, y: 2 + head * i,
    width: full - 8 - side * 2 * i,
    height: core.height + (head + side) * (last - i),
  }));
  children[last].x += (children[last].width - core.width) / 2;
  children[last].width = core.width;
  return { width: full, height: children[0].height + 8, children, edges: [] };
}

function graph(b, v, only = null) {
  const framed = new Set((b.frames || []).flatMap(f => f.nodes));
  // Un nodo sin hermanos en su capa puede ocupar las dos columnas del estrecho.
  const depth = depths(b);
  const alone = n => !framed.has(n.id) && b.nodes.filter(m => depth[m.id] === depth[n.id]).length === 1;
  const own = n => ({ id: n.id, ...size(n, v.phone && (alone(n) || b.frames) ? v.node * 2 + v.gap - v.trim - (b.frames ? PAD * 2 : 0) : v.node) });
  // Las dos salidas de una decisión son iguales: ninguna pesa más por tener más texto.
  // Un rombo o un círculo tienen su propio alto y no estiran a los demás.
  const plain = n => !SHAPES[n.shape].reach;
  const box = n => {
    const k = own(n);
    if (v.direction !== 'DOWN' || !plain(n)) return k;
    return { ...k, height: Math.max(...b.nodes.filter(m => plain(m) && !framed.has(m.id) === !framed.has(n.id) && depth[m.id] === depth[n.id]).map(m => own(m).height)) };
  };
  // Todas las piezas miden lo mismo en vertical: con marcos se leen como una tabla,
  // y tres altos distintos en una fila parecían decir algo.
  if (b.frames) {
    const tall = Math.max(...b.nodes.filter(plain).map(n => own(n).height));
    b = { ...b, tall };
  }
  const mine = id => only === null || b.frames[only].nodes.includes(id);
  const frames = (b.frames || []).map((f, i) => ({
    id: `frame-${i}`,
    // ELK no hereda el hueco entre capas: sin él, las flechas medían 20px.
    layoutOptions: { 'elk.padding': `[top=${FRAME_HEAD},left=${PAD},bottom=${PAD},right=${PAD}]`, 'elk.layered.spacing.nodeNodeBetweenLayers': `${v.layer}`, 'elk.spacing.nodeNode': `${v.gap}` },
    children: b.nodes.filter(n => f.nodes.includes(n.id)).map(n => { const k = box(n); return !plain(n) || v.phone ? k : { ...k, height: b.tall }; }),
  })).filter((_, i) => only === null || i === only);
  return elk.layout({
    id: 'root',
    layoutOptions: {
      'elk.algorithm': 'layered',
      'elk.direction': v.direction,
      'elk.edgeRouting': 'ORTHOGONAL',
      'elk.hierarchyHandling': 'INCLUDE_CHILDREN',
      'elk.layered.considerModelOrder.strategy': 'NODES_AND_EDGES',
      'elk.layered.nodePlacement.strategy': 'BRANDES_KOEPF',
      'elk.layered.nodePlacement.bk.fixedAlignment': 'BALANCED',
      'elk.spacing.nodeNode': `${v.gap}`,
      'elk.layered.spacing.nodeNodeBetweenLayers': `${v.layer}`,
      'elk.spacing.edgeLabel': '4',
      'elk.padding': '[top=2,left=2,bottom=6,right=6]',
      'elk.json.shapeCoords': 'ROOT',
      'elk.json.edgeCoords': 'ROOT',
    },
    children: [...frames, ...b.nodes.filter(n => !framed.has(n.id)).map(box)],
    edges: b.edges.map(([s, t, label], i) => ({
      id: `e${i}`, sources: [s], targets: [t],
      ...(label && { labels: [{ text: label, width: labelWidth(b), height: 18, layoutOptions: { 'elk.edgeLabels.inline': 'true' } }] }),
    })).filter((_, i) => mine(b.edges[i][0])),
  });
}

/* -------------------------------------------------------------- renderizado */

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function svg(b, g, name, v) {
  const byId = Object.fromEntries(b.nodes.map(n => [n.id, n]));
  const w = Math.ceil(g.width), h = Math.ceil(g.height);
  if (w > v.max) throw new Error(`board «${b.id}»: el dibujo ${name} mide ${w} y el tope es ${v.max}. Tiene demasiados pasos seguidos o demasiadas ramas: pártelo en dos.`);
  const arrow = `board-${b.id}-${name}`;

  // El orden en que se lee: marco a marco y, dentro, de la causa al efecto. Lo usa
  // js/writing-figures.js; las piezas van en los pares y las flechas en los impares.
  const step = {};
  if (b.layout !== 'flow') b.nodes.forEach((n, i) => { step[n.id] = i * 2; });
  else {
    const deep = depths(b);
    let base = 0;
    for (const ids of b.frames?.map(f => f.nodes) ?? [b.nodes.map(n => n.id)]) {
      for (const id of ids) step[id] = base + 2 * (deep[id] - Math.min(...ids.map(i => deep[i])));
      base = Math.max(...ids.map(id => step[id])) + 2;
    }
  }

  const box = k => {
    const n = byId[k.id];
    const s = SHAPES[n.shape];
    const [x, y, kw, kh] = [k.x, k.y, k.width, k.height].map(n1);
    const names = ['atom-board-node', `atom-board-node--${n.tone}`, n.line !== 'solid' && `atom-board-node--${n.line}`, n.mono && 'atom-board-node--mono', s.centred && !k.shell && !seat(n, k.width) && 'atom-board-node--centred', k.shell && 'atom-board-node--shell'].filter(Boolean).join(' ');
    const open = `<g class="${names}" data-node="${n.id}" data-step="${step[n.id]}">`;
    const tidy = d => d.replace(/-?\d+\.\d+/g, v => n1(Number(v)));
    if (k.shell) return `${open}<path class="atom-board-shape" d="${tidy(SHAPES.box.path(x, y, kw, kh))}"></path><text font-size="${TEXT}" x="${n1(x + PAD)}" y="${n1(y + 25)}">${esc(n.text)}</text></g>`;
    // La cara de la pieza: un montón tiene detrás a los demás.
    const [fw, fh] = n.shape === 'stack' ? [kw - BACK * 2, kh - BACK * 2] : [kw, kh];
    const at = seat(n, kw);
    const area = { x: x + (s.left || 0), y, w: kw - (s.left || 0) - (s.right || 0), h: kh - (s.bottom || 0), pad: PAD };
    if (at === 'side') { area.x += SIDE; area.w -= SIDE; }
    if (at === 'band') { area.y += BAND; area.h -= BAND; }
    if (at === 'medal') { area.x += MEDAL; area.w -= MEDAL; area.pad = PAD * 0.8; }
    if (!at && s.centred) area.pad = (kw - s.inner(kw)) / 2;
    let picture = '';
    if (at === 'medal') {
      const r = Math.min(fh / 2 - 7, 21), cx = x + 7 + r + Math.max(0, (MEDAL - 10 - r * 2) / 2), cy = y + fh / 2;
      picture = `<circle class="atom-board-panel atom-board-medal" cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(r)}"></circle>${art(n.art, cx, cy - 0.5, r * 1.2)}`;
    } else if (at) {
      const [fill, line] = panel(n.shape, at, x, y, fw, fh);
      const hatch = n.line === 'dashed';
      picture = `<path class="atom-board-panel${hatch ? ' atom-board-panel--hatch' : ''}"${hatch ? ` fill="url(#${arrow}-hatch)"` : ''} d="${tidy(fill)}"></path><path class="atom-board-detail" d="${tidy(line)}"></path>` +
        (at === 'side' ? art(n.art, x + (s.left || 0) * 0.6 + SIDE / 2, y + fh / 2, 32) : art(n.art, x + PAD + (s.left || 0) + 15, y + BAND / 2, 30));
    }
    // «Pasa» lleva también un sello: el verde no puede ser la única señal.
    const [bx, by] = s.reach ? [x + kw * 0.82, y + kh * 0.18] : [x + fw - (n.shape === 'pill' ? 26 : n.shape === 'doc' ? FOLD + 14 : 14), y];
    const badge = n.tone === 'go' ? `<g transform="translate(${n1(bx)} ${n1(by)})"><g class="atom-board-badge"><circle r="9"></circle><path d="M-4 0.5L-1 3.5L4.5 -3"></path></g></g>` : '';
    // Un segundo contorno, fino, en las piezas que no llevan dibujo.
    const hair = s.hair ? `<path class="atom-board-hair" d="${tidy(s.path(x + kw * (1 - s.hair) / 2, y + kh * (1 - s.hair) / 2, kw * s.hair, kh * s.hair))}"></path>` : '';
    const outline = tidy(s.path(x, y, kw, kh));
    return open +
      (s.back?.(x, y, kw, kh) || []).map(d => `<path class="atom-board-shape atom-board-shape--back" d="${tidy(d)}"></path>`).join('') +
      (flat(n) ? '' : `<path class="atom-board-shadow" d="${tidy(s.path(x + SHADOW, y + SHADOW, kw, kh))}"></path>`) +
      `<path class="atom-board-shape" d="${outline}"></path>` + hair + picture +
      // El panel tapa medio contorno: se repasa por encima.
      (picture ? `<path class="atom-board-shape atom-board-shape--rim" d="${outline}"></path>` : '') +
      (s.detail ? `<path class="atom-board-detail${['doc', 'note'].includes(n.shape) ? ' atom-board-detail--fold' : ''}" d="${tidy(s.detail(x, y, fw, fh))}"></path>` : '') +
      `<foreignObject x="${n1(area.x)}" y="${n1(area.y)}" width="${n1(area.w)}" height="${n1(area.h)}" font-size="${TEXT}"><p style="padding-inline:${n1(area.pad)}px">${esc(n.text)}</p></foreignObject>${badge}</g>`;
  };
  // El carril toma el color de su final.
  const toneOf = i => {
    const { tone } = byId[b.frames[i].nodes.at(-1)];
    const { line } = b.frames[i];
    return (['go', 'key'].includes(tone) ? ` atom-board-frame--${tone}` : '') + (line ? ` atom-board-frame--${line}` : '');
  };
  const frame = (k, i) =>
    `<g class="atom-board-frame${toneOf(i)}"><rect class="atom-board-rail" x="${n1(k.x)}" y="${n1(k.y)}" width="3" height="${n1(k.height)}"></rect><rect x="${n1(k.x)}" y="${n1(k.y)}" width="${n1(k.width)}" height="${n1(k.height)}"></rect>` +
    // En HTML y no en SVG: la placa mide lo que mida el texto en cada idioma.
    `<foreignObject x="${n1(k.x)}" y="${n1(k.y)}" width="${n1(k.width)}" height="22" font-size="${LABEL}"><p class="atom-board-tag">${esc(b.frames[i].name)}</p></foreignObject></g>` +
    k.children.map(box).join('');

  // ELK acaba las flechas en el rectángulo que rodea a la pieza. En un rombo o un
  // círculo hay que alargarlas hasta el contorno de verdad.
  const placed = {};
  (function find(c) { for (const k of c.children || []) { placed[k.id] = k; find(k); } })(g);
  const touch = (p, id) => {
    const k = placed[id], reach = SHAPES[byId[id].shape].reach;
    if (!reach) return p;
    const cx = k.x + k.width / 2, cy = k.y + k.height / 2, dx = p.x - cx, dy = p.y - cy;
    const [rx, ry] = reach(dx, dy, k.width, k.height);
    return Math.abs(Math.abs(dx) - k.width / 2) < 1 ? { x: cx + Math.sign(dx) * rx, y: p.y } : Math.abs(Math.abs(dy) - k.height / 2) < 1 ? { x: p.x, y: cy + Math.sign(dy) * ry } : p;
  };
  // Codos redondeados, como los de FigJam.
  const elbow = points => points.map((p, i) => {
    if (!i) return `M${n1(p.x)} ${n1(p.y)}`;
    const next = points[i + 1];
    if (!next) return `L${n1(p.x)} ${n1(p.y)}`;
    const back = points[i - 1];
    const toward = q => { const l = Math.hypot(q.x - p.x, q.y - p.y) || 1, r = Math.min(8, l / 2); return `${n1(p.x + ((q.x - p.x) * r) / l)} ${n1(p.y + ((q.y - p.y) * r) / l)}`; };
    return `L${toward(back)}Q${n1(p.x)} ${n1(p.y)} ${toward(next)}`;
  }).join('');

  const edges = [], labels = [];
  const visit = c => {
    for (const e of c.edges || []) {
      const [from, to, label, { line, ends = 'end' }] = b.edges[+e.id.slice(1)];
      if (!['end', 'both', 'none'].includes(ends)) throw new Error(`board «${b.id}»: las puntas son end, both o none, no «${ends}»`);
      const link = `data-from="${from}" data-to="${to}" data-step="${step[from] + 1}"`;
      for (const s of e.sections || []) {
        const points = [s.startPoint, ...(s.bendPoints || []), s.endPoint];
        if (!e.smooth) { points[0] = touch(points[0], from); points[points.length - 1] = touch(points.at(-1), to); }
        const d = e.smooth ? points.map((p, i) => `${i ? 'L' : 'M'}${n1(p.x)} ${n1(p.y)}`).join('') : elbow(points);
        edges.push(`<path class="atom-board-edge${line === 'weak' ? ' atom-board-edge--weak' : ''}" d="${d}" ${link}${ends !== 'none' ? ` marker-end="url(#${arrow})"` : ''}${ends === 'none' ? '' : ` marker-start="url(#${arrow}${ends === 'both' ? '' : '-port'})"`}></path>`);
      }
      for (const l of e.labels || []) {
        labels.push(`<g class="atom-board-label" ${link}><rect x="${n1(l.x)}" y="${n1(l.y)}" width="${n1(l.width)}" height="${n1(l.height)}"></rect>` +
          `<text font-size="${LABEL}" text-anchor="middle" x="${n1(l.x + l.width / 2)}" y="${n1(l.y + 13)}">${esc(label)}</text></g>`);
      }
    }
    (c.children || []).forEach(visit);
  };
  visit(g);

  const kids = g.children || [];
  const isFrame = k => k.id.startsWith('frame-');
  // La casilla de una matriz dice sus dos ejes; cada uno es un texto, para que se
  // traduzca por separado.
  const cell = k => `<g class="atom-board-frame atom-board-frame--cell"><rect x="${n1(k.x)}" y="${n1(k.y)}" width="${n1(k.width)}" height="${n1(k.height)}"></rect>` +
    `<text font-size="${LABEL}" x="${n1(k.x + PAD)}" y="${n1(k.y + 22)}"><tspan>${esc(k.title[0])}</tspan> <tspan x="${n1(k.x + PAD)}" dy="18">${esc(k.title[1])}</tspan></text></g>${k.children.map(box).join('')}`;
  const isCell = k => k.id.startsWith('cell-');
  const axes = (g.axes || []).map(([x1, y1, x2, y2]) => `<path class="atom-board-axis" d="M${n1(x1)} ${n1(y1)}L${n1(x2)} ${n1(y2)}" marker-end="url(#${arrow})"></path>`);
  const grow = name === 'wide' && (w > COLUMN || b.full) ? Math.min(GROW, ROOM / w) : 1;
  return `<svg aria-hidden="true" class="mol-board__svg mol-board__svg--${name}" height="${Math.round(h * grow)}" viewBox="0 0 ${w} ${h}" width="${Math.round(w * grow)}">` +
    `<defs><marker id="${arrow}" markerHeight="9" markerWidth="9" orient="auto-start-reverse" refX="8.5" refY="4.5" viewBox="0 0 9 9"><path class="atom-board-arrow" d="M.5 .5L8.5 4.5L.5 8.5L2.5 4.5Z"></path></marker>` +
    `<marker id="${arrow}-port" markerHeight="6" markerWidth="6" refX="3" refY="3" viewBox="0 0 6 6"><circle class="atom-board-arrow" cx="3" cy="3" r="2.5"></circle></marker>` +
    `<pattern height="6" id="${arrow}-hatch" patternTransform="rotate(45)" patternUnits="userSpaceOnUse" width="6"><path class="atom-board-hatch" d="M0 0V6"></path></pattern></defs>` +
    kids.filter(isFrame).map(k => frame(k, +k.id.slice(6))).join('') +
    axes.join('') + kids.filter(isCell).map(cell).join('') +
    kids.filter(k => !isFrame(k) && !isCell(k)).map(box).join('') +
    edges.join('') + labels.join('') + '<circle class="atom-board-pulse" r="4"></circle></svg>';
}

// El tablero, escrito. Cada texto es el mismo del dibujo, así que no hay ni una
// frase más que traducir. El dibujo va con `aria-hidden`: aquí tienen que estar
// todas las piezas, también las que no llevan flecha.
//
// Un camino se lee seguido, un paso por línea y sin repetir ninguno. Donde se
// bifurca, cada salida va dentro de su pregunta. Lo que ya se ha contado —dos
// caminos que se juntan, un ciclo que vuelve— se nombra y no se repite.
function asText(b) {
  const text = Object.fromEntries(b.nodes.map(n => [n.id, n.text]));
  // `list-style: none` le quita el papel de lista en Safari; se lo devuelve `role`.
  const ul = items => `<ul role="list">${items}</ul>`;
  const word = id => `<span>${esc(text[id])}</span>`;
  const list = ns => ul(ns.map(n => `<li>${word(n.id)}</li>`).join(''));
  const group = (title, body) => `<div class="mol-board__group"><p>${title}</p>${body}</div>`;

  const paths = ids => {
    const own = new Set(ids), told = new Set();
    // Sin ninguna flecha no hay camino: son cosas del mismo grupo, y va una lista.
    const plain = b.edges.every(([from, , label, { ends }]) => !own.has(from) || (ends === 'none' && !label));
    const lead = (label, { ends }) => plain ? '' : `<i>${{ both: '↔', none: '—' }[ends] || '→'} </i>${label ? `<em>${esc(label)}</em>: ` : ''}`;
    const step = (id, before, branch) => {
      const next = own.has(id) && !told.has(id) ? b.edges.filter(([from]) => from === id) : [];
      told.add(id);
      const rest = next.map(([, to, label, how]) => step(to, lead(label, how), next.length > 1)).join('');
      return branch || next.length > 1 ? `<li>${before}${word(id)}${rest && ul(rest)}</li>` : `<li>${before}${word(id)}</li>${rest}`;
    };
    const starts = ids.filter(id => !b.edges.some(([from, to]) => to === id && own.has(from)));
    // Después de los comienzos, lo que quede sin contar: un ciclo no tiene comienzo.
    return [...starts, ...ids].map(id => told.has(id) ? '' : ul(step(id, '', false))).join('');
  };

  if (b.layout === 'nest') return b.nodes.reduceRight((within, n) => ul(`<li>${word(n.id)}${within}</li>`), '');
  if (b.layout === 'matrix') return [[0, 1], [1, 1], [0, 0], [1, 0]].map(([x, y]) => [x, y, b.nodes.filter(n => n.at[0] === x && n.at[1] === y)]).filter(c => c[2].length)
    .map(([x, y, ns]) => group(`<span>${esc(b.axes.y[y])}</span> · <span>${esc(b.axes.x[x])}</span>`, list(ns))).join('');
  if (!b.frames) return paths(b.nodes.map(n => n.id));
  return b.frames.map(f => group(esc(f.name), paths(f.nodes))).join('');
}

/* ------------------------------------------------------------------ salida */

export async function drawBoard(b, dict) {
  DICT = dict;
  b = normal(b);
  validate(b);
  const down = b.direction === 'down';
  const shape = { cycle: ring, matrix: quadrants, nest: nested }[b.layout];
  const wide = shape ? shape(b, WIDE) : await layout(b, b.frames ? (down ? COLUMNS : LANES) : { ...WIDE, direction: down ? 'DOWN' : 'RIGHT', layer: down ? 36 : WIDE.layer });
  // Una flecha que vuelve atrás necesita un carril al lado de las piezas. Si no
  // cabe con las piezas a todo el ancho, se estrechan ellas, no el texto.
  let narrow;
  if (b.layout !== 'flow') narrow = (b.layout === 'cycle' ? column : shape)(b, NARROW);
  else for (const trim of [0, 40, 80]) {
    narrow = await layout(b, { ...NARROW, trim });
    if (narrow.width <= NARROW.max) break;
  }
  // Una portada: el dibujo solo. Quien la usa ya dice la idea con palabras.
  // `upright` es solo el dibujo vertical, para una columna estrecha.
  if (b.bare === 'upright') return `<div class="mol-board mol-board--bare mol-board--upright mol-blueprint syx-on-paper"><div class="mol-board__canvas">${svg(b, narrow, 'narrow', NARROW)}</div></div>`;
  if (b.bare) return `<div class="mol-board mol-board--bare mol-blueprint"><div class="mol-board__canvas">${svg(b, wide, 'wide', WIDE)}${svg(b, narrow, 'narrow', NARROW)}</div></div>`;
  return `<div class="mol-board mol-blueprint${b.paper === 'night' ? ' syx-on-night' : ''}${wide.width > COLUMN ? ` mol-board--wide${wide.width <= LAPTOP ? ' mol-board--laptop' : ''}` : ''}">
<p class="mol-board__name">${esc(b.name)}</p>
<div class="mol-board__canvas">
${svg(b, wide, 'wide', WIDE)}
${svg(b, narrow, 'narrow', NARROW)}
</div>
<details class="mol-board__text"><summary>Read as text</summary><div class="mol-board__reading">${asText(b)}</div></details>
</div>`;
}

// La firma de un artículo en el índice: las piezas de su portada, sin texto. Una
// ficha por pieza, en el orden en que se leen.
export function glyph(nodes) {
  const SIZE = 44, STEP = 56;
  const tiles = normal({ id: 'firma', nodes, edges: [] }).nodes.map((n, i) => {
    const x = 2 + i * STEP, s = SHAPES[n.art && n.shape !== 'pill' ? 'box' : n.art ? 'circle' : n.shape];
    const names = `atom-board-node atom-board-node--${n.tone}${n.line !== 'solid' ? ` atom-board-node--${n.line}` : ''}`;
    return `<g class="${names}">${n.line === 'dashed' ? '' : `<path class="atom-board-shadow" d="${s.path(x + SHADOW, 2 + SHADOW, SIZE, SIZE)}"></path>`}<path class="atom-board-shape" d="${s.path(x, 2, SIZE, SIZE)}"></path>` +
      (n.art ? `<path class="atom-board-panel" d="${s.path(x + 5, 7, SIZE - 10, SIZE - 10)}"></path>${art(n.art, x + SIZE / 2, 2 + SIZE / 2, 25)}` : n.shape === 'diamond' ? `<text font-size="16" x="${x + SIZE / 2}" y="${2 + SIZE / 2 + 5.5}">?</text>` : '') + '</g>';
  });
  const w = 2 + nodes.length * STEP - (STEP - SIZE) + SHADOW + 1;
  return `<svg aria-hidden="true" height="51" viewBox="0 0 ${w} 51" width="${w}">${tiles.join('')}</svg>`;
}
