// Genera la sección «Writing»: cada artículo, el índice público y los enlaces
// desde los casos.
//
//   npm run build:writing   escribe todo, borradores incluidos
//   npm run check:writing   no escribe; falla si algo no está listo para publicarse
//
// La fuente es scripts/writing/: un fichero por artículo, con los dos idiomas. De
// ahí salen writing.html, writing-*.html, i18n/writing.json (que build-i18n suma a
// su diccionario) y el bloque de borradores de .gitignore. Nada de eso se edita a
// mano.
//
// La cabecera, la analítica y el pie se toman de un caso en cada build: si cambian
// allí, cambian aquí, y no hay una segunda copia que mantener.
//
// Va ANTES de build-wordmark, build-i18n y build-seo, que rellenan lo que esto
// deja marcado.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { ARTICLES, PUBLISHED } from './writing/index.mjs';
import { drawBoard } from './writing/board.mjs';
import { t } from './writing/t.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const SHELL = 'case-syx.html';
const INDEX = 'writing.html';

const read = f => readFileSync(join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
const problems = [];
const fail = m => problems.push(m);

/* ------------------------------------------------------------- diccionario */

// Lo que un artículo dice en español, en la forma en que build-i18n lo busca: por
// trozo de texto entre etiquetas. Si una frase lleva un enlace o un `<code>`, los
// dos idiomas tienen que llevar las mismas etiquetas y en el mismo orden.
const general = JSON.parse(read('i18n/es.json'));
const known = new Map([...general.__same.map(s => [s, s]), ...Object.entries(general).filter(([k]) => k !== '__same')]);
const dict = new Map();
const LETTERS = /[A-Za-zÀ-ÖØ-öø-ÿ]/;

function add(en, es) {
  if (!LETTERS.test(en)) return;
  const before = dict.get(en) ?? known.get(en);
  if (before !== undefined && before !== es) throw new Error(`build-writing: «${en}» ya se traduce como «${before}» y aquí pone «${es}». La misma frase no puede tener dos traducciones.`);
  if (!known.has(en)) dict.set(en, es);
}

/** El inglés de un texto, después de apuntar su español. */
function say(text) {
  if (typeof text === 'string') { add(text, text); return text; }
  const { en, es } = text ?? {};
  if (!en || !es) throw new Error(`build-writing: falta un idioma en ${JSON.stringify(text)}`);
  const tags = s => (s.match(/<[^>]+>/g) || []).join('');
  if (tags(en) !== tags(es)) throw new Error(`build-writing: los dos idiomas no llevan las mismas etiquetas en «${en}»`);
  const runs = s => s.split(/<[^>]+>/).map(r => r.trim());
  const spanish = runs(es);
  runs(en).forEach((r, i) => r && add(r, spanish[i]));
  return en;
}

const attr = s => say(s).replace(/"/g, '&quot;');
const escape = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* ----------------------------------------------------------------- figuras */

// El juego de gráficos. Una idea que pida otro se añade aquí, no en la página.
const FIGURES = {
  // Un círculo vacío por cosa contada.
  dots: (f, id) => {
    const w = f.columns * 10, h = f.rows * 10;
    return `<svg aria-label="${attr(f.alt)}" class="mol-ghost-dots" role="img" viewBox="0 0 ${w} ${h}"><defs><pattern height="10" id="dots-${id}" patternUnits="userSpaceOnUse" width="10"><circle cx="5" cy="5" r="3.2"></circle></pattern></defs><rect fill="url(#dots-${id})" height="${h}" width="${w}"></rect></svg>`;
  },
  // Cuadrados agrupados: [rótulo, 'on off ghost', cifra?]. `shape` elige el reparto.
  cells: f => {
    const SHAPES = { modes: '', rules: ' mol-tally--rules', versions: ' mol-tally--versions' };
    if (!(f.shape in SHAPES)) throw new Error(`build-writing: no existe el reparto «${f.shape}»`);
    const mark = m => `<i${{ on: ' class="is-on"', ghost: ' class="is-ghost"', off: '' }[m] ?? ''}></i>`;
    const items = f.items.map(([label, marks, note]) =>
      `<li><span aria-hidden="true" class="mol-tally__cells">${marks.split(' ').map(mark).join('')}</span><b>${say(label)}</b>${note ? `<span>${say(note)}</span>` : ''}</li>`);
    return `<ul class="mol-tally${SHAPES[f.shape]}">\n${items.join('\n')}\n</ul>`;
  },
  // Código. No se traduce.
  code: f => `<pre aria-label="${attr(f.alt)}" class="mol-code-block" role="region" tabindex="0"><code>${f.lines.map(escape).join('\n')}</code></pre>`,
  // Un diagrama. Ver writing/board.mjs.
  board: async f => {
    say(t('Read as text', 'Leer como texto'));
    const plain = {
      id: f.id,
      name: say(f.name),
      frames: f.frames?.map(x => ({ ...x, name: say(x.name) })),
      nodes: f.nodes.map(n => ({ ...n, text: say(n.text) })),
      edges: f.edges.map(([a, b, label, tone]) => [a, b, label && say(label), tone]),
    };
    return drawBoard(plain, Object.fromEntries([...known, ...dict]));
  },
};

/* ------------------------------------------------------------------- texto */

const MONTHS = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
};
function dateOf(a) {
  if (!a.date) return say(t('[FALTA: publication date]', '[FALTA: fecha de publicación]'));
  const [y, m, d] = a.date.split('-').map(Number);
  return `<time datetime="${a.date}">${say(t(`${d} ${MONTHS.en[m - 1]} ${y}`, `${d} de ${MONTHS.es[m - 1]} de ${y}`))}</time>`;
}

// A 180 palabras por minuto, contando también los pies: quien ojea lee menos y
// quien lee despacio no se encuentra con más de lo prometido.
function minutesOf(a) {
  const words = [a.lede, a.closing, a.credit, ...a.pills.flatMap(p => [...p.lines, p.caption, p.text, p.tryIt])]
    .filter(Boolean).map(x => Math.max(x.en.split(/\s+/).length, x.es.split(/\s+/).length)).reduce((x, y) => x + y, 0);
  const n = Math.max(1, Math.ceil(words / 180));
  return say(t(`${n} min read`, `${n} min de lectura`));
}

const number = i => String(i + 1).padStart(2, '0');

/* --------------------------------------------------------------- plantilla */

const shell = read(SHELL);
const TITLED = /<meta content="[^"]*" name="description"\/>\s*<title>[^<]*<\/title>/;
const emptied = (html, name) => html.replace(new RegExp(`(<!-- ${name}:start -->)[\\s\\S]*?(<!-- ${name}:end -->)`), '$1$2');
const FILLED = ['i18n:head', 'i18n:switch', 'wordmark'];

function pageOf({ file, title, description, main, current }) {
  let head = shell.slice(0, shell.indexOf('<main id="main">'));
  if (!TITLED.test(head)) throw new Error(`build-writing: no encuentro la descripción y el título en ${SHELL}`);
  const headline = say(t(`${title.en} · José Luis Pizarro`, `${title.es} · José Luis Pizarro`));
  head = head.replace(TITLED, () => `<meta content="${attr(description)}" name="description"/><title>${headline}</title>`);
  for (const name of FILLED) head = emptied(head, name);
  head = head.replace(`<a href="${INDEX}">`, `<a aria-current="${current}" href="${INDEX}">`);

  let foot = shell.slice(shell.indexOf('</main>'));
  // Lo que solo hace falta en un caso: el índice, la entrada por scroll y LAIYA.
  for (const js of ['reveal', 'case-toc', 'laiya']) foot = foot.replace(new RegExp(`<script[^>]* src="js/${js}\\.js"></script>|<script src="js/${js}\\.js"></script>`), '');

  let html = `${head}<main id="main">${main}${foot}`;
  // La cabecera viene prestada de un caso. Si allí cambia de forma y aquí se
  // recorta mal, la página sale sin estilos y ninguna otra comprobación lo ve:
  // pasó el 26/12/2026, con todo en verde.
  for (const piece of ['css/portfolio.css', 'googletagmanager.com', 'class="atom-skip-link"', 'class="mol-nav"', 'class="org-footer', 'js/lang-switch.js', `href="${INDEX}"`, ...FILLED.map(n => `<!-- ${n}:start -->`)]) {
    if (!html.includes(piece)) throw new Error(`build-writing: a ${file} le falta ${piece}. ¿Ha cambiado la cabecera de ${SHELL}?`);
  }
  // Lo que rellenan los otros generadores se conserva, para no darlo por cambiado.
  if (existsSync(join(ROOT, file))) {
    const now = read(file);
    for (const name of FILLED) {
      const kept = now.match(new RegExp(`<!-- ${name}:start -->([\\s\\S]*?)<!-- ${name}:end -->`));
      if (kept) html = html.replace(`<!-- ${name}:start --><!-- ${name}:end -->`, () => `<!-- ${name}:start -->${kept[1]}<!-- ${name}:end -->`);
    }
  }
  return html;
}

const opener = ({ eyebrow, title, lede, meta }) => `<header class="org-case-opener">
<div class="org-case-opener__band syx-on-brand syx-span-survey">
<div class="org-case-opener__copy">
<p class="atom-eyebrow">${eyebrow}</p>
<h1>${say(title)}</h1>
<p class="org-case-opener__lede">${say(lede)}</p>
${meta ? `<p class="org-article__meta">${meta}</p>\n` : ''}</div>
</div>
</header>`;

const exits = (label, cells) => `<nav aria-label="${attr(label)}" class="org-case-next syx-on-brand">${cells
  .map(([href, small, big, contact]) => `<a${contact ? ' class="org-case-next__contact"' : ''} href="${href}"><span>${say(small)}</span><strong>${say(big)}</strong></a>`)
  .join('')}</nav>`;
const CONTACT = q => ['mailto:profesional.pizarro@gmail.com', q, t('Get in touch →', 'Escríbeme →'), true];

/* ---------------------------------------------------------------- artículo */

async function articlePage(a) {
  if (a.pills.length !== 5) throw new Error(`build-writing: ${a.slug} tiene ${a.pills.length} píldoras y son 5`);
  const pills = [];
  for (const [i, p] of a.pills.entries()) {
    if (p.lines.length !== 3) throw new Error(`build-writing: ${a.slug}/${p.id} tiene ${p.lines.length} líneas y son 3`);
    const draw = FIGURES[p.figure.type];
    if (!draw) throw new Error(`build-writing: ${a.slug}/${p.id} pide un gráfico que no existe: ${p.figure.type}`);
    pills.push(`<section aria-labelledby="${p.id}-title" class="mol-pill">
<p class="atom-eyebrow">${say(t(`${number(i)} · ${p.kicker.en}`, `${number(i)} · ${p.kicker.es}`))}</p>
<h2 id="${p.id}-title">${p.lines.map(l => `<span>${say(l)}</span>`).join('')}</h2>
<figure class="mol-case-figure">${await draw(p.figure, p.id)}<figcaption>${say(p.caption)}</figcaption></figure>
<p>${say(p.text)}</p>
${p.tryIt ? `<p class="mol-pill__try"><strong>${say(t('Try it', 'Pruébalo'))}</strong> ${say(p.tryIt)}</p>\n` : ''}</section>`);
  }
  const main = `<article class="org-case org-article">${opener({
    eyebrow: say(t(`Writing · ${a.topic.en}`, `Notas · ${a.topic.es}`)),
    title: a.title,
    lede: a.lede,
    meta: minutesOf(a),
  })}
<div class="org-article__body syx-span-survey">
${pills.join('\n')}
<blockquote>${say(a.closing)}</blockquote>
${a.credit ? `<p class="org-article__meta">${say(a.credit)}</p>\n` : ''}<p class="org-article__meta">${dateOf(a)}</p>
</div>
${exits(t('Article navigation', 'Navegación del artículo'), [
    [INDEX, t('Back', 'Volver'), t('All writing', 'Todas las notas')],
    [a.related.file, t('Related case study', 'Caso relacionado'), `${a.related.name} →`],
    CONTACT(t('Questions about this article?', '¿Preguntas sobre este artículo?')),
  ])}</article>`;
  return pageOf({ file: a.file, title: a.title, description: a.description, main, current: 'true' });
}

/* ------------------------------------------------------------------ índice */

export const SECTION = {
  title: t('Short notes on design systems and AI', 'Notas breves sobre sistemas de diseño e IA'),
  description: t('Short notes by José Luis Pizarro on design systems and AI. One idea each, with its evidence and something to try.', 'Notas breves de José Luis Pizarro sobre sistemas de diseño e IA. Una idea en cada una, con su prueba y algo que puedes probar.'),
  lede: t('One idea in each, with the evidence next to it and something you can try with your team.', 'Una idea en cada una, con la prueba al lado y algo que puedes probar con tu equipo.'),
};

function indexPage() {
  const entries = PUBLISHED.map(a => `<li>
<p class="org-article__meta">${dateOf(a)} · <span>${say(a.topic)}</span> · <span>${minutesOf(a)}</span></p>
<h2><a href="${a.file}">${say(a.title)}</a></h2>
<p>${say(a.summary)}</p>
<ol class="mol-writing-list__steps">${a.pills.map(p => `<li>${say(p.kicker)}</li>`).join('')}</ol>
</li>`);
  const main = `<div class="org-case org-article">${opener({ eyebrow: say(t('Writing', 'Notas')), title: SECTION.title, lede: SECTION.lede })}
<div class="org-article__body syx-span-survey">
<ol class="mol-writing-list">
${entries.join('\n')}
</ol>
</div>
${exits(t('Writing navigation', 'Navegación de las notas'), [
    ['/#work', t('Back', 'Volver'), t('Selected work', 'Proyectos seleccionados')],
    ['/#about', t('Who writes this', 'Quién escribe'), t('About me →', 'Sobre mí →')],
    CONTACT(t('Do you see it differently?', 'Si lo ves de otra manera')),
  ])}</div>`;
  return pageOf({ file: INDEX, title: SECTION.title, description: SECTION.description, main, current: 'page' });
}

/* ------------------------------------------------------- enlaces desde casos */

function withRelated(file, html) {
  const START = '<!-- writing:related:start -->', END = '<!-- writing:related:end -->';
  const a = html.indexOf(START), b = html.indexOf(END);
  const mine = PUBLISHED.filter(x => x.related.file === file).slice(0, 3);
  if (a < 0 || b < 0) {
    if (mine.length) throw new Error(`build-writing: a ${file} le faltan los marcadores writing:related`);
    return html;
  }
  const links = mine.map(x => `<a class="atom-text-link" href="${x.file}">${say(x.title)} →</a>`.replace(/>(.*) →</, (_, s) => { add(`${x.title.en} →`, `${x.title.es} →`); return `>${s} →<`; }));
  return html.slice(0, a + START.length) + links.join('') + html.slice(b);
}

/* ------------------------------------------------------------------ salida */

const out = new Map();
if (PUBLISHED.length) out.set(INDEX, indexPage());
for (const a of ARTICLES) out.set(a.file, await articlePage(a));
for (const file of new Set(ARTICLES.map(a => a.related.file))) out.set(file, withRelated(file, read(file)));
out.set('i18n/writing.json', `${JSON.stringify(Object.fromEntries(dict), null, 2)}\n`);

const drafts = ARTICLES.filter(a => a.status !== 'published');
const ignored = drafts.flatMap(a => [`/${a.file}`, `/es/${a.file}`, `/assets/og/${a.file.replace('.html', '.png')}`]);
const G = ['# writing:drafts:start — lo escribe build-writing.mjs', '# writing:drafts:end'];
const gitignore = read('.gitignore');
const [ga, gb] = G.map(m => gitignore.indexOf(m));
if (ga < 0 || gb < 0) throw new Error('build-writing: a .gitignore le falta el bloque writing:drafts');
out.set('.gitignore', `${gitignore.slice(0, ga + G[0].length)}\n${ignored.map(l => `${l}\n`).join('')}${gitignore.slice(gb)}`);

/* ---------------------------------------------------------------- barrera */

const isDraft = f => drafts.some(a => a.file === f);
const today = new Date().toISOString().slice(0, 10);

for (const a of PUBLISHED) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(a.date || '')) fail(`${a.slug}: está publicado y no tiene fecha`);
  else if (a.date > today) console.warn(`build-writing: ${a.slug} lleva fecha futura, ${a.date}. No lo lleves a main antes.`);
  if (JSON.stringify(a).includes('[FALTA')) fail(`${a.slug}: está publicado y le queda algún [FALTA]`);
  if (JSON.stringify(a).includes('[Draft]')) fail(`${a.slug}: está publicado y pone [Draft]`);
  if (a.description.en.length > 160 || a.description.es.length > 160) fail(`${a.slug}: la descripción pasa de 160 caracteres (${a.description.en.length} en inglés, ${a.description.es.length} en español)`);
  if (!existsSync(join(ROOT, a.related.file))) fail(`${a.slug}: el caso relacionado no existe, ${a.related.file}`);
  for (const d of drafts) if (out.get(a.file).includes(d.file)) fail(`${a.slug}: enlaza al borrador ${d.slug}`);
}
try {
  const tracked = execFileSync('git', ['ls-files', '--', ...drafts.flatMap(a => [a.file, `es/${a.file}`])], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  if (drafts.length && tracked) fail(`hay borradores dentro de Git y se publicarían: ${tracked.split('\n').join(', ')}`);
} catch { /* sin Git no hay nada que comprobar */ }

for (const [file, body] of out) {
  const path = join(ROOT, file);
  const now = existsSync(path) ? read(file) : null;
  if (now === body) continue;
  if (check) {
    if (now === null && isDraft(file)) continue; // en una copia limpia no están, y está bien
    fail(`${file} está desfasado: npm run build:writing`);
  } else {
    writeFileSync(path, body, 'utf8');
    console.log(`build-writing: ${file}${isDraft(file) ? ' (borrador)' : ''}`);
  }
}

if (problems.length) {
  for (const p of problems) console.error(`build-writing: ${p}`);
  if (check) process.exit(1);
} else if (check) console.log(`build-writing: ${PUBLISHED.length} publicado(s), ${drafts.length} borrador(es), todo en orden.`);
