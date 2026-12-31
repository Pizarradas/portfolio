// Dibuja los diagramas de los casos con el sistema de tableros de «Writing».
//
//   npm run build:boards            escribe los casos
//   ... --check                     no escribe; falla si algún caso está desfasado
//
// El motor es scripts/writing/board.mjs, el mismo que usan las notas: las mismas
// formas, el mismo papel y la misma lectura en texto. Cómo se escribe un tablero:
// .claude/skills/writing/SKILL.md. Aquí solo están los datos de cada caso, en
// inglés; su español va en i18n/es.json, como el resto del texto de un caso.
//
// Sustituye desde el 30/12/2026 a build-architecture.mjs y a cuatro diagramas
// hechos a mano, cada uno con su CSS. Un diagrama nuevo es otra entrada y sus
// marcadores `<!-- board:id:start -->` en la página.
//
// Va ANTES de build-i18n, que traduce lo que esto escribe.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { drawBoard } from './writing/board.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const read = f => readFileSync(join(ROOT, f), 'utf8');

const BOARDS = {
  'case-42ds.html': [
    // Lo compartido frente a lo que cambia por marca. No hay flechas: son dos
    // grupos, y lo que cuenta es el reparto, cuatro a uno.
    {
      id: 'foundations', name: 'What is shared, and what is not', paper: 'night',
      frames: [
        { name: 'Shared by every brand', nodes: ['abstracts', 'base', 'layout', 'fourties'] },
        { name: 'Per brand', nodes: ['brands'] },
      ],
      nodes: [
        { id: 'abstracts', text: 'Abstracts: variables, mixins, maps, functions' },
        { id: 'base', text: 'Base: reset, helpers, dark' },
        { id: 'layout', text: 'Layout: grid, breakpoints' },
        { id: 'fourties', text: 'Fourties: atoms, molecules, organisms' },
        { id: 'brands', kind: 'key', text: 'Brands: setup, typography, colour, behaviours' },
      ],
      edges: [['abstracts', 'base'], ['base', 'layout'], ['layout', 'fourties']].map(e => [...e, null, { ends: 'none' }]),
    },
    // Las dos ramas se juntan en los destinos: los cuatro consumen las dos.
    {
      id: 'architecture', name: 'From the core to production',
      nodes: [
        { id: 'foundations', art: 'layers', kind: 'key', text: 'Foundations' },
        { id: 'base', art: 'guide', text: 'Base rules' },
        { id: 'brand', art: 'branch', text: 'Brand setup' },
        { id: 'components', art: 'components', text: 'Components' },
        { id: 'targets', art: 'file', shape: 'stack', text: 'HTML5, AMP, Piano and legacy' },
      ],
      edges: [['foundations', 'base'], ['base', 'brand'], ['base', 'components'], ['brand', 'targets'], ['components', 'targets']],
    },
    // Va dentro de la ficha 01 de la galería, a media página. Los nombres son
    // los tokens tal cual; el hexadecimal es el valor que lleva el primitivo. Un
    // marco por cadena, no por nivel: así cada cadena se lee entera en móvil.
    {
      id: 'tokens', name: 'From value to component', full: false,
      frames: [
        { name: 'Action', nodes: ['brand', 'primary', 'button'] },
        { name: 'Text', nodes: ['ink', 'text', 'heading'] },
        { name: 'Surface', nodes: ['gray', 'surface', 'card'] },
      ],
      nodes: [
        ['brand', 'brand-500 #1E3AFF'], ['ink', 'ink-1000 #080F1A'], ['gray', 'gray-100 #EEF1F6'],
        ['primary', 'color-primary'], ['text', 'text-primary'], ['surface', 'surface-muted'],
        ['button', 'button-bg'], ['heading', 'heading-color'], ['card', 'card-bg'],
      ].map(([id, text]) => ({ id, text, kind: 'code' })),
      edges: [['brand', 'primary'], ['primary', 'button'], ['ink', 'text'], ['text', 'heading'], ['gray', 'surface'], ['surface', 'card']],
    },
    // Cuatro ramas desde un núcleo no caben en un móvil. Y lo que cuenta el
    // titular son dos cosas enfrentadas: lo que no cambia y lo que sí.
    {
      id: 'headers', name: 'One structure, four publications',
      frames: [
        { name: 'The same in every header', nodes: ['logo', 'nav', 'actions', 'states'] },
        { name: 'Decided by each publication', nodes: ['periodico', 'sport', 'regional', 'magazine'] },
      ],
      nodes: [
        { id: 'logo', tone: 'soft', text: 'Space for the logo' },
        { id: 'nav', tone: 'soft', text: 'Main and secondary navigation' },
        { id: 'actions', tone: 'soft', text: 'Actions' },
        { id: 'states', tone: 'soft', text: 'Responsive states' },
        { id: 'periodico', text: 'elPeriódico: red, editorial' },
        { id: 'sport', text: 'SPORT: sport red, dense navigation' },
        { id: 'regional', text: 'Regional: blue, local news' },
        { id: 'magazine', text: 'Magazine: neutral, lifestyle' },
      ],
      edges: [['logo', 'nav'], ['nav', 'actions'], ['actions', 'states'], ['periodico', 'sport'], ['sport', 'regional'], ['regional', 'magazine']].map(e => [...e, null, { ends: 'none' }]),
    },
    {
      id: 'hand-off', name: 'From Figma to Vue',
      nodes: [
        { id: 'figma', art: 'button', text: 'Figma: foundations, variants, states' },
        { id: 'code', art: 'file', shape: 'doc', kind: 'key', text: 'HTML, SCSS, JS: canonical implementation' },
        { id: 'storybook', art: 'guide', shape: 'data', text: 'Storybook: documentation, testing, shared language' },
        { id: 'vue', art: 'components', text: 'Vue: Tech integration' },
      ],
      edges: [['figma', 'code'], ['code', 'storybook'], ['storybook', 'vue']],
    },
    {
      id: 'ai-layers', name: 'What the AI reads before it acts', paper: 'night',
      nodes: [
        { id: 'knowledge', art: 'guide', shape: 'data', text: '42DS knowledge: components, conventions, architecture' },
        { id: 'modes', art: 'agent', shape: 'stack', text: '13 specialised modes: UX, UI, SCSS, JS, Storybook…' },
        { id: 'governance', art: 'lock', text: 'Governance: who owns what, in which order' },
        { id: 'reuse', art: 'merge', kind: 'key', text: 'Reuse first: inspect, compose, extend, create' },
      ],
      edges: [['knowledge', 'modes'], ['modes', 'governance'], ['governance', 'reuse']],
    },
    // Reutilizar es la salida corta; crear, la última.
    {
      id: 'reuse', name: 'Before creating a component',
      nodes: [
        { id: 'reuse', art: 'components', kind: 'go', text: 'Reuse: a component already solves it' },
        { id: 'extend', art: 'merge', text: 'Extend: its structure still fits' },
        { id: 'create', art: 'new', kind: 'key', text: 'Create: nothing else fits' },
      ],
      edges: [['reuse', 'extend', 'if not'], ['extend', 'create', 'if not']],
    },
  ],
  'case-atlas.html': [
    {
      id: 'separation', name: 'Two registers, one execution',
      nodes: [
        { id: 'atlas', art: 'guide', text: 'ATLAS: editorial intent' },
        { id: 'atelier', art: 'file', shape: 'doc', text: 'ATELIER' },
        { id: 'obsidiana', art: 'file', shape: 'doc', text: 'OBSIDIANA' },
        { id: 'syx', art: 'layers', kind: 'key', text: 'SYX: governed execution' },
      ],
      edges: [['atlas', 'atelier'], ['atlas', 'obsidiana'], ['atelier', 'syx'], ['obsidiana', 'syx']],
    },
    {
      id: 'domains', name: 'What a task has to read',
      nodes: [
        { id: 'task', art: 'agent', shape: 'pill', text: 'A task arrives' },
        { id: 'how', shape: 'diamond', text: 'How much does it load?' },
        { id: 'all', art: 'guide', kind: 'ghost', text: 'Every rule, every time' },
        { id: 'one', art: 'file', kind: 'go', text: 'Only the domain it needs' },
        { id: 'cheap', art: 'loop', kind: 'key', text: 'Cheap enough to consult always' },
      ],
      edges: [['task', 'how'], ['how', 'all', 'discarded', 'weak'], ['how', 'one', 'chosen'], ['one', 'cheap']],
    },
    {
      id: 'shape', name: 'One shape, three uses', direction: 'down',
      frames: [
        { name: 'ATLAS', nodes: ['media', 'syx'] },
        { name: 'SYX-mail', nodes: ['mail', 'clients'] },
        { name: 'This portfolio', nodes: ['skills', 'site'] },
      ],
      nodes: [
        { id: 'media', art: 'guide', text: 'Domains of digital media' },
        { id: 'syx', art: 'layers', text: 'SYX builds the page' },
        { id: 'mail', art: 'guide', text: 'Domains of HTML email' },
        { id: 'clients', art: 'layers', text: 'Outlook and Gmail set the limits' },
        { id: 'skills', art: 'guide', text: 'Skills for each domain' },
        { id: 'site', art: 'branch', text: 'A router loads the right ones' },
      ],
      edges: [['media', 'syx'], ['mail', 'clients'], ['skills', 'site', null, { ends: 'none' }]],
    },
  ],
  'case-sport.html': [
    {
      id: 'measure-first', name: 'Two ways to answer Product',
      nodes: [
        { id: 'claim', art: 'person', shape: 'pill', text: 'Product: “the cards are too tall”' },
        { id: 'start', shape: 'diamond', text: 'Where do I start?' },
        { id: 'redesign', art: 'button', kind: 'ghost', text: 'A shorter card: opinion decides' },
        { id: 'measure', art: 'gauge', kind: 'go', text: 'Three criteria: evidence decides' },
        { id: 'argue', art: 'merge', kind: 'key', text: 'An argument anyone can test' },
      ],
      edges: [['claim', 'start'], ['start', 'redesign', 'discarded', 'weak'], ['start', 'measure', 'chosen'], ['measure', 'argue']],
    },
    {
      id: 'criteria', name: 'From one study to the whole group',
      nodes: [
        { id: 'study', art: 'gauge', text: 'Study: 279 cards, then 51' },
        { id: 'criteria', art: 'guide', shape: 'data', text: 'Criteria: height, text density, framing' },
        { id: 'card', art: 'components', text: 'The news card in 42DS' },
        { id: 'group', art: 'layers', shape: 'stack', kind: 'key', text: 'The same change across the group' },
      ],
      edges: [['study', 'criteria'], ['criteria', 'card'], ['card', 'group']],
    },
  ],
  'case-map.html': [
    {
      id: 'brief', name: 'The brief, and the problem under it',
      nodes: [
        { id: 'ask', art: 'person', shape: 'pill', text: 'The brief: redraw the map' },
        { id: 'fixes', shape: 'diamond', text: 'Does that fix it?' },
        { id: 'redraw', art: 'file', kind: 'ghost', text: 'Another image: same two failures' },
        { id: 'replace', art: 'layers', kind: 'go', text: 'Replace what sits underneath' },
        { id: 'data', art: 'guide', kind: 'key', text: 'A map that reads data' },
      ],
      edges: [['ask', 'fixes'], ['fixes', 'redraw', 'no', 'weak'], ['fixes', 'replace', 'instead'], ['replace', 'data']],
    },
    {
      id: 'maintenance', name: 'Moving one location',
      frames: [
        { name: 'With the image', nodes: ['designer', 'artwork', 'export'], line: 'dashed' },
        { name: 'With the data', nodes: ['product', 'row', 'live'] },
      ],
      nodes: [
        { id: 'designer', art: 'person', text: 'It needs a designer' },
        { id: 'artwork', art: 'file', text: 'Reopen the artwork' },
        { id: 'export', art: 'button', text: 'Export the image again' },
        { id: 'product', art: 'person', text: 'Product opens the sheet' },
        { id: 'row', art: 'guide', text: 'Edit one row' },
        { id: 'live', art: 'loop', kind: 'key', text: 'The map reads the new data' },
      ],
      edges: [['designer', 'artwork'], ['artwork', 'export'], ['product', 'row'], ['row', 'live']],
    },
  ],
  'case-syx.html': [
    {
      id: 'token-path', name: 'How a value reaches a component',
      nodes: [
        { id: 'themes', art: 'file', shape: 'stack', text: 'Seven themes: each brings its values' },
        { id: 'semantic', art: 'guide', text: 'Semantic token: what it is for' },
        { id: 'component', art: 'components', text: 'Component token: where it goes' },
        { id: 'css', art: 'lock', kind: 'key', text: 'Component: the same CSS in all seven' },
      ],
      edges: [['themes', 'semantic'], ['semantic', 'component'], ['component', 'css']],
    },
    {
      id: 'governance', name: 'Who can make a change',
      direction: 'down',
      frames: [
        { name: 'Reaches little', nodes: ['generated', 'writes'] },
        { name: 'Reaches more', nodes: ['components', 'merges'] },
        { name: 'Reaches everything', nodes: ['rules', 'person'] },
      ],
      nodes: [
        { id: 'generated', art: 'file', text: 'Compiled CSS and reports' },
        { id: 'writes', art: 'agent', kind: 'go', text: 'The agent writes them' },
        { id: 'components', art: 'components', text: 'Components' },
        { id: 'merges', art: 'merge', text: 'The agent prepares, a person merges' },
        { id: 'rules', art: 'layers', text: 'Tokens, themes and rules' },
        { id: 'person', art: 'lock', kind: 'key', text: 'Only a person writes them' },
      ],
      edges: [['generated', 'writes'], ['components', 'merges'], ['rules', 'person']],
    },
    {
      id: 'correction', name: 'From an invented name to a check',
      nodes: [
        { id: 'invented', art: 'agent', text: 'An agent invents class names' },
        { id: 'compare', art: 'search', text: 'A check compares docs and CSS' },
        { id: 'found', art: 'missing', text: '99 false names in my docs' },
        { id: 'closed', art: 'lock', kind: 'key', text: 'A closed vocabulary, and a scanner' },
      ],
      edges: [['invented', 'compare'], ['compare', 'found'], ['found', 'closed']],
    },
  ],
  'case-worldcup.html': [
    {
      id: 'one-language', name: 'Three libraries, one set of rules',
      frames: [
        { name: 'Three libraries', nodes: ['gsap', 'leaflet', 'three'] },
        { name: 'One set of rules', nodes: ['syx', 'screens'] },
      ],
      nodes: [
        { id: 'gsap', art: 'loop', text: 'GSAP: motion' },
        { id: 'leaflet', art: 'scan', text: 'Leaflet: the map' },
        { id: 'three', art: 'layers', text: 'Three.js: accents' },
        { id: 'syx', art: 'lock', text: 'SYX: token and component rules' },
        { id: 'screens', art: 'components', shape: 'stack', kind: 'key', text: 'Eight screens, one interaction language' },
      ],
      edges: [['gsap', 'leaflet', null, { ends: 'none' }], ['leaflet', 'three', null, { ends: 'none' }], ['syx', 'screens']],
    },
    {
      id: 'checklist', name: 'Where the checklist worked',
      nodes: [
        { id: 'brief', art: 'guide', shape: 'doc', text: 'Brief: 28 criteria written' },
        { id: 'build', art: 'components', kind: 'go', text: 'Build: they set the limits' },
        { id: 'review', art: 'missing', kind: 'ghost', text: 'Closing review: never scheduled' },
      ],
      edges: [['brief', 'build'], ['build', 'review', null, 'weak']],
    },
  ],
  'case-poetica.html': [
    {
      id: 'filter', name: 'The question every version had to pass',
      nodes: [
        { id: 'version', art: 'file', shape: 'stack', text: 'A finished version' },
        { id: 'helps', shape: 'diamond', text: 'Does it explain the process?' },
        { id: 'stays', art: 'layers', kind: 'key', text: 'It stays in the machine' },
        { id: 'out', art: 'stop', kind: 'ghost', text: 'It goes, even if it is finished' },
      ],
      edges: [['version', 'helps'], ['helps', 'stays', 'yes'], ['helps', 'out', 'no', 'weak']],
    },
    {
      id: 'fallbacks', name: 'What each reader gets',
      frames: [
        { name: 'The machine adapts', nodes: ['full', 'still', 'flat'] },
        { name: 'The poem stays', nodes: ['poem', 'language'] },
      ],
      nodes: [
        { id: 'full', art: 'layers', text: '3D and motion: the whole journey' },
        { id: 'still', art: 'stop', text: 'Reduced motion: six still plates' },
        { id: 'flat', art: 'missing', text: 'No WebGL: the scene in 2D' },
        { id: 'poem', art: 'file', kind: 'key', text: 'The poem, always as text' },
        { id: 'language', art: 'guide', text: 'Its language and reading direction' },
      ],
      edges: [['full', 'still', null, { ends: 'none' }], ['still', 'flat', null, { ends: 'none' }], ['poem', 'language', null, { ends: 'none' }]],
    },
  ],
  'case-illustrations.html': [
    {
      id: 'requests', name: 'How the set grew', layout: 'cycle',
      nodes: [
        { id: 'moment', shape: 'pill', text: 'A moment needs an image' },
        { id: 'draw', shape: 'pill', text: 'I draw it' },
        { id: 'review', shape: 'pill', text: 'We review it together' },
        { id: 'next', shape: 'pill', kind: 'key', text: 'SPORT asks for the next' },
      ],
    },
    {
      id: 'lifespans', name: 'Two lifespans in one set',
      frames: [
        { name: 'Tied to a date', nodes: ['euro', 'halloween'], line: 'dashed' },
        { name: 'Tied to a product state', nodes: ['failed', 'empty'] },
      ],
      nodes: [
        { id: 'euro', art: 'clock', kind: 'ghost', text: 'Euro 2024: retired' },
        { id: 'halloween', art: 'clock', kind: 'ghost', text: 'Halloween: retired' },
        { id: 'failed', art: 'loop', kind: 'go', text: 'Failed process: still needed' },
        { id: 'empty', art: 'loop', kind: 'go', text: 'Empty state: still needed' },
      ],
      edges: [['euro', 'halloween', null, { ends: 'none' }], ['failed', 'empty', null, { ends: 'none' }]],
    },
  ],
};

// El español solo sirve aquí para reservar el alto de cada pieza.
const dict = JSON.parse(read('i18n/es.json'));
const stale = [];

for (const [page, boards] of Object.entries(BOARDS)) {
  const before = read(page).replace(/\r\n/g, '\n');
  let html = before;
  for (const board of boards) {
    const [start, end] = ['start', 'end'].map(edge => `<!-- board:${board.id}:${edge} -->`);
    const [a, b] = [html.indexOf(start), html.indexOf(end)];
    if (a < 0 || b < a) throw new Error(`build-case-boards: faltan los marcadores de ${board.id} en ${page}`);
    html = `${html.slice(0, a + start.length)}\n${await drawBoard({ full: true, ...board }, dict)}\n${html.slice(b)}`;
  }
  if (html === before) continue;
  if (check) stale.push(page);
  else writeFileSync(join(ROOT, page), html, 'utf8');
}

if (stale.length) {
  console.error(`build-case-boards: desfasado, ${stale.join(', ')}. Ejecuta npm run build:boards.`);
  process.exit(1);
}
console.log(`build-case-boards: ${Object.values(BOARDS).flat().length} tableros en ${Object.keys(BOARDS).length} casos.`);
