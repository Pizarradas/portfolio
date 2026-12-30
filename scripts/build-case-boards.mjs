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
      id: 'tokens', name: 'From value to component',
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
    html = `${html.slice(0, a + start.length)}\n${await drawBoard(board, dict)}\n${html.slice(b)}`;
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
