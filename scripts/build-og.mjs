// Builds every raster asset the site needs but does not have: one 1200×630
// social card per page, plus the favicon set.
//
//   node scripts/build-og.mjs           render everything into assets/
//   node scripts/build-og.mjs --check   render nothing, exit 1 if a file is missing
//   node scripts/build-og.mjs --icons   only the favicon set, not the cards
//
// BRAND.md §4 forbids stock photography and says that an image which does not
// exist gets built with code. So the cards are an HTML page — the cover's
// brand blue, its own wordmark, its own type scale — screenshotted by headless
// Chrome. No image library, no binary asset to hand-maintain: the card's
// headline is read out of the page it belongs to, so rewriting an h1 and
// re-running this is the whole update story.
//
// Chrome is the only dependency and it is not installed by npm. Set CHROME_PATH
// if it lives somewhere unusual.

import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { PAGES, ogImage, OG_IMAGE_SIZE, headlineOf, kickerOf, plain } from './site.config.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TMP = join(ROOT, '.tmp-og');
const FONTS = `file:///${join(ROOT, 'assets', 'fonts').replace(/\\/g, '/')}`;
const check = process.argv.includes('--check');
const iconsOnly = process.argv.includes('--icons');

/* -------------------------------------------------------------------- chrome */

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);

function findChrome() {
  const hit = CHROME_CANDIDATES.find(p => existsSync(p));
  if (!hit) {
    throw new Error(
      'build-og: no Chrome or Edge found. Set CHROME_PATH to the executable.\n' +
        `Looked in:\n  ${CHROME_CANDIDATES.join('\n  ')}`,
    );
  }
  return hit;
}

// --virtual-time-budget is what makes this deterministic: Chrome fast-forwards
// its clock until the page is idle, so the webfonts are always loaded before
// the shot. Without it the first render occasionally lands on the fallback
// stack and one card ships in Arial.
function shoot(chrome, htmlPath, outPath, { width, height, transparent = false }) {
  const args = [
    '--headless',
    '--disable-gpu',
    '--no-sandbox',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--virtual-time-budget=10000',
    `--user-data-dir=${join(TMP, 'profile')}`,
    `--window-size=${width},${height}`,
    `--screenshot=${outPath}`,
  ];
  if (transparent) args.push('--default-background-color=00000000');
  args.push(`file:///${htmlPath.replace(/\\/g, '/')}`);
  execFileSync(chrome, args, { stdio: 'ignore' });
  if (!existsSync(outPath)) throw new Error(`build-og: Chrome produced no file at ${outPath}`);
}

/* ------------------------------------------------------------- the card page */

const escapeHtml = s =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Every number below is a step of scss/PROPORTIONS.md at the 16px base, not a
// value picked by eye:
//   86.2  spacing n=7        card padding
//   67.8 / 57.7 / 49.2 / 41.9  type n=9…6   headline, by length
//   22.1  type n=2           kicker (JetBrains Mono, tracking n=2) and footer
//   30.4  type n=4           wordmark
//   1.090 line-height n=5   the hero pairing
//   −0.0382em tracking n=2  display, not hero: hero tracking is calibrated for
//                           109.7px and at 67.8px it welds "I studied" shut.
//                           The matching positive word-spacing gives back
//                           exactly what the negative tracking takes from the
//                           space character, so words separate and letters stay
//                           tight.
//   741.6 = 1200/φ, 458.3 = 741.6/φ   where the grid rules fall
const HEADLINE_SIZE = length => (length <= 40 ? 67.8 : length <= 70 ? 57.7 : length <= 104 ? 49.2 : 41.9);

function cardHtml({ kicker, headline }) {
  const size = HEADLINE_SIZE(headline.length);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<style>
  /* The site's own self-hosted files, not Google Fonts: the card must set the
     same outlines the page and the favicon use (BRAND.md §4, one sans). */
  @font-face { font-family:'Instrument Sans'; font-weight:400 700; font-display:block;
    src:url('${FONTS}/instrument-sans-latin.woff2') format('woff2'); }
  @font-face { font-family:'Instrument Sans'; font-weight:400 700; font-display:block;
    src:url('${FONTS}/instrument-sans-latin-ext.woff2') format('woff2');
    unicode-range:U+0100-02AF, U+0304, U+0308, U+0329, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF; }
  @font-face { font-family:'JetBrains Mono'; font-weight:400 700; font-display:block;
    src:url('${FONTS}/jetbrains-mono-latin.woff2') format('woff2'); }
  *{ margin:0; padding:0; box-sizing:border-box; }
  html, body { width:${OG_IMAGE_SIZE.width}px; height:${OG_IMAGE_SIZE.height}px; }
  body {
    background:#1E3AFF;
    color:#fff;
    font-family:'Instrument Sans', system-ui, sans-serif;
    -webkit-font-smoothing:antialiased;
    position:relative;
    overflow:hidden;
  }
  /* The site shows its grid because the site is about systems. Same here. */
  .grid { position:absolute; inset:0; }
  .grid i { position:absolute; top:0; bottom:0; width:1px; background:rgba(255,255,255,.12); }
  .grid i:nth-child(1){ left:458.3px; }
  .grid i:nth-child(2){ left:741.6px; }
  .frame {
    position:relative;
    height:100%;
    padding:86.2px;
    display:flex;
    flex-direction:column;
    justify-content:space-between;
  }
  .top { display:flex; align-items:baseline; justify-content:space-between; gap:41.9px; }
  .wordmark {
    font-family:'Instrument Sans', system-ui, sans-serif;
    font-weight:500;
    font-size:30.4px;
    letter-spacing:-0.07em;
  }
  /* On the blue cover the full stop is white too, as in the site header:
     blue on blue would erase the signature. */
  .kicker {
    font-family:'JetBrains Mono', ui-monospace, monospace;
    font-weight:400;
    font-size:22.1px;
    line-height:1.236;
    letter-spacing:0.0382em;
    text-transform:uppercase;
    color:rgba(255,255,255,.8);
    text-align:right;
    max-width:741.6px;
  }
  /* The kicker breaks only between its parts: «2023–2026» never splits. */
  .kicker span { white-space:nowrap; }
  h1 {
    font-family:'Instrument Sans', system-ui, sans-serif;
    font-weight:500;
    font-size:${size}px;
    line-height:1.090;
    letter-spacing:-0.0382em;
    word-spacing:0.0382em;
    text-wrap:balance;
    padding-block:41.9px;
  }
  .foot {
    display:flex;
    align-items:baseline;
    justify-content:space-between;
    gap:41.9px;
    padding-top:32.9px;
    border-top:1px solid rgba(255,255,255,.32);
    font-size:22.1px;
    line-height:1.382;
    color:rgba(255,255,255,.8);
  }
  .foot b { font-weight:500; color:#fff; }
</style>
</head>
<body>
<div class="grid"><i></i><i></i></div>
<div class="frame">
  <div class="top">
    <div class="wordmark">JLP<span>.</span></div>
    <div class="kicker">${kicker.split(' · ').map(k => `<span>${escapeHtml(k)}</span>`).join(' · ')}</div>
  </div>
  <h1>${escapeHtml(headline)}</h1>
  <div class="foot">
    <div><b>José Luis Pizarro</b> — Senior Product Designer &amp; Design Engineer</div>
    <div>Madrid</div>
  </div>
</div>
</body>
</html>`;
}

/* ------------------------------------------------------------------ favicons */

// Drawn as geometry, not as a webfont: an SVG favicon is rendered by the
// visitor's browser, which has no access to Instrument Sans, so a <text> mark
// would ship as Arial there and as Instrument Sans in the PNGs generated here.
// The paths ARE Instrument Sans: the outlines of the self-hosted
// assets/fonts/instrument-sans-latin.woff2, extracted with fontTools and
// tracked at -0.07em like .atom-wordmark. The full stop is square because the
// typeface's is; the old favicon drew it round, which the wordmark never was.
//
// Two marks, one system (BRAND.md §4: brand blue as surface, white ink, the
// cover band of every page):
// - the tab icon is «J.»: «JLP.» at 16px is three grey smudges. Weight 600,
//   not the wordmark's 500, because a 16px stem at 500 is under one pixel.
// - the touch icon is the whole wordmark «JLP.» at 500, the one place with
//   room for it. Square and full bleed: iOS rounds the corners itself and
//   paints transparent ones black.
const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="JLP">
  <rect width="64" height="64" rx="14" fill="#1E3AFF"/>
  <path transform="matrix(0.05556 0 0 -0.05556 15.889 52.000)" fill="#fff" d="M137.3 -10Q99.3 -10 64.3 -4.5Q29.3 1 13.3 9V113Q33.2 104.7 61.3 99.4Q89.4 94 118.3 94Q179.7 94 209 117Q238.3 140 238.3 194.7V720H368.3V189Q368.3 89 309.3 39.5Q250.3 -10 137.3 -10Z"/>
  <path transform="matrix(0.05556 0 0 -0.05556 35.722 52.000)" fill="#fff" d="M65.3 0V144.3H209.7V0Z"/>
</svg>
`;

const TOUCH_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="JLP">
  <rect width="64" height="64" rx="0" fill="#1E3AFF"/>
  <path transform="matrix(0.02773 0 0 -0.02773 8.538 41.984)" fill="#fff" d="M140.7 -10Q102.7 -10 67.7 -4.5Q32.7 1 16.7 9V99Q38.6 89.9 69.6 83.9Q100.7 78 132.7 78Q199.3 78 232.5 105.5Q265.7 133 265.7 193.3V720H371.7V189Q371.7 89 312.7 39.5Q253.7 -10 140.7 -10Z"/>
  <path transform="matrix(0.02773 0 0 -0.02773 18.827 41.984)" fill="#fff" d="M74 0V720H180V0ZM126 0V87.3H542V0Z"/>
  <path transform="matrix(0.02773 0 0 -0.02773 33.220 41.984)" fill="#fff" d="M74 0V720H378.7Q456.7 720 511.8 694Q567 668 596.5 620Q626 572 626 505.7Q626 439.3 596.3 390.7Q566.7 342 511.5 315.2Q456.3 288.3 378.7 288.3H154.7V375.7H374Q445 375.7 482.5 409.8Q520 444 520 505.3Q520 566.7 482.8 599.7Q445.7 632.7 374 632.7H180V0Z"/>
  <path transform="matrix(0.02773 0 0 -0.02773 49.611 41.984)" fill="#fff" d="M70.7 0V123.7H194.3V0Z"/>
</svg>
`;

const faviconPage = (size, svg) =>
  `<!DOCTYPE html><html><head><meta charset="utf-8"/><style>*{margin:0;padding:0}html,body{width:${size}px;height:${size}px;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style></head><body>${svg}</body></html>`;

// A .ico may simply wrap a PNG (every browser since IE11 reads it), so the file
// is a 22-byte header in front of the bytes Chrome already produced.
function icoFromPng(png, size) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(1, 4); // one image

  const entry = Buffer.alloc(16);
  entry.writeUInt8(size >= 256 ? 0 : size, 0); // width
  entry.writeUInt8(size >= 256 ? 0 : size, 1); // height
  entry.writeUInt8(0, 2); // palette
  entry.writeUInt8(0, 3); // reserved
  entry.writeUInt16LE(1, 4); // colour planes
  entry.writeUInt16LE(32, 6); // bits per pixel
  entry.writeUInt32LE(png.length, 8);
  entry.writeUInt32LE(header.length + entry.length, 12);

  return Buffer.concat([header, entry, png]);
}

/* ----------------------------------------------------------------- pipeline */

// Una tarjeta por página, y otra en español para las de «Writing».
const CARDS = PAGES.flatMap(page => (page.writing ? ['en', 'es'] : ['en']).map(lang => ({ page, lang })));
// `node scripts/build-og.mjs writing` hace solo las que empiezan así, sin iconos.
const only = process.argv.slice(2).find(a => !a.startsWith('--'));

const expected = [
  ...CARDS.map(c => ogImage(c.page.file, c.lang)),
  'assets/favicon.svg',
  'assets/favicon.ico',
  'assets/apple-touch-icon.png',
];

if (check) {
  const missing = expected.filter(rel => !existsSync(join(ROOT, rel)));
  if (missing.length) {
    console.error(`build-og: ${missing.length} asset(s) missing — run npm run build:og`);
    for (const m of missing) console.error(`  · ${m}`);
    process.exit(1);
  }
  console.log('build-og: every asset present.');
  process.exit(0);
}

const chrome = findChrome();
console.log(`build-og: using ${chrome}`);

rmSync(TMP, { recursive: true, force: true });
mkdirSync(TMP, { recursive: true });

try {
  for (const { page, lang } of iconsOnly ? [] : CARDS.filter(c => !only || c.page.file.startsWith(only))) {
    const html = readFileSync(join(ROOT, lang === 'es' ? 'es' : '', page.file), 'utf8');
    const headline = plain(headlineOf(html));
    const kicker = plain(kickerOf(html));
    if (!headline) throw new Error(`build-og: ${page.file} has no <h1> to put on its card`);

    const tmpHtml = join(TMP, `${lang}-${page.file.replace(/\//g, '-')}`);
    writeFileSync(tmpHtml, cardHtml({ kicker, headline }), 'utf8');

    const out = join(ROOT, ogImage(page.file, lang));
    mkdirSync(dirname(out), { recursive: true });
    shoot(chrome, tmpHtml, out, OG_IMAGE_SIZE);
    console.log(`build-og: ${ogImage(page.file, lang)}  ${headline.slice(0, 60)}`);
  }

  if (!only) {
    writeFileSync(join(ROOT, 'assets', 'favicon.svg'), FAVICON_SVG, 'utf8');
    console.log('build-og: assets/favicon.svg');
  }

  for (const [size, name, svg] of only ? [] : [
    [32, 'favicon-32.png', FAVICON_SVG],
    [180, 'apple-touch-icon.png', TOUCH_ICON_SVG],
  ]) {
    const tmpHtml = join(TMP, `icon-${size}.html`);
    writeFileSync(tmpHtml, faviconPage(size, svg), 'utf8');
    const out = join(TMP, name);
    shoot(chrome, tmpHtml, out, { width: size, height: size, transparent: true });

    if (name === 'favicon-32.png') {
      writeFileSync(join(ROOT, 'assets', 'favicon.ico'), icoFromPng(readFileSync(out), size));
      console.log('build-og: assets/favicon.ico');
    } else {
      writeFileSync(join(ROOT, 'assets', name), readFileSync(out));
      console.log(`build-og: assets/${name}`);
    }
  }
} finally {
  rmSync(TMP, { recursive: true, force: true });
}
