// Escribe el menú en todas las páginas inglesas y en los dos idiomas de la 404.
//
//   node scripts/build-nav.mjs           escribe
//   node scripts/build-nav.mjs --check   falla si alguna página tiene otro menú
//
// Los enlaces se declaran una vez, en NAV (site.config.mjs). El español de las
// demás páginas sale de build-i18n, que va después. El selector de idioma no es
// cosa de este script: vive en su propio bloque marcado.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { CV, NAV, PAGE_FILES } from './site.config.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const DICT = JSON.parse(readFileSync(join(ROOT, 'i18n', 'es.json'), 'utf8'));

const cv = `<a aria-label="CV (PDF, 1.3 MB)" href="${CV.en}" title="CV (PDF, 1.3 MB)" type="application/pdf">CV</a>`;
const links = to => NAV.map(n => `<a href="${to(n)}">${n.label}</a>`).join('');
const spanish = () => NAV.map(n => `<a href="/es${n.href.startsWith('/') ? '' : '/'}${n.href}">${DICT[n.label]}</a>`).join('');

let stale = 0;
const put = (file, edit) => {
  const path = join(ROOT, file);
  const now = readFileSync(path, 'utf8');
  const next = edit(now);
  if (next === now) return;
  if (check) { console.error(`build-nav: ${file} tiene otro menú: npm run build:nav`); stale++; return; }
  writeFileSync(path, next, 'utf8');
  console.log(`build-nav: ${file}`);
};
const swap = (html, file, re, body) => {
  if (!re.test(html)) throw new Error(`build-nav: no encuentro el menú en ${file}`);
  return html.replace(re, (_, open, close) => open + body + close);
};

for (const file of PAGE_FILES.filter(f => !f.startsWith('writing'))) {
  put(file, html => swap(html, file,
    /(<nav aria-label="Primary navigation" class="mol-nav">)[\s\S]*?(\s*<!-- i18n:switch:start -->)/,
    // En la propia home las secciones son anclas de la misma página.
    links(n => (file === 'index.html' ? n.href.replace(/^\/#/, '#') : n.href)) + cv));
}
// La 404 se sirve en cualquier ruta, así que todo va desde la raíz.
put('404.html', html => swap(swap(html, '404.html',
  /(<nav aria-label="Primary navigation"[^>]*>)[\s\S]*?(\s*<div )/, links(n => (n.href.startsWith('/') ? n.href : `/${n.href}`))), '404.html',
  /(<nav aria-label="Navegación principal"[^>]*>)[\s\S]*?(\s*<div )/, spanish()));

if (stale) process.exit(1);
