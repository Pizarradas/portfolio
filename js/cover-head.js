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
 *   - Todo se pide con la página ya cargada y en reposo: three.js (el mismo
 *     paquete que usa LAIYA, ~135 KB comprimido) y el modelo (~320 KB).
 *
 * Formato `.jlh` (lo escribe el exportador de Blender, fuera del repo): gzip
 * de `JLH1` + longitud + cabecera JSON + datos. Por pieza: posiciones `uint16`
 * en tres tiras con deltas, normales `int8` en tres tiras, índices `uint16`
 * con deltas. Los colores son los del material de Blender, en lineal.
 */
const stage = document.querySelector('.org-cover__stage');

const can = () => {
  if (!stage || !('DecompressionStream' in window)) return false;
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

const LIMIT = { yaw: [-1.15, 0.5], pitch: [-0.3, 0.38], eye: 0.2 };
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

  // Tres grupos: la cabeza, y dentro un grupo por ojo que gira sobre el
  // centro de su globo. El grupo exterior lleva la pose del render.
  const pose = new T.Group();
  const neck = new T.Group();
  const skull = new T.Group();
  neck.position.set(...PIVOT);
  skull.position.set(-PIVOT[0], -PIVOT[1], -PIVOT[2]);
  neck.add(skull);
  pose.add(neck);
  pose.rotation.y = REST_YAW;
  pose.position.x = CAMERA.shift;

  const eyes = {};
  for (const side of ['L', 'R']) {
    const p = head.pivots[side];
    if (!p) continue;
    const outer = new T.Group();
    const inner = new T.Group();
    outer.position.set(p[0], p[1], p[2]);
    inner.position.set(-p[0], -p[1], -p[2]);
    outer.add(inner);
    skull.add(outer);
    eyes[side] = { outer, inner };
  }

  for (const part of head.parts) {
    const mesh = new T.Mesh(geometryOf(T, part, file), materialOf(part.m));
    if (part.m === 'glass') mesh.renderOrder = 2;
    else mesh.castShadow = mesh.receiveShadow = true;
    const eye = part.g === 'eyeL' ? eyes.L : part.g === 'eyeR' ? eyes.R : null;
    (eye ? eye.inner : skull).add(mesh);
  }
  return { pose, neck, eyes };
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

  const { pose, neck, eyes } = build(T, file, envMap);
  scene.add(pose);

  /* ----------------------------------------------------------- movimiento */

  // Giro respecto a la pose del render. `want` es adónde va; `now`, dónde
  // está. El arrastre suma un giro propio que vuelve a cero al soltar.
  const now = { yaw: 0, pitch: 0, ex: 0, ey: 0, drag: 0 };
  const want = { yaw: 0, pitch: 0, ex: 0, ey: 0, drag: 0 };
  let dragging = false;
  let frame = 0;
  let last = 0;
  let visible = true;

  const draw = t => {
    frame = 0;
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
    last = t;
    const k = 1 - Math.exp(-dt * 7);
    const ke = 1 - Math.exp(-dt * 14);
    let moving = dragging;
    for (const key of ['yaw', 'pitch', 'drag']) {
      const d = want[key] - now[key];
      now[key] += d * (key === 'drag' && dragging ? 1 : k);
      if (Math.abs(d) > 0.0006) moving = true;
    }
    for (const key of ['ex', 'ey']) {
      const d = want[key] - now[key];
      now[key] += d * ke;
      if (Math.abs(d) > 0.0006) moving = true;
    }
    neck.rotation.set(now.pitch, now.yaw + now.drag, 0);
    for (const e of Object.values(eyes)) e.outer.rotation.set(now.ey, now.ex, 0);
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

  // Mirar al puntero. La cabeza gira hacia él y los ojos se adelantan un
  // poco: llegan antes y van algo más lejos, como en una mirada de verdad.
  const look = e => {
    if (dragging) return;
    const r = stage.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2);
    const dy = (e.clientY - (r.top + r.height * 0.42)) / (window.innerHeight / 2);
    want.yaw = clamp(dx * 0.85 - REST_YAW * 0.55, LIMIT.yaw[0], LIMIT.yaw[1]);
    want.pitch = clamp(dy * 0.32, LIMIT.pitch[0], LIMIT.pitch[1]);
    want.ex = clamp(dx * 0.32, -LIMIT.eye, LIMIT.eye);
    want.ey = clamp(dy * 0.2, -LIMIT.eye * 0.6, LIMIT.eye * 0.6);
    wake();
  };
  const rest = () => {
    if (dragging) return;
    want.yaw = want.pitch = want.ex = want.ey = 0;
    wake();
  };
  window.addEventListener('pointermove', look, { passive: true });
  document.documentElement.addEventListener('pointerleave', rest, { passive: true });

  // Arrastrar para girarla. Al soltar vuelve sola.
  let grabX = 0;
  canvas.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    dragging = true;
    grabX = e.clientX - now.drag * 160;
    canvas.setPointerCapture(e.pointerId);
    stage.dataset.grab = '';
    wake();
  });
  canvas.addEventListener('pointermove', e => {
    if (!dragging) return;
    want.drag = (e.clientX - grabX) / 160;
    wake();
  });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    delete stage.dataset.grab;
    // La vuelta más corta: si ha dado más de media vuelta, termina la vuelta.
    now.drag = ((((now.drag + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
    want.drag = 0;
    wake();
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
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
  const go = () => (window.requestIdleCallback || setTimeout)(() => start().catch(() => {}), { timeout: 2000 });
  if (document.readyState === 'complete') go();
  else window.addEventListener('load', go, { once: true });
}
