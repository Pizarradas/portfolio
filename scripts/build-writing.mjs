// Genera la sección «Writing»: cada artículo, el índice público y los enlaces
// desde los casos.
//
//   npm run build:writing   escribe todo, borradores incluidos
//   npm run check:writing   no escribe; falla si algo no está listo para publicarse
//
// La fuente es scripts/writing/: un fichero por artículo, con los dos idiomas. De
// ahí salen la carpeta writing/, i18n/writing.json (que build-i18n suma a su
// diccionario), las redirecciones desde las direcciones antiguas y el bloque de
// borradores de .gitignore. Nada de eso se edita a mano.
//
// La cabecera, la analítica y el pie se toman de un caso en cada build: si cambian
// allí, cambian aquí, y no hay una segunda copia que mantener.
//
// Va ANTES de build-wordmark, build-i18n y build-seo, que rellenan lo que esto
// deja marcado.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { ARTICLES, INDEX, PUBLISHED } from './writing/index.mjs';
import { drawBoard, glyph } from './writing/board.mjs';
import { ARTS } from './writing/art.mjs';
import { t } from './writing/t.mjs';
import { SAMPLES } from './writing/samples.mjs';
import { stamp } from './version.mjs';
import { PAGE_FILES, ogImage, pageUrl, shortPath } from './site.config.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const SHELL = 'case-syx.html';
// Como se enlaza el índice: `writing/`.
const HOME = shortPath(INDEX);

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
const icon = name => `<svg aria-hidden="true" class="atom-board-art mol-figure-art" viewBox="0 0 32 32">${ARTS[name].map(([kind, d]) => `<path${kind ? ` class="is-${kind}"` : ''} d="${d}"></path>`).join('')}</svg>`;
const MARKS = {
  on: '<path d="M3 8.5L6.5 12L13 4.5"></path>',
  bad: '<path d="M4 4L12 12M12 4L4 12"></path>',
  off: '<path d="M4 4L12 12M12 4L4 12"></path>',
};
const mark = m => {
  if (!(m in MARKS)) throw new Error(`build-writing: no existe la marca «${m}»`);
  return `<i class="is-${m}"><svg aria-hidden="true" viewBox="0 0 16 16">${MARKS[m]}</svg></i>`;
};

const FIGURES = {
  // Lo que se nombra frente a lo que existe: dos hojas con las mismas etiquetas,
  // llenas en una y vacías en la otra. La capa rellena y la línea de la segunda
  // solo se ven mientras js/writing-figures.js pasa la comprobación.
  dots: (f, id) => {
    const W = 22, H = 14;
    const w = f.columns * W, h = f.rows * H;
    const total = f.columns * f.rows;
    const tag = (name, full) => `<pattern height="${H}" id="${name}" patternUnits="userSpaceOnUse" width="${W}"><path${full ? ' class="is-full"' : ''} d="M2 2H14.5L19.5 7L14.5 12H2Z"></path>${full ? '<circle cx="14" cy="7" r="1.3"></circle>' : ''}</pattern>`;
    const field = (name, own = '') => `<rect${own} fill="url(#${name})" height="${h}" width="${w}"></rect>`;
    const sheet = (kind, art, label, count, svg) => `<div class="mol-ghosts__sheet mol-ghosts__sheet--${kind}">
<p class="mol-ghosts__head">${icon(art)}<span>${say(label)}</span><b>${count}</b></p>
${svg}
</div>`;
    const name = `dots-${id}`;
    return `<div class="mol-ghosts">
${sheet('said', 'guide', f.said, total, `<svg aria-hidden="true" class="mol-ghosts__field" viewBox="0 0 ${w} ${h}"><defs>${tag(`${name}-said`, true)}</defs>${field(`${name}-said`)}</svg>`)}
<span class="mol-ghosts__check">${icon('scan')}</span>
${sheet('found', 'missing', f.found, 0, `<svg aria-label="${attr(f.alt)}" class="mol-ghosts__field mol-ghost-dots" role="img" viewBox="0 0 ${w} ${h}"><defs>${tag(name)}${tag(`${name}-full`, true)}</defs>${field(name)}${field(`${name}-full`, ' class="mol-ghost-dots__full"')}<path class="mol-ghost-dots__scan" d="M0 0V${h}"></path></svg>`)}
${f.names ? `<div class="mol-ghosts__names"><p>${say(f.some)}</p><ul>${f.names.map(n => `<li><code>${escape(say(n))}</code></li>`).join('')}</ul></div>\n` : ''}</div>`;
  },
  // Tareas por grupo: [rótulo, marcas, cifra]. `on` superada; `bad` y `off`, dos
  // motivos de suspenso. `total` reparte las mismas marcas a escala, con su cifra.
  cells: f => {
    const items = f.items.map(([label, marks, note]) =>
      `<li><b>${say(label)}</b><span aria-hidden="true" class="mol-tally__cells">${marks.split(' ').map(mark).join('')}</span><span>${say(note)}</span></li>`);
    const all = f.items.flatMap(([, marks]) => marks.split(' '));
    const total = f.total?.map(([m, text]) => {
      const count = all.filter(x => x === m).length;
      return `<li class="is-${m}" style="--share:${count}">${mark(m)}<b>${count}</b><span>${say(text)}</span></li>`;
    });
    return `<div class="mol-tally">
${total ? `<ul class="mol-tally__total">${total.join('')}</ul>\n` : ''}<ul class="mol-tally__cards">
${items.join('\n')}
</ul>
</div>`;
  },
  // Lo hecho con cada versión: [versión, fecha, nombres…]. Una ficha por nombre; con
  // `*` delante, la que tiene página propia. Sin versión, `null`: van en discontinuo.
  shelf: f => `<ol class="mol-shelf">
${f.items.map(([version, when, ...names]) => `<li${version ? '' : ' class="is-ghost"'}><p class="mol-shelf__head"><b>${say(version ?? f.none)}</b>${when ? `<span>${say(when)}</span>` : ''}</p><ul>${names.map(n => {
    const [own, text] = Array.isArray(n) ? [true, n[0]] : [false, n];
    return `<li${own ? ' class="is-own"' : ''}>${say(text)}</li>`;
  }).join('')}</ul></li>`).join('\n')}
</ol>`,
  // Lo que dura cada cosa, mes a mes: [rótulo, qué es, [tono, primer mes, último mes,
  // texto?]…]. Los meses van de 1 a 12. `on`, se cumple; `soft`, a medias; `ghost`, no.
  lanes: f => {
    const [from, to] = f.months;
    const bar = ([tone, a, b, text]) => {
      if (!['on', 'soft', 'ghost'].includes(tone) || a < from || b > to || a > b) throw new Error(`build-writing: tramo imposible, ${tone} ${a}–${b}`);
      return `<i class="is-${tone}" style="grid-column:${a - from + 1}/${b - from + 2}">${text ? `<span>${say(text)}</span>` : ''}</i>`;
    };
    const rows = f.rows.map(([label, name, ...bars]) => `<li><b>${say(label)}</b><span class="mol-lanes__name">${say(name)}</span><span class="mol-lanes__track">${bars.map(bar).join('')}</span></li>`);
    const months = Array.from({ length: to - from + 1 }, (_, i) => t(MONTHS.en[from - 1 + i].slice(0, 3), MONTHS.es[from - 1 + i].slice(0, 3)));
    return `<div class="mol-lanes" style="--lanes-months:${months.length}">
<ul aria-hidden="true" class="mol-lanes__key">${f.key.map(([tone, text]) => `<li><i class="is-${tone}"></i>${say(text)}</li>`).join('')}</ul>
<p aria-hidden="true" class="mol-lanes__scale">${months.map(m => `<span>${say(m)}</span>`).join('')}</p>
<ul class="mol-lanes__rows">
${rows.join('\n')}
</ul>
</div>`;
  },
  // Código. No se traduce.
  code: f => `<pre aria-label="${attr(f.alt)}" class="mol-code-block" role="region" tabindex="0"><code>${f.lines.map(escape).join('\n')}</code></pre>`,
  // Un diagrama. Ver writing/board.mjs.
  board: async f => {
    say(t('Read as text', 'Leer como texto'));
    const plain = {
      id: f.id,
      name: f.name && say(f.name),
      layout: f.layout,
      paper: f.paper,
      bare: f.bare,
      direction: f.direction,
      axes: f.axes && { x: f.axes.x.map(say), y: f.axes.y.map(say) },
      frames: f.frames?.map(x => ({ ...x, name: say(x.name) })),
      nodes: f.nodes.map(n => ({ ...n, text: say(n.text) })),
      edges: f.edges?.map(([a, b, label, how]) => [a, b, label && say(label), how]),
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

function pageOf({ file, title, search = title, description, main, current, js: own = [] }) {
  let head = shell.slice(0, shell.indexOf('<main id="main">'));
  if (!TITLED.test(head)) throw new Error(`build-writing: no encuentro la descripción y el título en ${SHELL}`);
  const headline = say(t(`${search.en} · José Luis Pizarro`, `${search.es} · José Luis Pizarro`));
  head = head.replace(TITLED, () => `<meta content="${attr(description)}" name="description"/><title>${headline}</title>`);
  for (const name of FILLED) head = emptied(head, name);
  head = head.replace(`<a href="${HOME}">`, `<a aria-current="${current}" href="${HOME}">`);

  let foot = shell.slice(shell.indexOf('</main>'));
  // Lo que solo hace falta en un caso: el índice, la entrada por scroll y LAIYA.
  for (const js of ['reveal', 'case-toc', 'laiya']) foot = foot.replace(new RegExp(`<script[^>]* src="js/${js}\\.js(?:\\?v=\\w+)?"></script>`), '');

  for (const js of own) foot = foot.replace('</body>', `<script defer="" src="js/${js}.js"></script></body>`);

  let html = stamp(`${head}<main id="main">${main}${foot}`);
  // La cabecera viene prestada de un caso. Si allí cambia de forma y aquí se
  // recorta mal, la página sale sin estilos y ninguna otra comprobación lo ve:
  // pasó el 26/12/2026, con todo en verde.
  for (const piece of ['css/portfolio.css', 'googletagmanager.com', 'class="atom-skip-link"', 'class="mol-nav"', 'class="org-footer', 'js/lang-switch.js', `href="${HOME}"`, ...FILLED.map(n => `<!-- ${n}:start -->`)]) {
    if (!html.includes(piece)) throw new Error(`build-writing: a ${file} le falta ${piece}. ¿Ha cambiado la cabecera de ${SHELL}?`);
  }
  // Todo se escribe como si la página estuviera en la raíz y aquí se ancla al
  // dominio: dentro de una carpeta, una ruta relativa apuntaría a otro sitio.
  html = html.replace(/(\s(?:href|src)=")(?![a-z]+:|[/#])/gi, '$1/');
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

const opener = ({ eyebrow, title, lede, meta, cover = '', variant = '' }) => `<header class="org-case-opener${variant}">
<div class="org-case-opener__band syx-on-brand syx-span-survey">
<div class="org-case-opener__copy">
<p class="atom-eyebrow">${eyebrow}</p>
<h1>${say(title)}</h1>
<p class="org-case-opener__lede">${say(lede)}</p>
${meta ? `<p class="org-article__meta">${meta}</p>\n` : ''}</div>
${cover && `<figure class="mol-case-figure org-case-opener__cover">${cover}</figure>\n`}</div>
</header>`;

const exits = (label, cells) => `<nav aria-label="${attr(label)}" class="org-case-next syx-on-brand">${cells
  .map(([href, small, big, contact]) => `<a${contact ? ' class="org-case-next__contact"' : ''} href="${href}"><span>${say(small)}</span><strong>${say(big)}</strong></a>`)
  .join('')}</nav>`;
const CONTACT = q => ['mailto:profesional.pizarro@gmail.com', q, t('Get in touch →', 'Escríbeme →'), true];

/* ---------------------------------------------------------------- artículo */

// El gráfico va de lado a lado, salvo el código y los tableros que caben en siete
// columnas: estirarlos solo les pondría papel vacío alrededor.
const beside = figure => /mol-code|<pre/.test(figure) || (figure.includes('mol-board ') && !figure.includes('mol-board--wide')) ? ' mol-pill--beside' : '';

async function articlePage(a) {
  if (a.pills.length !== 5) throw new Error(`build-writing: ${a.slug} tiene ${a.pills.length} píldoras y son 5`);
  const pills = [];
  for (const [i, p] of a.pills.entries()) {
    if (p.lines.length !== 3) throw new Error(`build-writing: ${a.slug}/${p.id} tiene ${p.lines.length} líneas y son 3`);
    const draw = FIGURES[p.figure.type];
    if (!draw) throw new Error(`build-writing: ${a.slug}/${p.id} pide un gráfico que no existe: ${p.figure.type}`);
    // Todos los gráficos van sobre el mismo papel. El tablero trae el suyo y el
    // código no es un dibujo.
    const drawing = await draw(p.figure, p.id);
    const figure = ['board', 'code'].includes(p.figure.type) ? drawing : `<div class="mol-blueprint${p.figure.paper === 'night' ? ' syx-on-night' : ''}">${drawing}</div>`;
    const wide = beside(figure);
    pills.push(`<section aria-labelledby="${p.id}-title" class="mol-pill${wide}">
<p class="atom-eyebrow">${say(t(`${number(i)} · ${p.kicker.en}`, `${number(i)} · ${p.kicker.es}`))}</p>
<h2 id="${p.id}-title">${p.lines.map(l => `<span>${say(l)}</span>`).join(' ')}</h2>
<figure class="mol-case-figure">${figure}<figcaption>${say(p.caption)}</figcaption></figure>
<div class="mol-pill__read">
<p>${say(p.text)}</p>
${p.tryIt ? `<p class="mol-pill__try"><strong>${say(t('Try it', 'Pruébalo'))}</strong> ${say(p.tryIt)}</p>\n` : ''}</div>
</section>`);
  }
  // La siguiente nota, de la más nueva a la más antigua y vuelta a empezar: así todas
  // reciben al menos un enlace de otra. Con una sola, se vuelve al índice.
  const at = PUBLISHED.findIndex(x => x.slug === a.slug);
  const next = PUBLISHED[(at + 1) % PUBLISHED.length];
  const onward = next && next.slug !== a.slug
    ? [next.file, t('Read next', 'Sigue leyendo'), t(`${next.title.en}\u00a0→`, `${next.title.es}\u00a0→`)]
    : [HOME, t('Back', 'Volver'), t('All writing', 'Todas las notas')];
  const main = `<article class="org-case org-article">${opener({
    eyebrow: say(t(`Writing · ${a.topic.en}`, `Notas · ${a.topic.es}`)),
    title: a.title,
    lede: a.lede,
    // La misma portada que en el índice: quien llega de fuera no la ha visto.
    cover: await FIGURES.board({ ...a.cover, id: `opener-${a.slug}`, bare: 'upright' }),
    // Quién y cuándo, a la vista y con enlace: es lo primero que se mira para fiarse.
    meta: `<a href="/#about" rel="author">${say('José Luis Pizarro')}</a>${dateOf(a)}<span>${minutesOf(a)}</span>`,
  })}
<div class="org-article__body syx-span-survey">
${pills.join('\n')}
<blockquote>${say(a.closing)}</blockquote>
${a.credit ? `<p class="org-article__credit">${say(a.credit)}</p>\n` : ''}</div>
${exits(t('Article navigation', 'Navegación del artículo'), [
    onward,
    [a.related[0].file, t('Related case study', 'Caso relacionado'), `${a.related[0].name} →`],
    CONTACT(t('Questions about this article?', '¿Preguntas sobre este artículo?')),
  ])}</article>`;
  return pageOf({ file: a.file, title: a.title, search: a.search, description: a.description, main, current: 'true', js: ['writing-figures'] });
}

/* ------------------------------------------------------------------ índice */

export const SECTION = {
  title: t('Short notes on design, AI and how things get made', 'Notas breves sobre diseño, IA y cómo se hacen las cosas'),
  search: t('Notes on design, AI and process', 'Notas sobre diseño, IA y procesos'),
  description: t('Short notes by José Luis Pizarro on design, AI, process and how things get made. One idea each, with its evidence and something to try.', 'Notas breves de José Luis Pizarro sobre diseño, IA, procesos y cómo se hacen las cosas. Cada una cuenta una idea, en qué se apoya y algo para probar.'),
  lede: t('One idea in each, with the evidence next to it and something you can try with your team.', 'Cada una cuenta una idea, en qué se apoya y algo que puedes probar con tu equipo.'),
};

// El último va destacado, con su portada; los demás, en filas. Con uno solo no hay
// filas ni rótulo, y la página está completa igual. El número es el del más antiguo
// al más nuevo: no cambia cuando se publica otro.
async function indexPage(articles = PUBLISHED) {
  const [latest, ...earlier] = articles;
  const count = i => number(articles.length - 1 - i);
  const facts = a => `<p class="org-article__meta">${dateOf(a)}<span>${say(a.topic)}</span><span>${minutesOf(a)}</span></p>`;
  const cover = await FIGURES.board({ ...latest.cover, id: `cover-${latest.slug}`, bare: true });
  const rows = earlier.map((a, i) => `<li class="mol-writing-row">
<p aria-hidden="true" class="mol-writing-row__number">${count(i + 1)}</p>
<div class="mol-writing-row__text">
<h3><a href="${a.file}">${say(a.title)}</a></h3>
<p>${say(a.summary)}</p>
${facts(a)}
</div>
<div class="mol-writing-row__glyph mol-blueprint">${glyph(a.cover.nodes)}</div>
</li>`);
  const main = `<div class="org-case org-article">${opener({ eyebrow: say(t('Writing', 'Notas')), title: SECTION.title, lede: SECTION.lede, variant: ' org-case-opener--index' })}
<div class="org-article__index syx-span-survey">
<section class="mol-writing-latest">
<div class="mol-writing-latest__text">
<p class="atom-eyebrow">${say(t(`${count(0)} · Latest`, `${count(0)} · La última`))}</p>
<h2><a href="${latest.file}">${say(latest.title)}</a></h2>
<p>${say(latest.summary)}</p>
<ol class="mol-writing-latest__steps">${latest.pills.map(p => `<li>${say(p.kicker)}</li>`).join('')}</ol>
${facts(latest)}
</div>
<figure class="mol-case-figure">${cover}</figure>
</section>
${rows.length ? `<section aria-labelledby="earlier" class="mol-writing-earlier">
<h2 class="atom-eyebrow" id="earlier">${say(t('Earlier notes', 'Notas anteriores'))}</h2>
<ol>
${rows.join('\n')}
</ol>
</section>
` : ''}</div>
${exits(t('Writing navigation', 'Navegación de las notas'), [
    ['/#work', t('Back', 'Volver'), t('Selected work', 'Proyectos seleccionados')],
    ['/#about', t('Who writes this', 'Quién escribe'), t('About me →', 'Sobre mí →')],
    CONTACT(t('Do you see it differently?', 'Si lo ves de otra manera')),
  ])}</div>`;
  return pageOf({ file: INDEX, title: SECTION.title, search: SECTION.search, description: SECTION.description, main, current: 'page', js: ['writing-figures'] });
}

/* ------------------------------------------------------- la última, en la home */

// La home enseña la última nota y se actualiza sola al publicar otra. Va detrás de
// la tesis sobre la IA y antes de las herramientas; el sitio lo marcan los
// comentarios writing:latest de index.html.
async function withLatest(html) {
  const START = '<!-- writing:latest:start -->', END = '<!-- writing:latest:end -->';
  const a = html.indexOf(START), b = html.indexOf(END);
  if (a < 0 || b < 0) throw new Error('build-writing: a index.html le faltan los marcadores writing:latest');
  const [latest] = PUBLISHED;
  if (!latest) return html.slice(0, a + START.length) + html.slice(b);
  const cover = await FIGURES.board({ ...latest.cover, id: `home-${latest.slug}`, bare: true });
  return `${html.slice(0, a + START.length)}
<section aria-labelledby="latest-note-title" class="org-showcase org-latest-note syx-span-survey">
<div class="mol-writing-latest">
<div class="mol-writing-latest__text">
<p class="atom-eyebrow">${say(t('Writing · Latest note', 'Notas · La última'))}</p>
<h2 id="latest-note-title"><a href="${latest.file}">${say(latest.title)}</a></h2>
<p>${say(latest.summary)}</p>
<p class="org-article__meta">${dateOf(latest)}<span>${say(latest.topic)}</span><span>${minutesOf(latest)}</span></p>
</div>
<figure class="mol-case-figure">${cover}</figure>
</div>
<p class="org-latest-note__all"><a class="atom-text-link" href="${HOME}">${say(t('All writing', 'Todas las notas'))} <span aria-hidden="true">→</span></a></p>
</section>
${html.slice(b)}`;
}

/* ------------------------------------------------------- enlaces desde casos */

function withRelated(file, html) {
  const START = '<!-- writing:related:start -->', END = '<!-- writing:related:end -->';
  const a = html.indexOf(START), b = html.indexOf(END);
  const mine = PUBLISHED.filter(x => x.related.some(r => r.file === file)).slice(0, 3);
  if (a < 0 || b < 0) {
    if (mine.length) throw new Error(`build-writing: a ${file} le faltan los marcadores writing:related`);
    return html;
  }
  const links = mine.map(x => `<a class="atom-text-link" href="${x.file}">${say(x.title)} →</a>`.replace(/>(.*) →</, (_, s) => { add(`${x.title.en} →`, `${x.title.es} →`); return `>${s} →<`; }));
  return html.slice(0, a + START.length) + links.join('') + html.slice(b);
}

/* ------------------------------------------------------------------ salida */

const drafts = ARTICLES.filter(a => a.status !== 'published');
const out = new Map();
for (const a of ARTICLES) if (!a.cover?.nodes?.length) throw new Error(`build-writing: a ${a.slug} le falta la portada (cover)`);
if (PUBLISHED.length) out.set(INDEX, await indexPage());
for (const a of ARTICLES) out.set(a.file, await articlePage(a));
out.set('index.html', await withLatest(read('index.html')));
// Todos los casos, no solo los que tienen nota: si una deja de serlo, su enlace se va.
for (const file of PAGE_FILES.filter(f => f.startsWith('case-'))) out.set(file, withRelated(file, read(file)));
// El diccionario se cierra aquí: lo que viene después es local y no se traduce.
out.set('i18n/writing.json', `${JSON.stringify(Object.fromEntries(dict), null, 2)}\n`);
// El muestrario: todo lo que sabe dibujar un tablero, en una página que solo existe en
// local. Va en español y sin pasar por `say`: no se traduce ni se publica.
const BOARDS = 'writing/boards.html';
// El índice como quedará cuando se publiquen los borradores. También solo en local.
const PREVIEW = 'writing/preview.html';
if (!check) {
  const pills = [];
  for (const [i, x] of SAMPLES.entries()) {
    const figure = await drawBoard(x.board, {});
    pills.push(`<section aria-labelledby="muestra-${i}" class="mol-pill${beside(figure)}"><p class="atom-eyebrow">${number(i)} · ${x.kicker}</p><h2 id="muestra-${i}"><span>${x.title}</span></h2><figure class="mol-case-figure">${figure}</figure><div class="mol-pill__read"><p>${x.use}</p></div></section>`);
  }
  const main = `<article class="org-case org-article" lang="es"><header class="org-case-opener"><div class="org-case-opener__band syx-on-brand syx-span-survey"><div class="org-case-opener__copy"><p class="atom-eyebrow">Solo en local</p><h1>Muestrario de tableros</h1></div></div></header><div class="org-article__body syx-span-survey">${pills.join('\n')}</div></article>`;
  out.set(BOARDS, pageOf({ file: BOARDS, title: SECTION.title, description: SECTION.description, main, current: 'true', js: ['writing-figures'] }).replace(/<title>[^<]*/, '<meta content="noindex" name="robots"/><title>Muestrario de tableros'));
}
if (!check && drafts.length) out.set(PREVIEW, (await indexPage([...drafts, ...PUBLISHED])).replace(/<title>[^<]*/, '<meta content="noindex" name="robots"/><title>Vista previa del índice'));

/* ----------------------------------------------------------- redirecciones */

// Las notas estuvieron en la raíz hasta el 27/12/2026. GitHub Pages no hace un 301
// propio, así que en cada dirección antigua queda una página que lleva a la nueva,
// con su canónico. El guion conserva los parámetros y el ancla; sin él, `refresh`.
const movedPage = ({ to, title, description }, lang) => {
  const url = pageUrl(to, lang);
  const path = new URL(url).pathname;
  const text = s => escape(s[lang]).replace(/"/g, '&quot;');
  return `<!DOCTYPE html>
<html lang="${lang}"><head><meta charset="utf-8"/><meta content="width=device-width,initial-scale=1" name="viewport"/>
<title>${text(title)} · José Luis Pizarro</title>
<link href="${url}" rel="canonical"/>
<script>location.replace(${JSON.stringify(path)} + location.search + location.hash)</script>
<meta content="0; url=${path}" http-equiv="refresh"/>
<meta content="${text(description)}" name="description"/>
<meta content="${url}" property="og:url"/>
<meta content="${text(title)}" property="og:title"/>
<meta content="${text(description)}" property="og:description"/>
<meta content="${new URL(`/${ogImage(to, lang)}`, url)}" property="og:image"/>
</head><body><p><a href="${path}">${text(title)}</a></p></body></html>
`;
};
const moved = PUBLISHED.filter(a => a.was).map(a => [a.was, { to: a.file, title: a.title, description: a.description }]);
if (PUBLISHED.length) moved.push(['writing.html', { to: INDEX, title: SECTION.title, description: SECTION.description }]);
for (const [from, page] of moved) {
  out.set(from, movedPage(page, 'en'));
  out.set(`es/${from}`, movedPage(page, 'es'));
}

const ignored = drafts.flatMap(a => [`/${a.file}`, `/es/${a.file}`, `/assets/og/${a.file.replace('.html', '.png')}`, `/assets/og/es/${a.file.replace('.html', '.png')}`]);
const G = ['# writing:drafts:start — lo escribe build-writing.mjs', '# writing:drafts:end'];
const gitignore = read('.gitignore');
const [ga, gb] = G.map(m => gitignore.indexOf(m));
if (ga < 0 || gb < 0) throw new Error('build-writing: a .gitignore le falta el bloque writing:drafts');
out.set('.gitignore', `${gitignore.slice(0, ga + G[0].length)}\n${[...ignored, `/${BOARDS}`, `/${PREVIEW}`].map(l => `${l}\n`).join('')}${gitignore.slice(gb)}`);

/* ---------------------------------------------------------------- barrera */

const isDraft = f => drafts.some(a => a.file === f);
const today = new Date().toISOString().slice(0, 10);

for (const a of ARTICLES) if ([INDEX, BOARDS, PREVIEW].includes(a.file)) fail(`${a.slug}: ese nombre ya lo usa la sección`);
for (const a of PUBLISHED) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(a.date || '')) fail(`${a.slug}: está publicado y no tiene fecha`);
  else if (a.date > today) console.warn(`build-writing: ${a.slug} lleva fecha futura, ${a.date}. No lo lleves a main antes.`);
  if (JSON.stringify(a).includes('[FALTA')) fail(`${a.slug}: está publicado y le queda algún [FALTA]`);
  if (JSON.stringify(a).includes('[Draft]')) fail(`${a.slug}: está publicado y pone [Draft]`);
  if (a.description.en.length > 160 || a.description.es.length > 160) fail(`${a.slug}: la descripción pasa de 160 caracteres (${a.description.en.length} en inglés, ${a.description.es.length} en español)`);
  if (!a.search) fail(`${a.slug}: le falta el título para buscadores (search)`);
  // Google corta hacia los 60 caracteres y « · José Luis Pizarro» ya ocupa 20.
  else if (Math.max(a.search.en.length, a.search.es.length) > 40) fail(`${a.slug}: el título para buscadores pasa de 40 caracteres`);
  for (const r of a.related) if (!existsSync(join(ROOT, r.file))) fail(`${a.slug}: el caso relacionado no existe, ${r.file}`);
  // Un enlace propio dentro del texto: la página existe y el ancla también.
  for (const [, href] of JSON.stringify(a).matchAll(/href=\\"((?:case-|writing\/)[^\\"]+)/g)) {
    const [file, id] = href.split('#');
    const html = out.get(file) ?? (existsSync(join(ROOT, file)) ? read(file) : null);
    if (html === null) fail(`${a.slug}: enlaza a ${file}, que no existe`);
    else if (id && !html.includes(`id="${id}"`)) fail(`${a.slug}: enlaza a ${href} y ese ancla no existe`);
  }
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
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, body, 'utf8');
    console.log(`build-writing: ${file}${isDraft(file) ? ' (borrador)' : ''}`);
  }
}

if (problems.length) {
  for (const p of problems) console.error(`build-writing: ${p}`);
  if (check) process.exit(1);
} else if (check) console.log(`build-writing: ${PUBLISHED.length} publicado(s), ${drafts.length} borrador(es), todo en orden.`);
