/**
 * La cabeza de la portada, en 3D.
 *
 * El retrato de la portada es un render del modelo que José Luis esculpió en
 * Blender. Aquí se carga ese mismo modelo —exportado ligero a
 * `assets/3d/jl-head.jlh`— y se coloca encima de la imagen, en la misma pose:
 * la foto cobra vida, mira hacia donde está el puntero y se deja girar
 * arrastrando.
 *
 * Es una mejora, nunca la condición para ver (BRAND.md §5):
 *
 *   - Sin WebGL, sin puntero fino, con `prefers-reduced-motion` o con ahorro
 *     de datos, no se pide nada y la imagen se queda como está.
 *   - La imagen sigue siendo el LCP y la que lleva el `alt`; el lienzo es
 *     decorativo (`aria-hidden`).
 *   - No hay movimiento perpetuo (WCAG 2.2.2): la cabeza solo se mueve en
 *     respuesta al puntero y el bucle se detiene en cuanto llega a su sitio.
 *     Por eso no parpadea sola cada pocos segundos: parpadea cuando cambia
 *     la mirada de golpe, al entrar el puntero y al soltarla. Si nadie hace
 *     nada durante medio minuto se duerme: un gesto, una vez, y se queda
 *     quieta hasta que el puntero la despierta.
 *   - En pantallas estrechas no hay cabeza: el SCSS oculta el escenario y el
 *     marcado no pide la imagen. Aquí se comprueba que el escenario se ve.
 *   - Si la mantienen pulsada sin girarla, bizquea hacia la nariz.
 *   - Al pincharla o girarla contesta con un bocadillo. Es un guiño, no
 *     contenido: va con `aria-hidden` y no dice nada que no esté en la página.
 *   - Todo se pide con la página ya cargada y en reposo: three.js (el mismo
 *     paquete que usa LAIYA, ~137 KB comprimido) y el modelo (~550 KB).
 *
 * Formato `.jlh` (lo escribe el exportador de Blender, fuera del repo): gzip
 * de `JLH1` + longitud + cabecera JSON + datos. Por pieza: posiciones `uint16`
 * en tres tiras con deltas, normales `int8` en tres tiras, índices `uint16`
 * con deltas. Los colores son los del material de Blender, en lineal. Cada
 * pieza dice a qué grupo pertenece: la cabeza, un ojo, un párpado o una ceja;
 * la cabecera da el centro de cada ojo, el eje de cada párpado y el centro de
 * cada ceja.
 */
const stage = document.querySelector('.org-cover__stage');

const can = () => {
  if (!stage || !stage.offsetParent || !('DecompressionStream' in window)) return false;
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return false;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (navigator.connection && navigator.connection.saveData) return false;
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
};

// La pose del render: la cámara de Blender mira la cabeza desde 32° a su
// derecha, 14,5 unidades y casi a la altura de los ojos, con un 50 mm.
const REST_YAW = 0.56;
const CAMERA = { fov: 21.1, distance: 14.53, height: 1.656, target: 1.08, shift: -0.08 };
// El lienzo es más grande que el retrato para que el tupé y las gafas no se
// corten al girar. El SCSS lo saca el mismo tanto por cada lado.
const BLEED = 1.3;
// Eje del cuello: alrededor de este punto gira la cabeza.
const PIVOT = [0, 0.7, 0.15];

// `eye`: cuánto giran los ojos a los lados y en vertical, y qué parte de ese
// giro hace el ojo que mira hacia la nariz. Con los dos girando lo mismo, el
// del lado lejano se metía en el lagrimal y la cara bizqueaba.
const LIMIT = { yaw: [-1.15, 0.5], pitch: [-0.3, 0.38], eye: [0.36, 0.24, 0.72] };
// La cara: cuánto cierra el párpado en un parpadeo y cuánto se abre de
// sorpresa (radianes sobre su eje; poco, o las pestañas se esconden), lo que dura el parpadeo y lo que suben
// las cejas (unidades del modelo; la cabeza mide unas tres).
const FACE = { blink: 1.25, wide: -0.05, blinkTime: 0.2, brow: 0.085 };
// El párpado cerrado. El del modelo es un casquete corto: al bajar del todo
// deja el ojo al aire por arriba. Detrás de él va una piel lisa, un trozo de
// esfera sobre el centro del ojo, que baja con él. `reach` es cuánto se
// extiende hacia atrás (radianes; algo más que el cierre mayor), `under` lo que
// se mete bajo el párpado y `gap` lo que se separa de la córnea.
const SHELL = { reach: 1.55, under: 0.3, gap: 0.012 };
// Bizqueo: al mantenerla pulsada sin girarla, los ojos se van hacia el puente
// de la nariz. `after` y `time` son la espera y lo que tarda en bizquear del
// todo (ms); `turn` y `down`, lo que gira cada ojo hacia dentro y hacia abajo.
const CROSS = { after: 350, time: 2200, turn: 0.4, down: 0.07 };
// El acabado de cada material. El color y la rugosidad base salen del .blend;
// esto añade lo que allí hace Cycles solo: el barniz del pelo, la humedad del
// ojo, el reflejo de las gafas. `tint` corrige el color donde el resultado se
// separaba del render (el pelo, casi negro en el material, es castaño en él).
const FINISH = {
  skin: { roughness: 0.55, sheen: 0.1, sheenRoughness: 0.7, sheenColor: [1, 0.5, 0.4], env: 0.035, tint: [0.84, 0.78, 0.76] },
  hair: { roughness: 0.3, clearcoat: 0.55, clearcoatRoughness: 0.28, env: 0.22, tint: [1.7, 1.5, 1.4] },
  beard: { roughness: 0.6, env: 0.04, tint: [1.15, 1.15, 1.15] },
  eyeball: { roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, env: 0.22 },
  'Material.002': { roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05, env: 0.3 },
  pupils: { roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05, env: 0.3 },
  'Material.003': { roughness: 0.38, env: 0.1 },
  glass: { roughness: 0.06, opacity: 0.24, env: 0.7 },
};
const LIGHT = { exposure: 1.1, front: 0.18, key: 1.9, fill: 0.3, rim: 1.9, kick: 0.9, bounce: 0.3 };
// Expresiones: lo que cada una suma a la cara neutra. `lid` cierra el párpado,
// `brow` sube las cejas, `skew` sube una y baja la otra, `nod` agacha la
// cabeza y `tilt` la ladea (radianes, salvo las cejas, que van de -1 a 1).
const MOOD = {
  neutral: { lid: 0, brow: 0, skew: 0, nod: 0, tilt: 0 },
  startled: { lid: FACE.wide, brow: 1, skew: 0, nod: -0.05, tilt: 0 },
  sceptical: { lid: 0.12, brow: 0.25, skew: 0.75, nod: 0, tilt: 0.06 },
  annoyed: { lid: 0.3, brow: -0.6, skew: 0, nod: 0.06, tilt: 0 },
  dizzy: { lid: 0.42, brow: 0.2, skew: -0.6, nod: 0.05, tilt: -0.1 },
  squint: { lid: 0.1, brow: -0.45, skew: 0, nod: 0.05, tilt: 0 },
  drowsy: { lid: 0.5, brow: -0.2, skew: 0, nod: 0.1, tilt: 0.04 },
  asleep: { lid: 1.42, brow: -0.3, skew: 0, nod: 0.3, tilt: 0.13 },
};
// Segundos sin que nadie haga nada: primero se le caen los párpados, luego
// se duerme.
const IDLE = { drowsy: 20, asleep: 30 };

// Lo que dice el bocadillo, según lo que le hayan hecho. Voz de BRAND.md §3:
// frases cortas, secas, sin exclamaciones ni preguntas; las cifras son las de
// la página.
const SAY = {
  en: {
    poke: [
      'That is my face. The work is further down.',
      'Nineteen years of experience. Still clickable.',
      'There are 134 component families below, and you chose my forehead.',
      'Modelled in Blender. Poked on the web.',
      'The case studies respond to clicks too.',
    ],
    turn: [
      'Fine. Take your time with the ear.',
      'Rotated without a design review.',
      'I usually turn the components. Not the other way round.',
    ],
    spin: ['Full rotation. No regressions found.', 'The back is modelled too. You are welcome.', '360 degrees. The beard held.'],
    dizzy: ['That is enough QA for one head.'],
    wake: ['I was awake. I was reviewing tokens.', 'Resting state. It is in the spec.'],
    annoyed: ['This is not the contact button.', 'Still me. Try the work section.'],
    cross: ['That is a long press. There is no context menu.', 'I can see my own nose now. Thank you.', 'Long press detected. Nothing is mapped to it.'],
    asleep: ['Zzz'],
  },
  es: {
    poke: [
      'Esa es mi cara. El trabajo está más abajo.',
      'Diecinueve años de experiencia. Y sigo siendo clicable.',
      'Hay 134 familias de componentes ahí abajo, y has elegido mi frente.',
      'Modelado en Blender. Pinchado en la web.',
      'Los casos también responden a los clics.',
    ],
    turn: [
      'Vale. Mira la oreja con calma.',
      'Girado sin design review.',
      'Lo normal es que gire yo los componentes. No al revés.',
    ],
    spin: ['Vuelta completa. Sin regresiones.', 'La nuca también está modelada. De nada.', '360 grados. La barba ha aguantado.'],
    dizzy: ['Suficiente QA para una sola cabeza.'],
    wake: ['Estaba despierto. Repasaba tokens.', 'Estado de reposo. Está en la especificación.'],
    annoyed: ['Este no es el botón de contacto.', 'Sigo siendo yo. Prueba con los proyectos.'],
    cross: ['Eso es una pulsación larga. No hay menú contextual.', 'Ya me veo la nariz. Gracias.', 'Pulsación larga detectada. No tiene nada asignado.'],
    asleep: ['Zzz'],
  },
};
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

async function model(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`cover-head: ${res.status}`);
  const raw = await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const view = new DataView(raw);
  if (view.getUint32(0, true) !== 0x31484c4a) throw new Error('cover-head: formato'); // «JLH1»
  const n = view.getUint32(4, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 8, n)));
  return { head, data: raw, base: 8 + n };
}

function geometryOf(T, part, file) {
  const { head, data, base } = file;
  const { v, i } = part;
  const span = [0, 1, 2].map(k => (head.max[k] - head.min[k]) / 65535);
  const position = new Float32Array(v * 3);
  const strips = new Uint16Array(data, base + part.o, v * 3);
  for (let k = 0; k < 3; k++) {
    let acc = 0;
    for (let j = 0; j < v; j++) {
      acc = (acc + strips[k * v + j]) & 0xffff;
      position[j * 3 + k] = head.min[k] + acc * span[k];
    }
  }
  const packed = new Int8Array(data, base + part.o + v * 6, v * 3);
  const normal = new Float32Array(v * 3);
  for (let k = 0; k < 3; k++) for (let j = 0; j < v; j++) normal[j * 3 + k] = packed[k * v + j] / 127;
  const deltas = new Uint16Array(data, base + part.io, i);
  const index = new Uint16Array(i);
  for (let j = 0, acc = 0; j < i; j++) index[j] = acc = (acc + deltas[j]) & 0xffff;

  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(position, 3));
  g.setAttribute('normal', new T.BufferAttribute(normal, 3));
  g.setIndex(new T.BufferAttribute(index, 1));
  return g;
}

function build(T, file, envMap) {
  const { head } = file;
  const materials = {};
  const materialOf = name => {
    if (materials[name]) return materials[name];
    const m = head.mats[name] || { color: [0.8, 0.8, 0.8], rough: 0.5, alpha: 1 };
    const glass = m.alpha < 1;
    const f = FINISH[name] || {};
    const mat = new T.MeshPhysicalMaterial({
      roughness: f.roughness ?? m.rough,
      metalness: 0,
      clearcoat: f.clearcoat || 0,
      clearcoatRoughness: f.clearcoatRoughness || 0,
      sheen: f.sheen || 0,
      sheenRoughness: f.sheenRoughness || 1,
      // El entorno va por material y no en la escena: así cada uno decide
      // cuánto refleja. La piel casi nada; el pelo, los ojos y las gafas, sí.
      envMap,
      envMapIntensity: f.env ?? 0.05,
      transparent: glass,
      opacity: glass ? f.opacity : 1,
      depthWrite: !glass,
      // Varias piezas del modelo tienen las normales hacia dentro. A Cycles le
      // da igual; aquí, a una cara, desaparecían los párpados y medio tupé.
      side: T.DoubleSide,
      shadowSide: T.DoubleSide,
    });
    if (f.sheenColor) mat.sheenColor.setRGB(...f.sheenColor);
    const k = f.tint || [1, 1, 1];
    mat.color.setRGB(m.color[0] * k[0], m.color[1] * k[1], m.color[2] * k[2]);
    return (materials[name] = mat);
  };

  // La cabeza y, dentro, lo que se mueve por su cuenta: cada ojo gira sobre el
  // centro de su globo, cada párpado sobre ese mismo centro y cada ceja sobre
  // el suyo. El grupo exterior lleva la pose del render.
  const pose = new T.Group();
  const neck = new T.Group();
  const skull = new T.Group();
  neck.position.set(...PIVOT);
  skull.position.set(-PIVOT[0], -PIVOT[1], -PIVOT[2]);
  neck.add(skull);
  pose.add(neck);
  pose.rotation.y = REST_YAW;
  pose.position.x = CAMERA.shift;

  const hinge = p => {
    const outer = new T.Group();
    const inner = new T.Group();
    outer.position.set(p[0], p[1], p[2]);
    inner.position.set(-p[0], -p[1], -p[2]);
    outer.add(inner);
    skull.add(outer);
    return { outer, inner, at: p };
  };
  const groups = {};
  const eyes = [];
  const lids = [];
  const brows = [];
  const bulge = {};
  for (const side of ['L', 'R']) {
    const p = head.pivots[side];
    if (!p) continue;
    const eye = (groups['eye' + side] = hinge(p));
    eye.out = Math.sign(p[0]) || 1;
    eyes.push(eye);
    if (head.lidAxis && head.lidAxis[side]) {
      const lid = (groups['lid' + side] = hinge(p));
      const [ax, ay, az] = head.lidAxis[side];
      const len = Math.hypot(ax, ay, az) || 1;
      lid.axis = { x: ax / len, y: ay / len, z: az / len };
      lids.push(lid);
    }
    if (head.brows && head.brows[side]) {
      const brow = (groups['brow' + side] = hinge(head.brows[side]));
      // Hacia la sien, para que al subir se levante más el extremo interior.
      brow.out = Math.sign(head.brows[side][0]) || 1;
      brows.push(brow);
    }
  }

  for (const part of head.parts) {
    const mesh = new T.Mesh(geometryOf(T, part, file), materialOf(part.m));
    if (part.m === 'glass') mesh.renderOrder = 2;
    else mesh.castShadow = mesh.receiveShadow = true;
    const group = groups[part.g];
    (group ? group.inner : skull).add(mesh);
    if (group && group.axis && part.m === 'skin') group.skin = mesh;
    if (part.g && part.g.startsWith('eye') && part.m !== 'eyeball') (bulge[part.g.slice(-1)] ||= []).push(mesh);
  }

  // La piel del párpado cerrado (ver SHELL). Se mide sobre el modelo: el
  // ancho y el borde de arriba salen del párpado, y el radio, de lo que más
  // sobresale del ojo —el iris y la pupila abomban la córnea—.
  const far = (meshes, c) => {
    let r = 0;
    for (const m of meshes) {
      const at = m.geometry.attributes.position.array;
      for (let j = 0; j < at.length; j += 3) r = Math.max(r, Math.hypot(at[j] - c[0], at[j + 1] - c[1], at[j + 2] - c[2]));
    }
    return r;
  };
  for (const side of ['L', 'R']) {
    const lid = groups['lid' + side];
    if (!lid || !lid.skin) continue;
    const c = lid.at;
    const a = [lid.axis.x, lid.axis.y, lid.axis.z];
    // Base sobre el eje del párpado: `f` mira al frente y `d` hacia donde cierra.
    const dot = a[2];
    let f = [-dot * a[0], -dot * a[1], 1 - dot * a[2]];
    const fl = Math.hypot(...f);
    f = f.map(v => v / fl);
    const d = [a[1] * f[2] - a[2] * f[1], a[2] * f[0] - a[0] * f[2], a[0] * f[1] - a[1] * f[0]];
    const at = lid.skin.geometry.attributes.position.array;
    const us = [];
    const phis = [];
    for (let j = 0; j < at.length; j += 3) {
      const r = [at[j] - c[0], at[j + 1] - c[1], at[j + 2] - c[2]];
      const len = Math.hypot(...r) || 1;
      us.push(Math.asin((r[0] * a[0] + r[1] * a[1] + r[2] * a[2]) / len));
      phis.push(Math.atan2(r[0] * d[0] + r[1] * d[1] + r[2] * d[2], r[0] * f[0] + r[1] * f[1] + r[2] * f[2]));
    }
    us.sort((x, y) => x - y);
    phis.sort((x, y) => x - y);
    const pick = (list, q) => list[Math.round(q * (list.length - 1))];
    const u0 = pick(us, 0.04);
    const u1 = pick(us, 0.96);
    const top = pick(phis, 0.02);
    const radius = far(bulge[side] || [], c) + SHELL.gap;
    const U = 24;
    const V = 28;
    const position = new Float32Array((U + 1) * (V + 1) * 3);
    const normal = new Float32Array(position.length);
    const index = [];
    for (let i = 0, n = 0; i <= U; i++) {
      const u = u0 + ((u1 - u0) * i) / U;
      for (let j = 0; j <= V; j++, n += 3) {
        const phi = top - SHELL.reach + ((SHELL.reach + SHELL.under) * j) / V;
        for (let k = 0; k < 3; k++) {
          const dir = Math.sin(u) * a[k] + Math.cos(u) * (Math.cos(phi) * f[k] + Math.sin(phi) * d[k]);
          normal[n + k] = dir;
          position[n + k] = c[k] + dir * radius;
        }
        if (i < U && j < V) {
          const p0 = i * (V + 1) + j;
          const p1 = p0 + V + 1;
          // En este orden la cara de fuera es la frontal: al revés, three da la
          // vuelta a la normal y la piel salía a contraluz, lila.
          index.push(p0, p0 + 1, p1, p1, p0 + 1, p1 + 1);
        }
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(position, 3));
    g.setAttribute('normal', new T.BufferAttribute(normal, 3));
    g.setIndex(index);
    const shell = new T.Mesh(g, lid.skin.material);
    shell.castShadow = shell.receiveShadow = true;
    lid.inner.add(shell);
  }
  return { pose, neck, eyes, lids, brows };
}

/**
 * Campo de partículas de la portada: unos puntos de la tinta de la portada,
 * detrás del texto y de la cabeza. No se mueven solos (WCAG 2.2.2): el
 * puntero los desplaza con algo de profundidad y les da un impulso que se
 * agota en un par de segundos; sin puntero, están quietos.
 */
function field() {
  const cover = stage.closest('.org-cover');
  if (!cover) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'org-cover__field';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  cover.prepend(canvas);

  // Sembrado fijo: la misma constelación en cada visita.
  let seed = 20261206;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const dots = Array.from({ length: 64 }, () => {
    const depth = 0.25 + rnd() * 0.75;
    const turn = rnd() * Math.PI * 2;
    return { x: rnd(), y: rnd(), depth, r: 0.7 + depth * 1.5, a: 0.1 + depth * 0.26, vx: Math.cos(turn), vy: Math.sin(turn) };
  });
  const ink = getComputedStyle(cover).color;
  let w = 0;
  let h = 0;
  let frame = 0;
  let last = 0;
  let visible = true;
  let energy = 0;
  const now = { x: 0, y: 0 };
  const want = { x: 0, y: 0 };

  const draw = t => {
    frame = 0;
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
    last = t;
    const k = 1 - Math.exp(-dt * 4);
    now.x += (want.x - now.x) * k;
    now.y += (want.y - now.y) * k;
    energy *= Math.exp(-dt * 1.6);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = ink;
    for (const d of dots) {
      d.x = (d.x + (d.vx * energy * dt * 9 * d.depth) / w + 1) % 1;
      d.y = (d.y + (d.vy * energy * dt * 9 * d.depth) / h + 1) % 1;
      ctx.globalAlpha = d.a;
      ctx.beginPath();
      ctx.arc(d.x * w - now.x * 26 * d.depth, d.y * h - now.y * 18 * d.depth, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
    const moving = energy > 0.01 || Math.abs(want.x - now.x) + Math.abs(want.y - now.y) > 0.002;
    if (moving && visible) frame = requestAnimationFrame(draw);
  };
  const wake = () => {
    if (!frame && visible) {
      last = performance.now();
      frame = requestAnimationFrame(draw);
    }
  };
  const resize = () => {
    const r = cover.getBoundingClientRect();
    if (!r.width) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    w = r.width;
    h = r.height;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    wake();
  };
  window.addEventListener(
    'pointermove',
    e => {
      want.x = e.clientX / window.innerWidth - 0.5;
      want.y = e.clientY / window.innerHeight - 0.5;
      energy = Math.min(1, energy + 0.08);
      wake();
    },
    { passive: true },
  );
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  }).observe(cover);
  new ResizeObserver(resize).observe(cover);
  resize();
}

async function start() {
  const [T, file] = await Promise.all([
    import('./vendor/three.laiya.min.js'),
    model(new URL('../assets/3d/jl-head.jlh', import.meta.url)),
  ]);

  const canvas = document.createElement('canvas');
  canvas.className = 'org-cover__canvas';
  canvas.setAttribute('aria-hidden', 'true');
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  // ACES y no AgX, aunque el .blend use AgX: la versión de three aplana los
  // oscuros y la barba salía lechosa. Con ACES los negros se quedan negros.
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = LIGHT.exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(1, 1, 1, 40);
  camera.position.set(0, CAMERA.height, CAMERA.distance);
  camera.lookAt(0, CAMERA.target, 0);
  // Mismo encuadre que el render en el cuadro del retrato; el lienzo, que es
  // BLEED veces mayor, ve BLEED veces más.
  camera.fov = (2 * Math.atan(Math.tan((CAMERA.fov * Math.PI) / 360) * BLEED) * 180) / Math.PI;
  camera.updateProjectionMatrix();

  // Un entorno de estudio para lo que una luz direccional no da: reflejos en
  // el pelo, las gafas y los ojos, y un relleno suave en las sombras.
  const pmrem = new T.PMREMGenerator(renderer);
  const envMap = pmrem.fromScene(new T.RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  // Esquema de retrato, no el del .blend: allí la principal está casi en el
  // eje de la cámara y, sin iluminación global, aquí lo dejaba todo plano. La
  // principal sube y se abre a un lado para que cejas, gafas, nariz y tupé
  // arrojen sombra; un relleno bajo al otro lado; un frontal mínimo para los
  // ojos; y dos contras fríos que recortan la cabeza contra el azul.
  const lights = new T.Group();
  lights.rotation.y = REST_YAW;
  const light = (color, intensity, x, y, z, shadow) => {
    const l = new T.DirectionalLight(color, intensity);
    l.position.set(x, y, z);
    l.target.position.set(0, 1.2, 0);
    lights.add(l, l.target);
    if (shadow) {
      l.castShadow = true;
      l.shadow.mapSize.set(2048, 2048);
      const c = l.shadow.camera;
      c.left = c.bottom = -3.4;
      c.right = c.top = 3.4;
      c.near = 4;
      c.far = 40;
      c.updateProjectionMatrix();
      l.shadow.bias = -0.0006;
      l.shadow.normalBias = 0.02;
      l.shadow.radius = shadow;
    }
  };
  light(0xfff1e2, LIGHT.key, -11, 15, 9, 5);
  light(0xffffff, LIGHT.fill, 13, 2, 10);
  light(0xffffff, LIGHT.front, 0, 0.5, 19.7);
  light(0xcfdcff, LIGHT.rim, 9, 6, -10);
  light(0x9fb4ff, LIGHT.kick, -7, 1, -10);
  scene.add(lights);
  // El azul de la página rebota desde abajo, como si la cabeza estuviera en él.
  scene.add(new T.HemisphereLight(0xffffff, 0x1e3aff, LIGHT.bounce));

  const { pose, neck, eyes, lids, brows } = build(T, file, envMap);
  scene.add(pose);

  /* ----------------------------------------------------------- movimiento */

  // Giro respecto a la pose del render. `want` es adónde va; `now`, dónde
  // está. El arrastre suma un giro propio que vuelve a cero al soltar.
  // `gaze` es adónde miran los ojos, medido desde la cámara: en reposo, a
  // quien mira la página. `lid` y `brow` son la expresión: 0 es la del modelo.
  // `mood` es la expresión del momento (ver MOOD) y se suma a todo lo demás.
  const now = { yaw: 0, pitch: 0, ex: 0, ey: 0, drag: 0, lid: 0, brow: 0, skew: 0, nod: 0, tilt: 0, cross: 0 };
  const want = { yaw: 0, pitch: 0, drag: 0, lid: 0, brow: 0, skew: 0, nod: 0, tilt: 0 };
  const base = { lid: 0, brow: 0 };
  let mood = MOOD.neutral;
  let asleep = false;
  const gaze = { x: 0, y: 0 };
  let dragging = false;
  // Pulsada y quieta: desde cuándo (ms), o -1 si no lo está.
  let heldAt = -1;
  let frame = 0;
  let last = 0;
  let visible = true;
  let blinkAt = -1;
  let blinked = 0;

  const draw = t => {
    frame = 0;
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
    last = t;
    const k = 1 - Math.exp(-dt * 7);
    const ke = 1 - Math.exp(-dt * 14);
    let moving = dragging;
    want.lid = base.lid + mood.lid;
    want.brow = clamp(base.brow + mood.brow, -1, 1);
    want.skew = mood.skew;
    want.nod = mood.nod;
    want.tilt = mood.tilt;
    for (const key of ['yaw', 'pitch', 'drag', 'lid', 'brow', 'skew', 'nod', 'tilt']) {
      const d = want[key] - now[key];
      now[key] += d * (key === 'drag' && dragging ? 1 : k);
      if (Math.abs(d) > 0.0006) moving = true;
    }
    // Los ojos ponen lo que le falta a la cabeza para llegar a la mirada, hasta
    // donde dan de sí.
    // Mientras se la gira a mano mira al frente: la mirada no persigue nada.
    const ex = dragging || asleep ? 0 : clamp((gaze.x - (REST_YAW + now.yaw + now.drag)) * 0.85, -LIMIT.eye[0], LIMIT.eye[0]);
    const ey = dragging || asleep ? 0 : clamp(gaze.y - now.pitch, -LIMIT.eye[1], LIMIT.eye[1]);
    if (Math.abs(ex - now.ex) + Math.abs(ey - now.ey) > 0.0006) moving = true;
    now.ex += (ex - now.ex) * ke;
    now.ey += (ey - now.ey) * ke;

    // El bizqueo crece con el tiempo que lleva pulsada y se deshace al soltar
    // o al empezar a girarla.
    const held = heldAt < 0 ? 0 : clamp((t - heldAt - CROSS.after) / CROSS.time, 0, 1);
    const cross = held * held * (3 - 2 * held);
    if (heldAt >= 0 && held < 1) moving = true;
    if (Math.abs(cross - now.cross) > 0.0006) moving = true;
    now.cross += (cross - now.cross) * (heldAt >= 0 ? 1 : k);
    if (heldAt >= 0 && held > 0.25 && mood === MOOD.startled) feel('squint');

    let shut = 0;
    if (blinkAt >= 0) {
      const p = (t - blinkAt) / 1000 / FACE.blinkTime;
      if (p >= 1) blinkAt = -1;
      else {
        shut = Math.sin(Math.PI * p) ** 2;
        moving = true;
      }
    }
    // El párpado acompaña a la mirada: baja al mirar abajo. Hacia arriba casi
    // no sube: se metía bajo la ceja y se llevaba las pestañas con él.
    const lid = now.lid + now.ey * (now.ey > 0 ? 0.7 : 0.15);
    const angle = lid + (FACE.blink - lid) * shut;

    neck.rotation.set(now.pitch + now.nod, now.yaw + now.drag, now.tilt);
    for (const e of eyes) {
      const side = now.ex * (now.ex * e.out < 0 ? LIMIT.eye[2] : 1);
      e.outer.rotation.set(now.ey + now.cross * CROSS.down, side - e.out * now.cross * CROSS.turn, 0);
    }
    for (const l of lids) l.outer.quaternion.setFromAxisAngle(l.axis, angle);
    for (const b of brows) {
      const lift = clamp(now.brow + b.out * now.skew, -1, 1);
      const up = lift * FACE.brow;
      b.outer.position.set(b.at[0], b.at[1] + up, b.at[2] - up * 0.3);
      b.outer.rotation.z = -b.out * lift * 0.16;
    }
    renderer.render(scene, camera);
    if (moving && visible) frame = requestAnimationFrame(draw);
  };
  const wake = () => {
    if (!frame && visible) {
      last = performance.now();
      frame = requestAnimationFrame(draw);
    }
  };

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    if (!r.width) return;
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(r.width, r.height, false);
    wake();
  };

  const blink = () => {
    const t = performance.now();
    if (blinkAt >= 0 || t - blinked < 900) return;
    blinkAt = blinked = t;
    wake();
  };

  /* ------------------------------------------------------------ expresión */

  // El bocadillo. Decorativo: no entra en el árbol de accesibilidad.
  const bubble = document.createElement('p');
  bubble.className = 'org-cover__say';
  bubble.setAttribute('aria-hidden', 'true');
  stage.appendChild(bubble);
  const lines = SAY[(document.documentElement.lang || 'en').toLowerCase().startsWith('es') ? 'es' : 'en'];
  const said = {};
  let hush = 0;
  const say = (kind, hold = 3600) => {
    const list = lines[kind];
    // En orden y sin repetir hasta agotarlas: a la segunda visita no sale lo mismo dos veces seguidas.
    said[kind] = ((said[kind] ?? -1) + 1) % list.length;
    bubble.textContent = list[said[kind]];
    bubble.dataset.on = '';
    clearTimeout(hush);
    if (hold) hush = setTimeout(() => delete bubble.dataset.on, hold);
  };
  const quiet = () => {
    clearTimeout(hush);
    delete bubble.dataset.on;
  };

  let calm = 0;
  const feel = (name, hold) => {
    mood = MOOD[name];
    clearTimeout(calm);
    if (hold) calm = setTimeout(() => feel('neutral'), hold);
    wake();
  };

  // Sin nadie al otro lado se adormila y se duerme. Cualquier gesto la
  // despierta, con un respingo.
  let doze = 0;
  let nap = 0;
  let wokeAt = -1e9;
  const stir = () => {
    clearTimeout(doze);
    clearTimeout(nap);
    if (asleep) {
      asleep = false;
      wokeAt = performance.now();
      quiet();
      feel('startled', 700);
      blinked = 0;
    } else if (mood === MOOD.drowsy) feel('neutral');
    if (!visible) return;
    // Mientras la tienen cogida no se duerme; al soltarla se vuelve a contar.
    doze = setTimeout(() => dragging || feel('drowsy'), IDLE.drowsy * 1000);
    nap = setTimeout(() => {
      if (dragging) return;
      asleep = true;
      feel('asleep');
      say('asleep', 0);
    }, IDLE.asleep * 1000);
  };
  for (const type of ['pointermove', 'pointerdown', 'keydown', 'scroll']) window.addEventListener(type, stir, { passive: true });

  // Mirar al puntero. La cabeza gira hacia él y los ojos llegan antes y algo
  // más lejos, como en una mirada de verdad. Un cambio brusco de mirada trae
  // un parpadeo; mirar arriba levanta las cejas.
  let away = true;
  const look = e => {
    if (dragging) return;
    const r = stage.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2);
    const dy = (e.clientY - (r.top + r.height * 0.42)) / (window.innerHeight / 2);
    const gx = dx * 1.15;
    const gy = dy * 0.5;
    if (away || Math.abs(gx - gaze.x) + Math.abs(gy - gaze.y) > 0.45) blink();
    away = false;
    gaze.x = gx;
    gaze.y = gy;
    want.yaw = clamp(dx * 0.85 - REST_YAW * 0.55, LIMIT.yaw[0], LIMIT.yaw[1]);
    want.pitch = clamp(dy * 0.32, LIMIT.pitch[0], LIMIT.pitch[1]);
    base.brow = clamp(-dy * 1.6, -0.35, 1);
    wake();
  };
  const rest = () => {
    if (dragging) return;
    away = true;
    gaze.x = gaze.y = 0;
    want.yaw = want.pitch = base.brow = 0;
    wake();
  };
  window.addEventListener('pointermove', look, { passive: true });
  document.documentElement.addEventListener('pointerleave', rest, { passive: true });

  // Arrastrar para girarla. Al soltar vuelve sola y dice algo, según lo que
  // le hayan hecho: un toque, un giro, una vuelta entera o varias.
  let grabX = 0;
  let turned = 0;
  let pokes = [];
  canvas.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    dragging = true;
    turned = 0;
    heldAt = performance.now();
    grabX = e.clientX - now.drag * 160;
    canvas.setPointerCapture(e.pointerId);
    stage.dataset.grab = '';
    quiet();
    // Cogida por sorpresa: ojos abiertos y cejas arriba mientras dure.
    feel('startled');
    wake();
  });
  canvas.addEventListener('pointermove', e => {
    if (!dragging) return;
    want.drag = (e.clientX - grabX) / 160;
    turned = Math.max(turned, Math.abs(want.drag));
    // En cuanto la giran deja de bizquear.
    if (turned > 0.12 && heldAt >= 0) {
      heldAt = -1;
      if (mood === MOOD.squint) feel('startled');
    }
    wake();
  });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    const crossed = now.cross;
    heldAt = -1;
    stir();
    delete stage.dataset.grab;
    // La vuelta más corta: si ha dado más de media vuelta, termina la vuelta.
    now.drag = ((((now.drag + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
    want.drag = 0;
    blink();

    const t = performance.now();
    if (turned > 9) {
      feel('dizzy', 2600);
      say('dizzy');
    } else if (turned > 2.4) {
      feel('dizzy', 1600);
      say('spin');
    } else if (turned > 0.12) {
      feel('sceptical', 2200);
      say('turn');
    } else if (crossed > 0.5) {
      feel('dizzy', 1800);
      say('cross');
    } else if (t - wokeAt < 4000) {
      feel('neutral');
      say('wake');
    } else {
      pokes = pokes.filter(at => t - at < 6000);
      pokes.push(t);
      const fed = pokes.length >= 4;
      if (fed) pokes = [];
      feel(fed ? 'annoyed' : 'sceptical', fed ? 2800 : 2000);
      say(fed ? 'annoyed' : 'poke');
    }
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
    stir();
  }).observe(stage);
  new ResizeObserver(resize).observe(stage);

  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    delete stage.dataset.live;
  });

  stage.appendChild(canvas);
  resize();
  renderer.render(scene, camera);
  // Un fotograma pintado antes de enseñarla: el relevo con la imagen no
  // parpadea.
  requestAnimationFrame(() => {
    stage.dataset.live = '';
  });
}

if (can()) {
  const go = () =>
    (window.requestIdleCallback || setTimeout)(
      () => {
        field();
        start().catch(() => {});
      },
      { timeout: 2000 },
    );
  if (document.readyState === 'complete') go();
  else window.addEventListener('load', go, { once: true });
}
