// Pone el sello de versión en las páginas escritas a mano (ver version.mjs).
//
//   npm run build:version          escribe, y rehace las notas y es/
//   node scripts/build-version.mjs --check   falla si algún sello está viejo
//
// Las notas lo reciben en build-writing y es/ lo hereda en build-i18n. Hace falta
// después de cambiar cualquier SCSS (cuando Prepros ya ha compilado) o cualquier js/.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { PAGE_FILES } from './site.config.mjs';
import { stamp } from './version.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
let stale = 0;

for (const file of [...PAGE_FILES.filter(f => !f.startsWith('writing')), '404.html']) {
  const path = join(ROOT, file);
  const now = readFileSync(path, 'utf8');
  const next = stamp(now);
  if (next === now) continue;
  if (check) { console.error(`build-version: ${file} pide una versión vieja: npm run build:version`); stale++; continue; }
  writeFileSync(path, next, 'utf8');
  console.log(`build-version: ${file}`);
}
if (stale) process.exit(1);
