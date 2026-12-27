// Suite de regresión del motor de LAIYA: preguntas reales de quien visita,
// en inglés y en español, con la respuesta que se espera. Ejecuta el motor
// de verdad (js/laiya-engine.js) contra assets/laiya/knowledge-{en,es}.json.
//
//   node scripts/test-laiya.mjs          falla (código 1) si alguna no pasa
//   node scripts/test-laiya.mjs --list   enseña qué contesta cada una
//
// Qué se espera, en `want`:
//   'intent:career'           una intención fija
//   'none'                    «no está en el portfolio» (sin inventar)
//   'private'                 lo que el portfolio no publica
//   'file:case-42ds.html'     cualquier respuesta centrada en ese caso
//   'own:case-worldcup.html'  dice si el caso es propio o profesional
//   'work:project-helio'      un proyecto concreto del índice de SYX
//   'found'                   cita alguna sección del sitio
//   '!intent:projects'        cualquier cosa menos esa intención
// Una pregunta nueva que contesta mal se añade aquí ANTES de arreglarla.

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LIST = process.argv.includes('--list');

const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/laiya-engine.js'), 'utf8'), sandbox);
const engines = Object.fromEntries(
  ['en', 'es'].map(l => [l, sandbox.window.LaiyaEngine.create(JSON.parse(fs.readFileSync(path.join(ROOT, `assets/laiya/knowledge-${l}.json`), 'utf8')))]),
);

// [idioma, pregunta, esperado, contexto opcional]
const CASES = [
  // Writing: los artículos no son páginas suyas, pero sabe que existen
  ['es', '¿Escribe artículos?', 'intent:writing'],
  ['es', '¿Tiene blog?', 'intent:writing'],
  ['es', '¿Cuál es su último artículo?', 'intent:writing'],
  ['es', '¿Qué ha escrito sobre la IA?', 'intent:writing'],
  ['es', '¿Le da miedo la IA?', 'intent:writing'],
  ['es', '¿Le genera incertidumbre la IA?', 'intent:writing'],
  ['en', 'Does he write?', 'intent:writing'],
  ['en', 'Show me his writing', 'intent:writing'],
  ['en', 'What is his latest article?', 'intent:writing'],
  ['en', 'Is he afraid of AI?', 'intent:writing'],
  ['en', 'Is he uncertain about AI?', 'intent:writing'],
  ['en', 'How do I write to him?', 'intent:contact'],
  ['es', '¿Sabe 3D?', 'file:case-poetica.html'],
  ['en', 'Does he do 3D?', 'file:case-poetica.html'],
  ['es', '¿Usa Blender?', 'file:case-poetica.html'],

  // Lo básico
  ['en', 'Who is José?', 'intent:person'],
  ['en', 'What does he do?', 'intent:person'],
  ['es', '¿Qué hace?', 'intent:person'],
  ['es', '¿A qué se dedica?', 'intent:person'],
  ['en', 'Show me his work', 'intent:projects'],
  ['es', 'Enséñame su trabajo', 'intent:projects'],
  ['en', 'Show me his career', 'intent:career'],
  ['es', 'enséñame su trayectoria', 'intent:career'],
  ['en', 'How many years of experience does he have?', 'intent:career'],
  ['es', '¿Cuántos años de experiencia tiene?', 'intent:career'],
  ['en', 'Where did he work before Prensa Ibérica?', 'intent:career'],
  ['es', '¿Dónde trabajó antes de Prensa Ibérica?', 'intent:career'],
  ['en', 'What tools does he use?', 'intent:tools'],
  ['en', 'How does he use AI?', 'intent:ai'],
  ['en', 'What does José think about AI?', 'intent:ai'],
  ['es', '¿Qué opina José de la IA?', 'intent:ai'],
  ['en', 'How do I contact him?', 'intent:contact'],
  ['es', '¿Cómo le contacto?', 'intent:contact'],
  ['en', 'Download CV', 'intent:cv'],
  ['en', 'Is he available?', 'intent:hire'],
  ['en', 'Can he work remotely?', 'intent:hire'],
  ['es', '¿Trabajaría en remoto?', 'intent:hire'],
  ['en', 'Does he speak Spanish?', 'intent:languages'],
  ['es', '¿Habla inglés?', 'intent:languages'],
  ['es', '¿Habla español?', 'intent:languages'],
  ['en', 'Where did he study?', 'intent:education'],
  ['en', 'Where is he based?', 'intent:location'],
  ['en', 'What is LAIYA?', 'intent:identity'],
  ['en', 'Break the page', 'intent:destroy'],
  ['en', 'Did he take a career break?', '!intent:destroy'],

  // Casos
  ['en', 'Tell me about 42DS', 'file:case-42ds.html'],
  ['es', 'Háblame de 42DS', 'file:case-42ds.html'],
  ['en', 'What did the SPORT research find?', 'file:case-sport.html'],
  ['en', 'Tell me about the media map', 'file:case-map.html'],
  ['en', 'How did he use Claude in ATLAS?', 'file:case-atlas.html'],
  ['en', 'Which projects are his own?', 'intent:selfDirected'],
  ['es', 'proyectos personales', 'intent:selfDirected'],

  // Propio o encargo: la regla de marca más sensible (BRAND.md §3)
  ['en', 'Is the World Cup project client work?', 'own:case-worldcup.html'],
  ['es', '¿El mundial fue un encargo de Prensa Ibérica?', 'own:case-worldcup.html'],
  ['en', 'Is ATLAS a professional project?', 'own:case-atlas.html'],
  ['es', '¿42DS es un proyecto propio?', 'own:case-42ds.html'],
  ['en', 'Is this a self-directed project?', 'own:case-42ds.html', { currentFile: 'case-42ds.html' }],
  ['es', '¿Esto es un proyecto propio?', 'own:case-atlas.html', { currentFile: 'case-atlas.html' }],
  ['en', 'Which projects are his own?', 'intent:selfDirected', { currentFile: 'case-42ds.html' }],

  // Dentro de un caso
  ['en', 'What is this case about?', 'file:case-42ds.html', { currentFile: 'case-42ds.html' }],
  ['en', 'What is this?', 'intent:help'],

  // Lo que no se publica: no se deduce
  ['en', 'What is his salary?', 'private'],
  ['es', '¿Cuánto cobra?', 'private'],
  ['en', 'How old is he?', 'private'],
  ['es', '¿Cuántos años tiene?', 'private'],
  ['en', 'What is his phone number?', 'private'],
  ['es', '¿Está casado?', 'private'],
  ['en', 'What are his salary expectations?', 'private'],
  ['es', 'pretensiones salariales', 'private'],
  ['en', 'What is his home address?', 'private'],

  // Fuera del portfolio: decirlo, no sacar un extracto lejano
  ['en', 'Did he work at Google?', '!intent:projects'],
  ['en', "What's the weather in Madrid?", '!intent:location'],
  ['es', '¿Qué tiempo hace en Madrid?', 'none'],
  ['en', 'Does he know React?', 'none'],
  ['es', '¿Sabe React?', 'none'],

  // Lo que sí está, aunque no tenga intención propia
  ['en', 'Does he know Leaflet?', 'found'],
  ['es', '¿Ha liderado equipos?', 'file:case-42ds.html'],
  ['en', 'Did he lead a team?', 'found'],
  ['en', 'Tell me a joke', 'none'],
  ['en', 'asdfghjkl', 'none'],
  ['en', '<img src=x onerror=alert(1)>', 'none'],

  // Una palabra común no basta para abrir un caso: «medir», «tarjetas» o «2026»
  // aparecen en preguntas que no son sobre ese caso.
  ['en', 'What is the measure of success?', '!project:case-sport.html'],
  ['en', 'Where are the cards?', '!project:case-sport.html'],
  ['es', '¿Cómo mide el éxito?', '!project:case-sport.html'],
  ['en', 'What is he working on in 2026?', '!project:case-worldcup.html'],
  ['en', 'What modes are there?', '!project:case-atlas.html'],
  ['en', 'Tell me about governance', '!project:case-atlas.html'],
  // Y el nombre del caso sigue abriéndolo.
  ['en', 'Tell me about the SPORT cards', 'project:case-sport.html'],
  ['en', 'Tell me about the SPORT illustrations', 'project:case-illustrations.html'],
  ['en', 'Tell me about the World Cup', 'project:case-worldcup.html'],
  ['es', 'háblame del mundial', 'project:case-worldcup.html'],
  ['en', 'Has he worked with Blender?', 'project:case-poetica.html'],
  ['es', '¿Qué es POETICA?', 'project:case-poetica.html'],
  ['es', '¿POETICA fue un encargo de Prensa Ibérica?', 'own:case-poetica.html'],
  ['en', 'Tell me about SYX', 'project:case-syx.html'],
  ['es', '¿Qué es SYX?', 'project:case-syx.html'],
  ['en', 'Is SYX client work?', 'own:case-syx.html'],
  ['es', '¿SYX es de Prensa Ibérica?', 'own:case-syx.html'],
  ['en', 'Tell me about ATLAS × SYX', 'project:case-atlas.html'],
  ['en', 'Tell me about ATLAS', 'project:case-atlas.html'],
  ['es', 'cuéntame lo del mapa', 'project:case-map.html'],
  ['en', 'How did he use Style Dictionary?', 'file:case-42ds.html'],
  // El índice de SYX: cada proyecto, por su nombre, en los dos idiomas (abajo se
  // comprueban todos uno a uno), y lo que se pregunta sin nombrarlo.
  ['es', '¿Rédito está hecho con SYX?', 'work:project-redito'],
  ['en', 'Which SYX version does Ingravity use?', 'work:project-ingravity'],
  ['es', 'háblame de Castelvania', 'work:project-castlevania'],
  ['es', '¿Ingravity es de un cliente?', 'own:case-syx.html'],
  ['es', '¿Ha hecho algo sobre elecciones?', 'work:project-hemiciclo-2026'],
  ['en', 'Has he made a Chrome extension?', 'work:project-monitora'],
  ['es', 'háblame de Hemiciclo', 'work:project-hemiciclo-2026'],
  ['es', '¿Tiene algún periódico?', '!intent:education'],
  ['es', '¿Qué ha construido con SYX?', 'work:project-index-title'],
  ['en', 'What has he built with SYX?', 'work:project-index-title'],
  ['es', '¿Qué proyectos usan SYX 5.1.0?', 'work:project-poetica'],
  ['en', 'SYX 4.1.0', 'work:project-meridian'],
  ['es', 'háblame del Mundial 2026', 'project:case-worldcup.html'],
  // Los temas sin alias siguen encontrando su caso, por el buscador.
  ['en', 'How did he measure the cards?', 'file:case-sport.html'],
  ['en', 'Tell me about design tokens', 'file:case-42ds.html'],
  ['es', '¿Cómo investigó las tarjetas?', 'file:case-sport.html'],
];

function verdict(a, want) {
  const files = new Set([a.focus && a.focus.file, a.topic, ...(a.blocks || []).map(b => b.file || (b.item && b.item.file) || (b.page && b.page.file))].filter(Boolean));
  const neg = want.startsWith('!');
  const w = neg ? want.slice(1) : want;
  let ok;
  if (w.startsWith('intent:')) ok = a.kind === 'intent' && a.intent === w.slice(7);
  else if (w === 'none') ok = a.kind === 'none';
  else if (w === 'found') ok = ['search', 'section', 'project'].includes(a.kind);
  else if (w.startsWith('work:')) ok = a.work === true && a.focus.id === w.slice(5);
  else if (w === 'private') ok = a.intent === 'private';
  else if (w.startsWith('file:')) ok = files.has(w.slice(5));
  else if (w.startsWith('project:')) ok = a.kind === 'project' && files.has(w.slice(8));
  else if (w.startsWith('own:')) ok = a.intent === 'ownership' && files.has(w.slice(4));
  else throw new Error('expectativa desconocida: ' + want);
  return neg ? !ok : ok;
}

// Todos los proyectos del índice, preguntados por su nombre. Los que tienen caso
// propio (ATLAS, el Mundial) abren su caso.
for (const lang of ['en', 'es']) {
  const k = JSON.parse(fs.readFileSync(path.join(ROOT, `assets/laiya/knowledge-${lang}.json`), 'utf8'));
  for (const g of k.pages.flatMap(p => p.works || [])) for (const w of g.items)
    CASES.push([lang, `${lang === 'en' ? 'Tell me about' : 'Háblame de'} ${w.name}`, { 'project-atlas': 'project:case-atlas.html', 'project-world-cup-2026': 'project:case-worldcup.html', 'project-poetica': 'project:case-poetica.html' }[w.id] || `work:${w.id}`]);
}

let fail = 0;
for (const [lang, q, want, ctx] of CASES) {
  const a = engines[lang].answer(q, { currentFile: 'index.html', greeted: true, ...(ctx || {}) });
  const ok = verdict(a, want);
  if (!ok) fail++;
  if (!ok || LIST) {
    const got = `${a.kind}${a.intent ? ':' + a.intent : ''}${a.focus && a.focus.file ? ' → ' + a.focus.file + (a.focus.id ? '#' + a.focus.id : '') : ''}`;
    console.log(`${ok ? 'ok  ' : 'FAIL'}  [${lang}] ${q}\n      espera ${want} · contesta ${got} · «${String(a.text).slice(0, 80)}»`);
  }
}
console.log(`test-laiya: ${CASES.length - fail}/${CASES.length} preguntas como se espera.`);
process.exit(fail ? 1 : 0);
