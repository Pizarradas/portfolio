// Dibuja un tablero: cajas, flechas y marcos escritos como datos.
//
// Lo llama build-writing.mjs con la figura `board` de un artículo. Cómo se escribe
// uno: .claude/skills/writing/SKILL.md.
//
// Mismo principio que build-architecture.mjs: elkjs corre aquí, en build, y la
// página recibe SVG plano. Dos cosas cambian respecto a aquel:
//
//   · El texto va en `<foreignObject>`, no en `<text>`. Una idea es una frase y
//     tiene que partirse en líneas, y en español parte por otro sitio: lo hace el
//     navegador. Aquí solo se reserva el alto, con la lengua que más ocupe.
//   · El estrecho es el mismo grafo hacia abajo, no una lista: las bifurcaciones
//     son el pensamiento y no se pueden perder en un móvil.
//
// Cada tablero sale también escrito como lista de relaciones, para quien no ve
// el dibujo. Sale de los mismos datos, así que no puede contar otra cosa.

import ELK from 'elkjs';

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
const NARROW = { node: 134, max: 345, gap: 14, layer: 32, direction: 'DOWN' };

const KINDS = new Set(['idea', 'code', 'note', 'ghost', 'key']);

const lines = (text, width, ch) => {
  const room = Math.floor((width - PAD * 2) / (TEXT * ch));
  let count = 1, used = 0;
  for (const word of text.split(/\s+/)) {
    if (used && used + 1 + word.length > room) { count++; used = word.length; }
    else used += (used ? 1 : 0) + word.length;
  }
  return count;
};

const height = (n, width) => {
  const ch = n.kind === 'code' ? CH.code : CH.text;
  const rows = Math.max(...[n.text, DICT[n.text] || ''].map(t => lines(t, width, ch)));
  return Math.ceil(rows * TEXT * LEADING + PAD * 2);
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
  for (const n of b.nodes) if (!KINDS.has(n.kind)) fail(`el nodo ${n.id} es de un tipo que no existe: ${n.kind}`);
  for (const [from, to] of b.edges) for (const id of [from, to]) if (!ids.has(id)) fail(`una flecha apunta a ${id}, que no existe`);
  for (const f of b.frames || []) for (const id of f.nodes) if (!ids.has(id)) fail(`el marco ${f.name} incluye ${id}, que no existe`);
  // BRAND.md §4: si dos cosas van en azul, una de las dos no es la importante.
  if (b.nodes.filter(n => n.kind === 'key').length > 1) fail('solo puede haber una conclusión (key)');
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
  const width = Math.max(...parts.map(g => g.width));
  const shift = (o, dy) => {
    if (typeof o.y === 'number') o.y += dy;
    for (const k of o.children || []) shift(k, dy);
    for (const e of o.edges || []) {
      for (const l of e.labels || []) l.y += dy;
      for (const s of e.sections || []) for (const q of [s.startPoint, ...(s.bendPoints || []), s.endPoint]) q.y += dy;
    }
  };
  let y = 0;
  for (const g of parts) {
    shift(g, y);
    for (const k of g.children) k.width = width - 4;
    y += g.height + v.gap;
  }
  return { width, height: y - v.gap, children: parts.flatMap(g => g.children), edges: parts.flatMap(g => g.edges || []) };
}

function graph(b, v, only = null) {
  const framed = new Set((b.frames || []).flatMap(f => f.nodes));
  // Un nodo sin hermanos en su capa puede ocupar las dos columnas del estrecho.
  const depth = Object.fromEntries(b.nodes.map(n => [n.id, 0]));
  for (let i = 0; i < b.nodes.length; i++) for (const [f, t] of b.edges) if (depth[t] <= depth[f] && depth[f] < b.nodes.length) depth[t] = depth[f] + 1;
  const alone = n => !framed.has(n.id) && b.nodes.filter(m => depth[m.id] === depth[n.id]).length === 1;
  const box = n => {
    const width = v.direction === 'DOWN' && (alone(n) || b.frames) ? v.node * 2 + v.gap - v.trim - (b.frames ? PAD * 2 : 0) : v.node;
    return { id: n.id, width, height: height(n, width) };
  };
  const mine = id => only === null || b.frames[only].nodes.includes(id);
  const frames = (b.frames || []).map((f, i) => ({
    id: `frame-${i}`,
    layoutOptions: { 'elk.padding': `[top=${FRAME_HEAD},left=${PAD},bottom=${PAD},right=${PAD}]` },
    children: b.nodes.filter(n => f.nodes.includes(n.id)).map(box),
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
      'elk.padding': '[top=2,left=2,bottom=2,right=2]',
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
const n1 = v => Number(v.toFixed(1));

function svg(b, g, name, v) {
  const byId = Object.fromEntries(b.nodes.map(n => [n.id, n]));
  const w = Math.ceil(g.width), h = Math.ceil(g.height);
  if (w > v.max) throw new Error(`board «${b.id}»: el dibujo ${name} mide ${w} y el tope es ${v.max}. Tiene demasiados pasos seguidos o demasiadas ramas: pártelo en dos.`);
  const arrow = `board-${b.id}-${name}`;

  const box = k => {
    const n = byId[k.id];
    const at = `x="${n1(k.x)}" y="${n1(k.y)}" width="${n1(k.width)}" height="${n1(k.height)}"`;
    return `<g class="atom-board-node atom-board-node--${n.kind}"><rect ${at}></rect>` +
      `<foreignObject ${at} font-size="${TEXT}"><p>${esc(n.text)}</p></foreignObject></g>`;
  };
  const frame = (k, i) =>
    `<g class="atom-board-frame"><rect x="${n1(k.x)}" y="${n1(k.y)}" width="${n1(k.width)}" height="${n1(k.height)}"></rect>` +
    `<text font-size="${LABEL}" x="${n1(k.x + PAD)}" y="${n1(k.y + 22)}">${esc(b.frames[i].name)}</text></g>` +
    k.children.map(box).join('');

  const edges = [], labels = [];
  const visit = c => {
    for (const e of c.edges || []) {
      const [, , label, tone] = b.edges[+e.id.slice(1)];
      for (const s of e.sections || []) {
        const d = [s.startPoint, ...(s.bendPoints || []), s.endPoint].map((p, i) => `${i ? 'L' : 'M'}${n1(p.x)} ${n1(p.y)}`).join(' ');
        edges.push(`<path class="atom-board-edge${tone === 'weak' ? ' atom-board-edge--weak' : ''}" d="${d}" marker-end="url(#${arrow})"></path>`);
      }
      for (const l of e.labels || []) {
        labels.push(`<g class="atom-board-label"><rect x="${n1(l.x)}" y="${n1(l.y)}" width="${n1(l.width)}" height="${n1(l.height)}"></rect>` +
          `<text font-size="${LABEL}" text-anchor="middle" x="${n1(l.x + l.width / 2)}" y="${n1(l.y + 13)}">${esc(label)}</text></g>`);
      }
    }
    (c.children || []).forEach(visit);
  };
  visit(g);

  const kids = g.children || [];
  const isFrame = k => k.id.startsWith('frame-');
  return `<svg aria-hidden="true" class="mol-board__svg mol-board__svg--${name}" height="${h}" viewBox="0 0 ${w} ${h}" width="${w}">` +
    `<defs><marker id="${arrow}" markerHeight="8" markerWidth="8" orient="auto" refX="7" refY="4" viewBox="0 0 8 8"><path class="atom-board-arrow" d="M1 1L7 4L1 7"></path></marker></defs>` +
    kids.filter(isFrame).map(k => frame(k, +k.id.slice(6))).join('') +
    edges.join('') + labels.join('') +
    kids.filter(k => !isFrame(k)).map(box).join('') + '</svg>';
}

// El tablero, escrito. Cada relación reutiliza los textos del dibujo, así que no
// hay ni una frase más que traducir.
function asText(b) {
  const text = Object.fromEntries(b.nodes.map(n => [n.id, n.text]));
  const items = es => '<ul>' + es.map(([f, t, label]) =>
    `<li><span>${esc(text[f])}</span> → ${label ? `<em>${esc(label)}</em> → ` : ''}<span>${esc(text[t])}</span></li>`).join('') + '</ul>';
  if (!b.frames) return items(b.edges);
  return b.frames.map(f => `<p>${esc(f.name)}</p>${items(b.edges.filter(([s]) => f.nodes.includes(s)))}`).join('');
}

/* ------------------------------------------------------------------ salida */

export async function drawBoard(b, dict) {
  DICT = dict;
  validate(b);
  const wide = await layout(b, WIDE);
  // Una flecha que vuelve atrás necesita un carril al lado de las piezas. Si no
  // cabe con las piezas a todo el ancho, se estrechan ellas, no el texto.
  let narrow;
  for (const trim of [0, 40, 80]) {
    narrow = await layout(b, { ...NARROW, trim });
    if (narrow.width <= NARROW.max) break;
  }
  return `<div class="mol-board">
<p class="mol-board__name">${esc(b.name)}</p>
<div class="mol-board__canvas">
${svg(b, wide, 'wide', WIDE)}
${svg(b, narrow, 'narrow', NARROW)}
</div>
<details class="mol-board__text"><summary>Read as text</summary>${asText(b)}</details>
</div>`;
}
