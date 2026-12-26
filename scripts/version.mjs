// El sello de versión de las hojas y los scripts propios: `js/reveal.js?v=1a2b3c4d`.
//
// GitHub Pages deja guardar cada fichero diez minutos. En ese rato quien ya había
// entrado podía recibir el HTML nuevo con el CSS viejo. El sello sale del contenido:
// si el fichero cambia, cambia la dirección y el navegador lo pide otra vez.
//
// Las librerías de js/vendor/ no lo llevan. No cambian entre publicaciones, y
// three.laiya.min.js se pide desde el HTML y desde dos módulos: con direcciones
// distintas se descargaría dos veces.

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const seen = new Map();
// Git cambia los finales de línea al sacar una copia: no cuentan.
const body = f => readFileSync(join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');

export function versionOf(file) {
  if (!seen.has(file)) {
    // laiya.js carga el resto de LAIYA con su mismo sello, así que los resume a todos.
    const files = file === 'js/laiya.js' ? readdirSync(join(ROOT, 'js')).filter(f => /^laiya.*\.js$/.test(f)).sort().map(f => `js/${f}`) : [file];
    seen.set(file, createHash('sha256').update(files.map(body).join('\n')).digest('hex').slice(0, 8));
  }
  return seen.get(file);
}

// Solo dentro de una etiqueta <link> o <script>, y solo lo propio.
export const stamp = html => html.replace(
  /(<(?:link|script)\b[^>]*?\s(?:href|src)=")(\/?)((?:css|js)\/(?!vendor\/)[\w./-]+\.(?:css|js))(?:\?v=\w+)?"/g,
  (_, open, slash, file) => {
    if (!existsSync(join(ROOT, file))) throw new Error(`version: no existe ${file}`);
    return `${open}${slash}${file}?v=${versionOf(file)}"`;
  },
);
