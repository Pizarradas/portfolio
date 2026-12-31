// The messages the wordmark types, written into every page that has a header.
//
//   node scripts/build-wordmark.mjs           inject the island into all pages
//   node scripts/build-wordmark.mjs --check   inject nothing, exit 1 if one is stale
//
// Why an inline JSON island and not a .json file fetched at runtime:
//
//   · build-i18n.mjs already translates the string values of any
//     <script type="application/json">, the same way it does the career
//     timeline. A fetched file would sit outside that machinery and need a
//     hand-kept Spanish twin.
//   · It costs no request. The whole set is under 400 bytes a page, which is
//     less than the round trip that fetching it would spend.
//   · It ships with the page it belongs to, so a message can never be newer
//     than the markup that reads it.
//
// Run before build-i18n.mjs — same ordering rule as the timeline and the map.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { PAGE_FILES } from './site.config.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const START = '<!-- wordmark:start -->';
const END = '<!-- wordmark:end -->';
const check = process.argv.includes('--check');

// Short on purpose: the wordmark sits in a flex header, so every character is
// width the nav has to give back. Nothing over ~14 characters.
//
// The register is BRAND.md §3 — statement, no adjectives, no exclamation. Most
// of these are claims the site makes elsewhere and can back: the SCSS contract
// really is at zero !important, the accessibility one really is AA.
//
// The home gets the mixed set below. Every case page gets its own set in CASES,
// about that project only, and wordmark.js draws three at random from whichever
// set the page carries. Each case message is a figure or a decision the case
// itself states, counted the way the case counts it. A page missing from CASES
// falls back to the home set.
//
// Attribution matters more here than anywhere: 42DS is a team's system, so its
// set says "small team" and claims nothing as mine alone; the self-directed
// cases are the only ones that say "built", "solo" or "on SYX".
const HOME = [
  'Madrid',
  'Since 2007',
  'Measure first',
  'Reuse first',
  'Tokens first',
  'No !important',
  'WCAG 2.1 AA',
  'Design + code',
  'Still shipping',
  'Built in SCSS',
  'Journalism',
  'Cite sources',
  'Multi-brand',
  '97% shared',
  'In production',
  'AI, governed',
  'SYX, solo',
  'SYX, open',
  'AI, disclosed',
  'I still draw',
];

const CASES = {
  // Component families 134 · AI modes 13 · 97% shared SCSS · four contributors.
  'case-42ds.html': ['One core', '97% shared', 'Figma → tokens', 'WCAG 2.1 AA', '13 AI modes', 'Small team'],
  // 279 production cards, three criteria, 16:9 adopted.
  'case-sport.html': ['279 cards', 'Measure first', '3 criteria', '16:9 adopted', 'Opinion → data'],
  // 83 locations, 17 mastheads, Sheets → CSV on Leaflet + IGN, no paid platform.
  'case-map.html': ['83 locations', '17 mastheads', 'Sheets → map', 'Leaflet + IGN', 'No paid maps', 'Works on phones'],
  // 40 components, seven themes, eleven rules, 1,129 tokens, 179 co-signed commits.
  'case-syx.html': ['40 components', '7 themes', '11 rules', '1,129 tokens', 'Open source', 'AI, disclosed'],
  // 11 specifications, 28 acceptance criteria, 8 screens.
  'case-worldcup.html': ['11 specs', '28 criteria', '8 screens', 'Specs first', 'Built on SYX'],
  // Two registers, 32 semantic tokens, six rule domains, a 340-file mind-system.
  'case-atlas.html': ['2 registers', '32 tokens', '6 domains', '340 files', 'Context > prompts'],
  // 17 original SVG assets, four rules of visual grammar, reviewed one by one.
  'case-illustrations.html': ['17 assets', 'Original SVG', '4 visual rules', 'One by one', 'I still draw'],
  // 141 letters in the Spanish poem, 91 kept; eleven poems; one continuous shot.
  'case-poetica.html': ['141 letters in', '91 stay', '11 poems', 'One shot', 'Colour = change'],
};

const islandFor = page =>
  `<script type="application/json" id="wordmark-messages">${JSON.stringify(CASES[page] ?? HOME).replace(
    /</g,
    '\\u003c',
  )}</script>`;

let stale = 0;
for (const page of PAGE_FILES) {
  const path = join(ROOT, page);
  const html = readFileSync(path, 'utf8');

  const a = html.indexOf(START);
  const b = html.indexOf(END);
  if (a === -1 || b === -1) throw new Error(`build-wordmark: markers not found in ${page}`);

  const next = html.slice(0, a + START.length) + islandFor(page) + html.slice(b);
  if (next === html) {
    console.log(`build-wordmark: ${page} up to date`);
    continue;
  }
  if (check) {
    console.error(`build-wordmark: ${page} is stale — run npm run build:wordmark`);
    stale++;
    continue;
  }
  writeFileSync(path, next, 'utf8');
  console.log(`build-wordmark: ${page}`);
}

if (stale) process.exit(1);
