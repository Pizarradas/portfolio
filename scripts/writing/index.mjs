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
// El orden de la lista no importa: el índice ordena por fecha.
import rules from './rules.mjs';
import entropy from './entropy.mjs';

export const ARTICLES = [rules, entropy].map(a => ({ ...a, file: `writing-${a.slug}.html` }));

export const PUBLISHED = ARTICLES.filter(a => a.status === 'published').sort((a, b) => (a.date < b.date ? 1 : -1));
