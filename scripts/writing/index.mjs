// Registro de artículos de «Writing». Es el catálogo interno: de aquí salen el
// índice público, el sitemap, los metadatos y los enlaces desde los casos.
//
//   Un artículo nuevo: un fichero en esta carpeta y su línea aquí abajo.
//
// Cada fichero dice su estado:
//   draft      se genera en local para verlo. No se enlaza, no entra en el
//              sitemap, lleva `noindex` y Git lo ignora
//   published  necesita fecha y no puede quedarle ningún [FALTA]
//
// El orden de la lista casi no importa: el índice ordena por fecha y, si
// dos coinciden, pone antes el último de la lista.
import rules from './rules.mjs';
import entropy from './entropy.mjs';
import uncertainty from './uncertainty.mjs';
import room from './room.mjs';
import loop from './loop.mjs';
import sass from './sass.mjs';
import trace from './trace.mjs';

// La sección tiene su carpeta desde el 27/12/2026; antes, writing-*.html en la raíz.
export const INDEX = 'writing/index.html';

export const ARTICLES = [rules, entropy, uncertainty, room, loop, sass, trace].map(a => ({ ...a, file: `writing/${a.slug}.html` }));

export const PUBLISHED = ARTICLES.filter(a => a.status === 'published').reverse().sort((a, b) => b.date.localeCompare(a.date));
