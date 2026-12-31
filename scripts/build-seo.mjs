// Generates the two files a crawler looks for before it looks at any page:
// sitemap.xml and robots.txt.
//
//   node scripts/build-seo.mjs           write both
//   node scripts/build-seo.mjs --check   write nothing, exit 1 if either is stale
//
// The sitemap declares all fourteen URLs — seven English, seven Spanish — and
// pairs each one with its translated twin through xhtml:link. That is the half
// of hreflang a crawler cannot get from the page alone: the <link rel=alternate>
// tags in the head only prove the claim from one side, and Google wants both.
//
// CAVEAT, and it is the important one: this site is published at
// pizarradas.github.io/portfolio/, a GitHub Pages *project* path. A crawler only
// reads robots.txt from the domain root — pizarradas.github.io/robots.txt —
// which belongs to a different repository. The file written here is therefore
// inert until the site moves to its own domain or to the user page. The sitemap
// does NOT depend on it: submit the URL directly in Google Search Console.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { BASE, PAGES, pageUrl } from './site.config.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');

// Real dates or none. The last commit that touched the English page is the last
// time its content actually changed; a file mtime is just when it was checked
// out, and inventing a date is exactly the kind of unsourced number BRAND.md §7
// rules out.
//
// A page with changes still to commit is dated today: the sitemap is built
// before the commit that publishes it, so the last commit is always one behind.
function lastModified(file) {
  try {
    const pending = execFileSync('git', ['status', '--porcelain', '--', file], {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (pending) return new Date().toLocaleDateString('sv-SE');

    const out = execFileSync('git', ['log', '-1', '--format=%cI', '--', file], {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    return out ? out.slice(0, 10) : '';
  } catch {
    return '';
  }
}

const xml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function urlEntry({ loc, alternates, lastmod, priority }) {
  const lines = [`  <url>`, `    <loc>${xml(loc)}</loc>`];
  for (const [hreflang, href] of alternates) {
    lines.push(`    <xhtml:link href="${xml(href)}" hreflang="${hreflang}" rel="alternate"/>`);
  }
  if (lastmod) lines.push(`    <lastmod>${lastmod}</lastmod>`);
  lines.push(`    <priority>${priority}</priority>`, `  </url>`);
  return lines.join('\n');
}

function sitemap() {
  const entries = [];

  for (const page of PAGES.filter(p => !p.draft)) {
    const en = pageUrl(page.file, 'en');
    const es = pageUrl(page.file, 'es');
    const alternates = [
      ['en', en],
      ['es', es],
      ['x-default', en],
    ];
    // Un artículo dice su fecha; el resto, la de su último commit.
    const lastmod = page.modified ?? lastModified(page.file);

    // Both languages are canonical in their own right, so both are listed. Each
    // one repeats the full alternate set — a partial set reads to a crawler as
    // a broken pair and the hreflang cluster is dropped.
    entries.push(urlEntry({ loc: en, alternates, lastmod, priority: page.priority }));
    entries.push(urlEntry({ loc: es, alternates, lastmod, priority: page.priority }));
  }

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">`,
    ...entries,
    `</urlset>`,
    ``,
  ].join('\n');
}

// Everything in the repository is served, not just the pages: GitHub Pages
// publishes the whole tree, so https://joseluispizarro.com/CLAUDE.md answers 200
// and so does every SCSS partial and build script. None of it is linked from
// anywhere, but none of it is protected either, and it is not what the site is
// for. Disallow is the right lever here precisely because nothing links to it —
// robots.txt stops crawling, not indexing, and a URL with no inbound links has
// no other way in.
//
// assets/demos/ is deliberately NOT on this list. That page carries its own
// `noindex` meta, and a crawler has to be allowed to fetch a page before it can
// read the tag telling it to stay away. Disallowing it would preserve the very
// thing the tag exists to prevent.
const PRIVATE = ['/scss/', '/scripts/', '/i18n/', '/.claude/', '/node_modules/'];
const PRIVATE_FILES = ['/*.md$', '/package.json', '/package-lock.json', '/prepros.config'];

function robots() {
  return [
    `# Static portfolio. Every page is meant to be indexed; the sources that`,
    `# build them are served by GitHub Pages but are not part of the site.`,
    `User-agent: *`,
    `Allow: /`,
    ...PRIVATE.map(p => `Disallow: ${p}`),
    ...PRIVATE_FILES.map(p => `Disallow: ${p}`),
    ``,
    `Sitemap: ${BASE}/sitemap.xml`,
    ``,
  ].join('\n');
}

const files = [
  ['sitemap.xml', sitemap()],
  ['robots.txt', robots()],
];

// Git en Windows (core.autocrlf) deja los ficheros con CRLF: se comparan sin
// contar los finales de línea, o el check daría rojo sin cambio real.
const sameText = (a, b) => a.replace(/\r\n/g, '\n') === b.replace(/\r\n/g, '\n');

let stale = 0;
for (const [name, body] of files) {
  const path = join(ROOT, name);
  const current = existsSync(path) ? readFileSync(path, 'utf8') : null;
  // Al comprobar no cuentan las fechas: salen del último commit, así que cada
  // commit las deja atrás y el check daría rojo siempre justo después.
  const undated = s => (check ? s.replace(/\s*<lastmod>[^<]*<\/lastmod>/g, '') : s);
  if (current !== null && sameText(undated(current), undated(body))) {
    console.log(`build-seo: ${name} up to date`);
    continue;
  }
  if (check) {
    console.error(`build-seo: ${name} is stale — run npm run build:seo`);
    stale++;
    continue;
  }
  writeFileSync(path, body, 'utf8');
  console.log(`build-seo: ${name}`);
}

if (stale) process.exit(1);
