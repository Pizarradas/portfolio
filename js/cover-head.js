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
 *   - No hay movimiento perpetuo (WCAG 2.2.2). La cabeza responde al puntero
 *     y, cuando nadie hace nada, sigue viva medio minuto con microgestos
 *     sueltos —un parpadeo, una mirada de reojo, un ladeo— separados por
 *     segundos de quietud. Después se duerme y ya no se mueve nada hasta que
 *     alguien la despierta: el movimiento propio tiene final, y el bucle de
 *     pintado se para entre gesto y gesto.
 *   - En pantallas estrechas no hay cabeza: el SCSS oculta el escenario y el
 *     marcado no pide la imagen. Aquí se comprueba que el escenario se ve.
 *   - Si la mantienen pulsada sin girarla, bizquea hacia la nariz. Con doble
 *     clic guiña un ojo; harta de que la pinchen, niega con la cabeza.
 *   - Cada botón de la portada tiene su cara, mientras el puntero o el foco
 *     están en él: ante «Selected work» levanta las cejas y asiente; ante
 *     «About me», que va de ella, ladea la cabeza, sube una ceja y guiña un
 *     ojo. Al hacer scroll agacha la cabeza hacia donde va la página.
 *   - Reacciona a lo que pasa en la página: en reposo, parte de las miradas
 *     de reojo van al titular; al volver a la pestaña saluda con las cejas; y
 *     al abrirse LAIYA mira al orbe, escéptica, y vuelve al frente al cerrarse.
 *   - Mientras hay texto seleccionado se concentra: entorna los párpados,
 *     frunce las cejas, se acerca un poco y mira a lo que se está
 *     seleccionando. Al deshacerse la selección parpadea y vuelve.
 *   - Se mueve como un dibujo animado y no como un cursor (ver MOTION): la
 *     cabeza llega con rebote, las cejas un poco después, las gafas y el tupé
 *     arrastran y se bambolean, los gestos se anuncian antes de hacerse, y se
 *     estira y se aplasta sin perder volumen.
 *   - Al pincharla o girarla contesta con un bocadillo. Es un guiño, no
 *     contenido: va con `aria-hidden` y no dice nada que no esté en la página.
 *   - Se monta con la página ya cargada y en reposo. three.js (el mismo
 *     paquete que usa LAIYA, ~137 KB comprimido) y el modelo (~550 KB) los
 *     adelanta el `<head>` de la portada con dos `<link>` de prioridad baja,
 *     con la misma condición de pantalla, puntero y movimiento que `can()`:
 *     si cambia una, cambia la otra.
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
// Los párpados: dos por ojo, uno de arriba y uno de abajo. Cada uno es un
// casquete de esfera con el mismo centro que el globo, cortado en recto por
// su borde, que gira sobre el eje del párpado del modelo. El casquete del
// modelo y sus pestañas no se pintan: solo se miden, para saber dónde va el
// borde de arriba con el ojo abierto. Era corto, grueso y con forma propia;
// tapar lo que dejaba al aire pedía una segunda piel, y entre las dos se veía
// un párpado doble.
//
// `half` es lo que abarcan a cada lado y `reach` hacia atrás (radianes).
// `gap` es lo que el borde se separa de la córnea; `thick`, el grosor del de
// arriba, y `low.thick` el del de abajo, que es más fino para que el de
// arriba le pase por encima al cerrar. Al fondo bajan al ras del ojo, entre
// `fade[0]` y `fade[1]` radianes desde el borde, donde ya no se ven nunca y
// no deben asomar por la frente ni por el pómulo. `lash` es el ancho de las
// pestañas, una banda oscura sobre el borde de arriba, y `out` lo que
// sobresale. Del de abajo: `rest` es lo que su borde queda por debajo de donde
// llega el de arriba al parpadear, `blink` lo que sube en un parpadeo y `wink`
// en un guiño.
const LID = {
  half: 1.25,
  reach: 2.4,
  gap: 0.012,
  thick: 0.03,
  fade: [1.7, 2.1],
  lash: 0.075,
  out: 0.008,
  low: { thick: 0.014, reach: 1.1, fade: [0.6, 1], rest: 0, blink: 0.12, wink: 0.22 },
};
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
// Expresiones: lo que cada una suma a la cara neutra. `lid` cierra el párpado
// de arriba, `low` sube el de abajo, `brow` sube las cejas, `skew` sube una y baja la otra, `nod` agacha la
// cabeza y `tilt` la ladea (radianes, salvo las cejas, que van de -1 a 1).
// `pace` es el ritmo: lo deprisa que llega a esa cara y se mueve con ella (1 es
// el normal; el susto es brusco, el sueño pesa). `stretch`, lo que se estira
// (o, en negativo, se aplasta) mientras dura.
const MOOD = {
  // Relajada, no alerta: el párpado de arriba cae un poco sobre el iris y el
  // de abajo asoma apenas.
  neutral: { lid: 0.12, low: 0.05, brow: 0, skew: 0, nod: 0, tilt: 0, pace: 1, stretch: 0 },
  startled: { lid: FACE.wide, low: 0, brow: 1, skew: 0, nod: -0.05, tilt: 0, pace: 1.9, stretch: 0.05 },
  sceptical: { lid: 0.12, low: 0.12, brow: 0.25, skew: 0.75, nod: 0, tilt: 0.06, pace: 0.9, stretch: 0 },
  annoyed: { lid: 0.3, low: 0.22, brow: -0.6, skew: 0, nod: 0.06, tilt: 0, pace: 1.25, stretch: -0.02 },
  dizzy: { lid: 0.42, low: 0.1, brow: 0.2, skew: -0.6, nod: 0.05, tilt: -0.1, pace: 0.6, stretch: -0.02 },
  squint: { lid: 0.1, low: 0.3, brow: -0.45, skew: 0, nod: 0.05, tilt: 0, pace: 1, stretch: -0.015 },
  keen: { lid: -0.03, low: 0, brow: 0.6, skew: 0, nod: 0, tilt: 0, pace: 1.4, stretch: 0.03 },
  wink: { lid: 0, low: 0.1, brow: 0.2, skew: 0.5, nod: 0, tilt: 0.07, pace: 1.1, stretch: 0.01 },
  drowsy: { lid: 0.5, low: 0.08, brow: -0.2, skew: 0, nod: 0.1, tilt: 0.04, pace: 0.45, stretch: -0.02 },
  asleep: { lid: 1.42, low: 0.1, brow: -0.3, skew: 0, nod: 0.3, tilt: 0.13, pace: 0.35, stretch: -0.045 },
  // Cómplice, ante el enlace que habla de ella: una ceja arriba y la cabeza
  // ladeada.
  coy: { lid: 0.06, low: 0.14, brow: 0.3, skew: 0.65, nod: -0.03, tilt: 0.09, pace: 0.9, stretch: 0.01 },
  // Concentrada en lo que selecciona quien lee: párpados entornados, ceño
  // fruncido y la barbilla algo baja.
  focused: { lid: 0.4, low: 0.3, brow: -0.55, skew: 0, nod: 0.05, tilt: 0.03, pace: 0.7, stretch: -0.015 },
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
      'More than twenty years of experience. Still clickable.',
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
      'Más de veinte años de experiencia. Y sigo siendo clicable.',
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
// Gestos: un movimiento que se hace una vez y termina. `time` en segundos,
// `size` en radianes. Asentir es bajar y volver; negar, tres vaivenes que se
// apagan; el guiño cierra un ojo y lo aguanta un instante. Todos se anuncian:
// `lead` es la parte del tiempo que se va en coger impulso hacia el lado
// contrario y `back`, cuánto (parte de `size`; en el guiño, de lo que cierra
// el párpado: antes de cerrarse, el ojo se abre). `squash` es lo que se
// aplasta la cabeza al asentir; `turn` y `near`, lo que se vuelve y se acerca
// a la cámara para guiñar, que es a quien va el guiño.
const GESTURE = {
  nod: { time: 0.72, size: 0.14, lead: 0.24, back: 0.32, squash: 0.3 },
  shake: { time: 1.05, size: 0.18, lead: 0.14, back: 0.4 },
  wink: { time: 0.62, lead: 0.2, back: 0.12, turn: 0.07, near: 0.18 },
};
// Cómo se mueve: los principios de la animación clásica, donde tienen sitio.
//
// `spring`: lo que antes llegaba frenando sin más ahora llega con un muelle
// —frecuencia (rad/s) y amortiguación (1 no rebota)—: sale despacio, llega
// despacio y se pasa un poco antes de asentarse. La cabeza (`head`), la
// profundidad (`depth`) y las cejas (`brow`), que van más sueltas y llegan
// después: los ojos mandan, la cabeza les sigue y las cejas rematan.
// `arc`: una cabeza no gira en línea recta. Al volverse baja un poco a mitad
// de camino (`dip`) y la coronilla se queda atrás (`roll`), los dos según la
// velocidad del giro (rad por rad/s) y con tope (`max`).
// `loose`: lo que cuelga de la cabeza la sigue con retraso y se bambolea al
// parar. Las gafas (`specs`), sobre las patillas; el tupé (`tuft`: los
// mechones que pasan de `above`), sobre la coronilla. `at` es el eje, `spring`
// su muelle, `gain` la parte del retraso que se ve y `max` el tope del
// bamboleo (radianes), al que llega frenando y no de golpe.
// `squash`: se estira y se aplasta sobre el cuello, ensanchando lo que
// encoge para no perder volumen. `spring` es el muelle, blando; `max`, el
// tope; `spin`, lo que la aplasta girar deprisa.
// `jolt`: el respingo. Un empujón (unidades/s) hacia atrás (`back`) y otro
// que la estira (`up`).
// `daze`: mareada, los ojos dan vueltas, cada uno hacia un lado, y la cabeza
// se bambolea en redondo: `eyes` y `head` son los radios (a los lados y en
// vertical), `rate` las vueltas en rad/s.
// `blink`: la parte del parpadeo que se va en cerrar. Cierra de golpe y abre
// más despacio.
const MOTION = {
  spring: { head: [10, 0.6], depth: [9, 0.5], brow: [13, 0.45] },
  arc: { dip: 0.035, roll: 0.03, max: 0.07 },
  loose: {
    specs: { at: [0, 1.65, 0.2], spring: [21, 0.28], gain: 0.6, max: 0.045 },
    tuft: { at: [0.2, 2.3, 0.1], above: 3.3, spring: [12, 0.2], gain: 0.5, max: 0.06 },
  },
  squash: { spring: [16, 0.3], max: 0.12, spin: 0.07 },
  jolt: { back: 10, up: 1.1 },
  daze: { eyes: [0.13, 0.08], head: [0.05, 0.04], rate: 9 },
  blink: 0.36,
};
// Lo que agacha la cabeza y baja la mirada cuando la portada se va de pantalla.
const BOW = { head: 0.26, eyes: 0.14 };
// Microgestos en reposo, entre la última interacción y el sueño. `every` es
// la pausa entre uno y otro y `hold` lo que dura una mirada o un ladeo antes
// de volver (ms, mínimo y máximo); el resto, cuánto se mueve cada cosa.
const FIDGET = { every: [3000, 6000], hold: [600, 1500], eyes: 0.09, yaw: 0.05, tilt: 0.035, brow: 0.3 };
// Gestos que contestan a la página. `read`: qué parte de las miradas de reojo
// va al titular, y cuánto más dura que una mirada suelta.
// `back`: ms fuera de la pestaña a partir de los cuales saluda al volver.
// `orb`: dónde está el orbe de LAIYA en la ventana (fracción del ancho y del
// alto) y los ms que le sostiene la mirada antes de volver a seguir al puntero.
const REACT = { read: { odds: 0.5, hold: 1.6 }, back: 3000, orb: { x: 0.5, y: 0.38, hold: 1400 } };
// Lo que la hace un objeto y no un vídeo.
// `LAMP`: cuánto se desplaza la luz principal con el puntero (unidades de la
// escena, a los lados y en vertical); las sombras de cejas, nariz y gafas se
// mueven con ella.
const LAMP = { x: 9, y: 5 };
// `PUSH`: cuánto se acerca a la cámara (unidades; la cámara está a 14,5) con
// el puntero encima y al mantenerla pulsada, mientras bizquea.
// `read`: lo que se acerca mientras hay texto seleccionado.
const PUSH = { near: 0.3, press: 1.3, read: 0.22 };
// `SPIN`: el arrastre. `px` son los píxeles por radián a los lados y en
// vertical y `tip` el tope de la inclinación. Al soltarla sigue girando con
// la velocidad que llevaba (`max`, rad/s) y se frena (`drag`); por debajo de
// `slow` un muelle (`pull`, `damp`) la devuelve a su sitio con un rebote.
const SPIN = { px: [160, 240], tip: 0.42, max: 16, drag: 2.4, slow: 2.6, pull: 46, damp: 7.5 };
// `ENTER`: la entrada, una vez, al relevar a la imagen. No entra en escena:
// la foto cobra vida. Primero el relevo, con la cabeza quieta en la pose del
// render (`hold`, s: algo más que el fundido del SCSS, para que nunca se vean
// dos cabezas distintas). Después despierta: parpadea, levanta las cejas y se
// yergue hacia quien mira —gira `turn`, alza `lift` (radianes) y se acerca
// `near` (unidades)— con un rebote corto que dura `time` (s). Es pequeña a
// propósito: llega cuando acaban la descarga y la compilación, con quien
// entra ya leyendo, y un gesto amplio a destiempo se leía como un fallo.
const ENTER = { hold: 0.3, time: 0.9, turn: 0.12, lift: 0.05, near: 0.25 };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// Devuelve el hilo al navegador entre dos trabajos largos, para que pinte y
// atienda al puntero.
const breathe = () => new Promise(r => setTimeout(r));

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
  // Lo que va suelto (ver MOTION.loose).
  const specs = hinge(MOTION.loose.specs.at);
  const tuft = hinge(MOTION.loose.tuft.at);
  const eyes = [];
  const lids = [];
  const lows = [];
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
      lid.side = side;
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
    let home = group ? group.inner : skull;
    if (!group && part.m === 'glass') home = specs.inner;
    else if (!group && part.m === 'hair') {
      mesh.geometry.computeBoundingBox();
      if (mesh.geometry.boundingBox.max.y > MOTION.loose.tuft.above) home = tuft.inner;
    }
    home.add(mesh);
    if (group && group.axis && part.m === 'skin') group.skin = mesh;
    else if (group && group.axis) group.lash = mesh;
    if (part.g && part.g.startsWith('eye') && part.m !== 'eyeball') (bulge[part.g.slice(-1)] ||= []).push(mesh);
  }

  // Los párpados (ver LID). Del modelo se mide el radio del ojo —lo que más
  // sobresale de él: el iris y la pupila abomban la córnea— y por dónde van
  // las pestañas con el ojo abierto, que es donde va el borde de arriba.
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
    if (!lid || !lid.skin || !lid.lash) continue;
    const c = lid.at;
    const a = [lid.axis.x, lid.axis.y, lid.axis.z];
    // Base sobre el eje del párpado: `f` mira al frente y `d` hacia donde cierra.
    const dot = a[2];
    let f = [-dot * a[0], -dot * a[1], 1 - dot * a[2]];
    const fl = Math.hypot(...f);
    f = f.map(v => v / fl);
    const d = [a[1] * f[2] - a[2] * f[1], a[2] * f[0] - a[0] * f[2], a[0] * f[1] - a[1] * f[0]];
    // Cada vértice en las coordenadas del párpado: a lo ancho, en el sentido
    // del cierre y su distancia al centro del ojo.
    const polarOf = mesh => {
      const at = mesh.geometry.attributes.position.array;
      const list = [];
      for (let j = 0; j < at.length; j += 3) {
        const r = [at[j] - c[0], at[j + 1] - c[1], at[j + 2] - c[2]];
        const len = Math.hypot(...r) || 1;
        list.push([
          Math.asin((r[0] * a[0] + r[1] * a[1] + r[2] * a[2]) / len),
          Math.atan2(r[0] * d[0] + r[1] * d[1] + r[2] * d[2], r[0] * f[0] + r[1] * f[1] + r[2] * f[2]),
          len,
        ]);
      }
      return list;
    };
    const lash = polarOf(lid.lash);
    const open = lash.reduce((sum, v) => sum + v[1], 0) / lash.length;
    const radius = far(bulge[side] || [], c) + LID.gap;
    // Un casquete: de `back` a `edge` en el sentido del cierre, con el radio
    // que diga `r` según lo lejos que se esté del borde, y un labio en el
    // borde que se vuelve hacia el ojo para que no se vea hueco.
    const sector = (edge, back, r) => {
      const W = 40;
      const V = 28;
      const R = V + 2;
      const position = new Float32Array((W + 1) * R * 3);
      const index = [];
      for (let w = 0, n = 0; w <= W; w++) {
        const u = -LID.half + (2 * LID.half * w) / W;
        const from = back(u);
        for (let j = 0; j < R; j++, n += 3) {
          const phi = j > V ? edge : from + ((edge - from) * j) / V;
          const rad = j > V ? radius : r(Math.abs(phi - edge));
          for (let k = 0; k < 3; k++) {
            position[n + k] = c[k] + (Math.sin(u) * a[k] + Math.cos(u) * (Math.cos(phi) * f[k] + Math.sin(phi) * d[k])) * rad;
          }
          if (w < W && j < R - 1) {
            const p0 = w * R + j;
            const p1 = p0 + R;
            // La cara de fuera tiene que ser la frontal: al revés, three da la
            // vuelta a la normal y la piel salía a contraluz, lila.
            if (from < edge) index.push(p0, p0 + 1, p1, p1, p0 + 1, p1 + 1);
            else index.push(p0, p1, p0 + 1, p1, p1 + 1, p0 + 1);
          }
        }
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(position, 3));
      g.setIndex(index);
      g.computeVertexNormals();
      return g;
    };
    const fall = (high, [near, away]) => far => {
      const t = clamp((far - near) / (away - near), 0, 1);
      return radius + (high - radius) * (1 - t * t * (3 - 2 * t));
    };
    const add = (group, geometry, material) => {
      const mesh = new T.Mesh(geometry, material);
      mesh.castShadow = mesh.receiveShadow = true;
      group.inner.add(mesh);
    };
    const skin = lid.skin.material;
    lid.skin.visible = lid.lash.visible = false;
    // El de arriba, y sobre su borde las pestañas, que se afinan hacia los
    // lagrimales.
    add(lid, sector(open, () => open - LID.reach, fall(radius + LID.thick, LID.fade)), skin);
    add(
      lid,
      sector(open + 0.012, u => open - LID.lash * Math.sqrt(Math.max(0.04, 1 - (u / LID.half) ** 2)), () => radius + LID.thick + LID.out),
      lid.lash.material,
    );
    // El de abajo, en su propia bisagra sobre el mismo eje. En reposo su borde
    // está donde llega el de arriba al parpadear: en el borde de la cuenca.
    const low = (groups['low' + side] = hinge(c));
    low.side = side;
    low.axis = lid.axis;
    const rest = open + FACE.blink + LID.low.rest;
    add(low, sector(rest, () => rest + LID.low.reach, fall(radius + LID.low.thick, LID.low.fade)), skin);
    lows.push(low);
  }
  return { pose, neck, eyes, lids, lows, brows, specs, tuft };
}

// La trama de la portada. `pitch` es la distancia entre puntos (px) y `turn` el
// ángulo de la retícula, los 45° de la trama de prensa. `inner` y `outer` son
// dónde empieza y dónde se acaba, en radios del retrato; `dot`, el radio del
// punto mayor respecto al paso; `ink`, su opacidad. `cut` es el tamaño (de 0
// a 1) por debajo del cual un punto no se pinta: el borde acaba en puntos
// pequeños pero nítidos, no en una cola de motas que se leía como polvo.
// `wave` es la onda que sale de la cabeza: cuánto cambia el punto (`size`),
// cada cuántos radios del retrato se repite (`length`) y cuántos segundos
// tarda una cresta en recorrer esa distancia (`time`).
//
// Pocos puntos y grandes, para que se lea como trama de prensa y no como
// textura. Y un solo movimiento, la onda: la lente que seguía al puntero
// competía con la cabeza, que ya lo sigue.
const TRAME = {
  pitch: 26,
  turn: Math.PI / 4,
  inner: 0.5,
  outer: 1.5,
  dot: 0.27,
  ink: 0.24,
  cut: 0.2,
  wave: { size: 0.3, length: 0.55, time: 5 },
  // La entrada: la trama nace de la cabeza y se abre hacia fuera. `time` es
  // lo que tarda (s), `from` dónde empieza y `edge` lo blando que es el
  // frente, los dos en radios del retrato.
  born: { time: 0.9, from: 0.3, edge: 0.4 },
};

// Lo que la cabeza le cuenta a la trama: si está despierta. `nudge` lo pone la
// trama para que la avisen cuando cambia.
const tide = { awake: true, nudge: () => {} };

/**
 * Trama de la portada: un semitono de prensa —puntos en retícula a 45° que
 * crecen hacia la cabeza— en la tinta de la portada. Sustituye al campo de
 * puntos sueltos, que se leía como polvo y no separaba la cabeza del fondo.
 *
 * Hace dos cosas por el contraste: aclara el azul justo alrededor de la
 * cabeza, donde el pelo y la barba, que son oscuros, se fundían con él; y no
 * existe detrás del texto ni de la franja de datos, que se quedan sobre azul
 * liso.
 *
 * Se mueve poco: una onda lenta sale de la cabeza hacia fuera, como si la
 * trama respirase, y nada más. La onda va con la cabeza: cuando ella se duerme (30 s sin que
 * nadie toque nada) la trama se aquieta y el bucle se para, y vuelve al
 * despertarla. Así el movimiento no es perpetuo (WCAG 2.2.2) y sin la cabeza
 * —`prefers-reduced-motion` incluido— la trama ni existe.
 */
function field(delay = 0) {
  const cover = stage.closest('.org-cover');
  if (!cover) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'org-cover__field';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  cover.prepend(canvas);

  const ink = getComputedStyle(cover).color;
  const facts = cover.querySelector('.mol-fact-strip');
  const copy = cover.querySelector('.org-cover__copy');
  const cos = Math.cos(TRAME.turn);
  const sin = Math.sin(TRAME.turn);
  const smooth = v => {
    const x = clamp(v, 0, 1);
    return x * x * (3 - 2 * x);
  };
  let w = 0;
  let h = 0;
  let frame = 0;
  let last = 0;
  let visible = true;
  // Centro y radio del retrato, y los bordes que la trama no cruza: el texto
  // a la izquierda y los datos abajo.
  let cx = 0;
  let cy = 0;
  let radius = 1;
  let floor = Infinity;
  let wall = -Infinity;
  // La onda: cuánto se nota (se apaga al dormirse la cabeza) y por dónde va.
  let swing = 0;
  let phase = 0;
  // La entrada: desde cuándo (ms) se abre la trama; espera a la cabeza.
  const bornAt = performance.now() + delay;

  const draw = t => {
    frame = 0;
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
    last = t;
    let moving = false;
    // Se duerme y se despierta despacio, para que no se note el corte.
    swing += ((tide.awake ? 1 : 0) - swing) * (1 - Math.exp(-dt * 1.2));
    if (tide.awake || swing > 0.004) moving = true;
    const grown = clamp((t - bornAt) / 1000 / TRAME.born.time, 0, 1);
    if (grown < 1) moving = true;
    // El frente sale deprisa y frena al llegar al borde.
    const front = TRAME.born.from + (TRAME.outer + TRAME.born.edge - TRAME.born.from) * (1 - (1 - grown) ** 3);
    phase += (dt / TRAME.wave.time) * Math.PI * 2;
    const beat = (Math.PI * 2) / TRAME.wave.length;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = ink;
    ctx.globalAlpha = TRAME.ink;
    const reach = radius * TRAME.outer;
    const steps = Math.ceil(reach / TRAME.pitch) + 1;
    ctx.beginPath();
    for (let i = -steps; i <= steps; i++) {
      for (let j = -steps; j <= steps; j++) {
        const u = i * TRAME.pitch;
        const v = j * TRAME.pitch;
        const x = cx + u * cos - v * sin;
        const y = cy + u * sin + v * cos;
        if (x < wall || y > floor || x < 0 || x > w || y < 0) continue;
        const far = Math.hypot(u, v) / radius;
        // Crece de fuera adentro y, ya detrás de la cabeza, no hace falta más.
        let size = smooth((TRAME.outer - far) / (TRAME.outer - TRAME.inner));
        // Se apaga al acercarse al texto y a los datos, sin corte.
        size *= smooth((x - wall) / (radius * 0.35)) * smooth((floor - y) / (radius * 0.25));
        if (grown < 1) size *= smooth((front - far) / TRAME.born.edge);
        // El corte va antes de la onda: así decide qué puntos existen y la
        // onda solo los hace respirar, sin encenderlos y apagarlos en el borde.
        if (size < TRAME.cut) continue;
        size *= 1 + TRAME.wave.size * swing * Math.sin(far * beat - phase);
        const r = size * TRAME.pitch * TRAME.dot;
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, Math.PI * 2);
      }
    }
    ctx.fill();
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
    const s = stage.getBoundingClientRect();
    cx = s.left - r.left + s.width / 2;
    cy = s.top - r.top + s.height / 2;
    radius = s.width / 2;
    floor = facts ? facts.getBoundingClientRect().top - r.top : h;
    wall = copy ? copy.getBoundingClientRect().right - r.left : 0;
    wake();
  };
  tide.nudge = wake;
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  }).observe(cover);
  new ResizeObserver(resize).observe(cover);
  resize();
}

// Dónde está el puntero mientras la cabeza se descarga y se compila: al
// despertar mira ahí, aunque no se haya movido desde entonces.
let seen = null;
const note = e => {
  seen = { clientX: e.clientX, clientY: e.clientY };
};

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
  // PCF y no PCFSoft: three ya cambia el segundo por el primero al pintar la
  // primera sombra, y ese cambio invalidaba los programas precompilados.
  renderer.shadowMap.type = T.PCFShadowMap;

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
  //
  // Los programas de la sala se compilan antes, en paralelo: `fromScene` los
  // compila en el hilo principal y la página se quedaba parada mientras. Se
  // piden con el estado que usará el generador —hacia una textura y sin mapeo
  // de tonos— para que sean los mismos programas y no otros.
  //
  // Lo mismo con los dos sombreadores del propio generador, el desenfoque y
  // el de rugosidad, que son los más lentos de compilar. No tiene forma
  // pública de pedirlos antes de tiempo: se le hace crearlos con el tamaño
  // por defecto de `fromScene` (256), que luego los encuentra hechos. Si una
  // versión de three cambia esos nombres, no se precompilan y nada más.
  const room = new T.RoomEnvironment();
  const pmrem = new T.PMREMGenerator(renderer);
  const own = new T.Scene();
  try {
    pmrem._setSize(256);
    pmrem._allocateTargets().dispose();
    // Con su propia geometría: los atributos que lleve deciden el programa.
    for (const m of [pmrem._blurMaterial, pmrem._ggxMaterial]) own.add(new T.Mesh(pmrem._lodMeshes[0].geometry, m));
  } catch {}
  const probe = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType });
  renderer.setRenderTarget(probe);
  renderer.toneMapping = T.NoToneMapping;
  const warm = Promise.all([renderer.compileAsync(room, camera), renderer.compileAsync(own, camera)]);
  renderer.setRenderTarget(null);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  await warm;
  probe.dispose();
  await breathe();
  const envMap = pmrem.fromScene(room, 0.04).texture;
  pmrem.dispose();
  await breathe();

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
    l.userData.at = [x, y, z];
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
    return l;
  };
  const key = light(0xfff1e2, LIGHT.key, -11, 15, 9, 5);
  light(0xffffff, LIGHT.fill, 13, 2, 10);
  light(0xffffff, LIGHT.front, 0, 0.5, 19.7);
  light(0xcfdcff, LIGHT.rim, 9, 6, -10);
  light(0x9fb4ff, LIGHT.kick, -7, 1, -10);
  scene.add(lights);
  // El azul de la página rebota desde abajo, como si la cabeza estuviera en él.
  scene.add(new T.HemisphereLight(0xffffff, 0x1e3aff, LIGHT.bounce));

  const { pose, neck, eyes, lids, lows, brows, specs, tuft } = build(T, file, envMap);
  scene.add(pose);
  const depth = pose.position.z;

  /* ----------------------------------------------------------- movimiento */

  // Giro respecto a la pose del render. `want` es adónde va; `now`, dónde
  // está. El arrastre suma un giro propio que vuelve a cero al soltar.
  // `gaze` es adónde miran los ojos, medido desde la cámara: en reposo, a
  // quien mira la página. `lid` y `brow` son la expresión: 0 es la del modelo.
  // `mood` es la expresión del momento (ver MOOD) y se suma a todo lo demás.
  const now = { yaw: 0, pitch: 0, ex: 0, ey: 0, drag: 0, tip: 0, lid: 0, low: 0, brow: 0, skew: 0, nod: 0, tilt: 0, cross: 0, bow: 0, sway: 0, lean: 0, lx: 0, ly: 0, push: 0, squash: 0 };
  const want = { yaw: 0, pitch: 0, drag: 0, tip: 0, lid: 0, low: 0, brow: 0, skew: 0, nod: 0, tilt: 0, bow: 0, sway: 0, lean: 0, lx: 0, ly: 0, push: 0, squash: 0 };
  // Qué muelle lleva cada cosa (ver MOTION.spring) y su velocidad. Lo que no
  // está aquí —los párpados, la luz— llega frenando, sin rebote.
  const SPRUNG = { yaw: 'head', pitch: 'head', nod: 'head', tilt: 'head', bow: 'head', sway: 'head', lean: 'head', push: 'depth', brow: 'brow', skew: 'brow', squash: 'squash' };
  const springs = { ...MOTION.spring, squash: MOTION.squash.spring };
  const vel = {};
  for (const key in SPRUNG) vel[key] = 0;
  // Lo que va suelto: el ángulo que lleva cada pieza, que persigue al de la
  // cabeza, y el de la cabeza en el fotograma anterior.
  const trail = [
    { ...MOTION.loose.specs, part: specs, x: 0, y: 0, vx: 0, vy: 0 },
    { ...MOTION.loose.tuft, part: tuft, x: 0, y: 0, vx: 0, vy: 0 },
  ];
  const was = { x: 0, y: 0 };
  // El mareo: cuánto y por dónde va la vuelta.
  let daze = 0;
  let whirl = 0;
  // La velocidad del giro a mano (rad/s) en cada eje: con ella sigue girando
  // al soltarla. `coasting` es ese rato, antes de que el muelle la recoja.
  const spin = { x: 0, y: 0 };
  let coasting = false;
  // El puntero está encima de la cabeza.
  let over = false;
  // La entrada: desde cuándo (ms), o -1 si no hay. Hasta que despierta
  // (`roused`) no sigue al puntero: lo mira al despertar, allí donde esté
  // (`seen`, que se apunta desde antes de que exista la cabeza).
  let enterAt = -1;
  let roused = false;
  // Lo que suma el microgesto en curso: mirada, giro, ladeo y cejas.
  const idle = { gx: 0, gy: 0, sway: 0, lean: 0, brow: 0 };
  const base = { lid: 0, brow: 0 };
  let mood = MOOD.neutral;
  let asleep = false;
  // Hay texto seleccionado en la página: la cara neutra pasa a ser la
  // concentrada. Las demás expresiones mandan mientras duran y vuelven a ella.
  let reading = false;
  // La cara del botón de la portada sobre el que está el puntero o el foco
  // (ver `AIM`), o `null`. Va antes que la concentrada.
  let aim = null;
  const gaze = { x: 0, y: 0 };
  let dragging = false;
  // Pulsada y quieta: desde cuándo (ms), o -1 si no lo está.
  let heldAt = -1;
  let frame = 0;
  let last = 0;
  let visible = true;
  // Hasta que los programas están compilados no se pinta nada: un `render`
  // antes de tiempo los compilaría en el hilo principal, que es el parón que
  // se evita (ver el final de `start`).
  let ready = false;
  let blinkAt = -1;
  let blinked = 0;
  // El gesto en curso: cuál y desde cuándo (ms).
  let gesture = null;
  let winkAt = -1;

  const draw = t => {
    frame = 0;
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
    last = t;
    let moving = dragging;
    const face = mood !== MOOD.neutral ? mood : aim || (reading ? MOOD.focused : mood);
    // El ritmo de la cara manda en todo lo que no son los ojos.
    const k = 1 - Math.exp(-dt * 7 * face.pace);
    const ke = 1 - Math.exp(-dt * 14);
    want.lid = base.lid + face.lid;
    want.brow = clamp(base.brow + face.brow + idle.brow, -1, 1);
    want.sway = idle.sway;
    want.lean = idle.lean;
    want.skew = face.skew;
    want.nod = face.nod;
    want.tilt = face.tilt;
    want.low = face.low;
    for (const key of ['yaw', 'pitch', 'lid', 'low', 'brow', 'skew', 'nod', 'tilt', 'bow', 'sway', 'lean', 'lx', 'ly', 'push', 'squash']) {
      const d = want[key] - now[key];
      const spring = springs[SPRUNG[key]];
      if (!spring) {
        now[key] += d * k;
        if (Math.abs(d) > 0.0006) moving = true;
        continue;
      }
      const w = spring[0] * face.pace;
      vel[key] += (w * w * d - 2 * spring[1] * w * vel[key]) * dt;
      now[key] += vel[key] * dt;
      if (Math.abs(d) > 0.0006 || Math.abs(vel[key]) > 0.004) moving = true;
      else {
        now[key] = want[key];
        vel[key] = 0;
      }
    }
    // El giro a mano. Cogida, va donde la llevan; suelta, primero sigue con
    // la velocidad que llevaba y luego un muelle la devuelve al frente.
    if (dragging) {
      now.drag = want.drag;
      now.tip = want.tip;
    } else {
      if (coasting) {
        now.drag += spin.x * dt;
        spin.x *= Math.exp(-dt * SPIN.drag);
        if (Math.abs(spin.x) < SPIN.slow) {
          coasting = false;
          // La vuelta más corta: pasada media vuelta, la termina.
          now.drag = ((((now.drag + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
        }
      } else {
        spin.x += (-SPIN.pull * now.drag - SPIN.damp * spin.x) * dt;
        now.drag += spin.x * dt;
      }
      spin.y += (-SPIN.pull * now.tip - SPIN.damp * spin.y) * dt;
      now.tip += spin.y * dt;
      if (coasting || Math.abs(now.drag) + Math.abs(now.tip) > 0.0006 || Math.abs(spin.x) + Math.abs(spin.y) > 0.004) moving = true;
      else now.drag = now.tip = spin.x = spin.y = 0;
    }
    const loose = dragging || coasting;
    // Los ojos ponen lo que le falta a la cabeza para llegar a la mirada, hasta
    // donde dan de sí.
    // Mientras se la gira a mano mira al frente: la mirada no persigue nada.
    const ex = loose || asleep ? 0 : clamp((gaze.x - (REST_YAW + now.yaw + now.drag)) * 0.85, -LIMIT.eye[0], LIMIT.eye[0]) + idle.gx;
    const ey = loose || asleep ? 0 : clamp(gaze.y - now.pitch + now.bow * (BOW.eyes / BOW.head), -LIMIT.eye[1], LIMIT.eye[1]) + idle.gy;
    if (Math.abs(ex - now.ex) + Math.abs(ey - now.ey) > 0.0006) moving = true;
    now.ex += (ex - now.ex) * ke;
    now.ey += (ey - now.ey) * ke;
    // Mareada (ver MOTION.daze). Entra y sale poco a poco.
    daze += ((mood === MOOD.dizzy ? 1 : 0) - daze) * (1 - Math.exp(-dt * 4));
    if (mood === MOOD.dizzy || daze > 0.004) {
      whirl += dt * MOTION.daze.rate;
      moving = true;
    } else daze = 0;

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
        const q = p < MOTION.blink ? p / MOTION.blink : 1 + (p - MOTION.blink) / (1 - MOTION.blink);
        shut = Math.sin((Math.PI / 2) * q) ** 2;
        moving = true;
      }
    }
    // El párpado acompaña a la mirada: baja al mirar abajo. Hacia arriba casi
    // no sube: se metía bajo la ceja y se llevaba las pestañas con él.
    const lid = now.lid + now.ey * (now.ey > 0 ? 0.7 : 0.15);
    const angle = lid + (FACE.blink - lid) * shut;
    // El guiño: un solo ojo —el más cercano a la cámara en la pose de reposo—,
    // que cierra rápido, aguanta y abre.
    let winked = 0;
    if (winkAt >= 0) {
      const p = (t - winkAt) / 1000 / GESTURE.wink.time;
      if (p >= 1) winkAt = -1;
      else {
        const { lead, back } = GESTURE.wink;
        winked = p < lead ? -back * Math.sin((Math.PI * p) / lead) : Math.min(1, Math.sin((Math.PI * (p - lead)) / (1 - lead)) * 1.6);
        moving = true;
      }
    }

    let nodded = 0;
    let shaken = 0;
    if (gesture) {
      const p = (t - gesture.at) / 1000 / GESTURE[gesture.kind].time;
      if (p >= 1) gesture = null;
      else {
        // Primero el impulso, hacia el lado contrario; luego el gesto.
        const { lead, back, size } = GESTURE[gesture.kind];
        const q = (p - lead) / (1 - lead);
        if (p < lead) {
          const wind = -back * size * Math.sin((Math.PI * p) / lead);
          if (gesture.kind === 'nod') nodded = wind;
          else shaken = wind;
        } else if (gesture.kind === 'nod') nodded = Math.sin(Math.PI * q) ** 2 * size;
        else shaken = Math.sin(q * Math.PI * 5) * (1 - q) * size;
        moving = true;
      }
    }

    // La entrada: quieta mientras dura el relevo y luego se yergue hacia
    // quien mira, con un rebote que se apaga (ver ENTER).
    let turnIn = 0;
    let liftIn = 0;
    let backIn = 0;
    if (enterAt >= 0) {
      const p = (t - enterAt) / 1000 / ENTER.time;
      if (p >= 1) enterAt = -1;
      else {
        if (p > 0) {
          // Sube pronto, se pasa una vez por debajo y se asienta en cero.
          const rise = Math.exp(-4 * p) * Math.sin(p * Math.PI * 2.5) * (1 - p) * 2.2;
          turnIn = -rise * ENTER.turn;
          liftIn = -rise * ENTER.lift;
          backIn = rise * ENTER.near;
        }
        moving = true;
      }
    }

    const wink = Math.max(0, winked);
    want.push = asleep ? 0 : (over ? PUSH.near : 0) + (face === MOOD.focused ? PUSH.read : 0) + now.cross * PUSH.press + wink * GESTURE.wink.near;
    pose.position.z = depth + now.push + backIn;
    // Se aplasta al asentir y al girar deprisa, y se estira con la cara.
    want.squash = face.stretch - Math.max(0, nodded) * GESTURE.nod.squash - (loose ? clamp(Math.abs(spin.x) / SPIN.max, 0, 1) * MOTION.squash.spin : 0);
    const tall = 1 + clamp(now.squash, -MOTION.squash.max, MOTION.squash.max);
    const wide = 1 / Math.sqrt(tall);
    neck.scale.set(wide, tall, wide);
    const [kx, ky, kz] = key.userData.at;
    key.position.set(kx + now.lx * LAMP.x, ky - now.ly * LAMP.y, kz);

    // El giro va en arco (ver MOTION.arc), según lo deprisa que se vuelve.
    const turning = vel.yaw + vel.sway;
    const dip = Math.min(MOTION.arc.max, Math.abs(turning) * MOTION.arc.dip);
    const roll = clamp(turning * MOTION.arc.roll, -MOTION.arc.max, MOTION.arc.max);
    const round = whirl * 0.5;
    const rx = now.pitch + now.nod + now.bow + nodded + now.tip + liftIn + dip + Math.sin(round) * MOTION.daze.head[1] * daze;
    const ry = now.yaw + now.drag + now.sway + shaken + turnIn - wink * GESTURE.wink.turn + Math.cos(round) * MOTION.daze.head[0] * daze;
    neck.rotation.set(rx, ry, now.tilt + now.lean + roll);
    // Lo suelto persigue a la cabeza: se retrasa cuando arranca y se pasa
    // cuando para. Solo las aceleraciones: a velocidad constante va con ella.
    // Un salto de más de media vuelta es la cuenta del giro, no un movimiento.
    if (Math.abs(ry - was.y) > 1) for (const p of trail) p.y += ry - was.y;
    const hx = (rx - was.x) / dt;
    const hy = Math.abs(ry - was.y) > 1 ? 0 : (ry - was.y) / dt;
    was.x = rx;
    was.y = ry;
    for (const p of trail) {
      const [w, z] = p.spring;
      p.vx += (w * w * (rx - p.x) - 2 * z * w * (p.vx - hx)) * dt;
      p.vy += (w * w * (ry - p.y) - 2 * z * w * (p.vy - hy)) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      // El muelle no se aleja de la cabeza más de lo que da de sí la pieza.
      p.x = rx + clamp(p.x - rx, -1, 1);
      p.y = ry + clamp(p.y - ry, -1, 1);
      const qx = p.max * Math.tanh(((p.x - rx) * p.gain) / p.max);
      const qy = p.max * Math.tanh(((p.y - ry) * p.gain) / p.max);
      if (Math.abs(qx) + Math.abs(qy) > 0.0006 || Math.abs(p.vx - hx) + Math.abs(p.vy - hy) > 0.01) moving = true;
      // Las gafas, sobre las patillas. El tupé, que está sobre el eje del
      // giro, se va de lado en vez de girar.
      if (p.part === specs) p.part.outer.rotation.set(qx, qy, 0);
      else p.part.outer.rotation.set(qx, 0, -qy);
    }
    for (const e of eyes) {
      const side = now.ex * (now.ex * e.out < 0 ? LIMIT.eye[2] : 1);
      e.outer.rotation.set(
        now.ey + now.cross * CROSS.down + Math.sin(whirl) * MOTION.daze.eyes[1] * daze,
        side - e.out * now.cross * CROSS.turn + e.out * Math.cos(whirl) * MOTION.daze.eyes[0] * daze,
        0,
      );
    }
    for (const l of lids) l.outer.quaternion.setFromAxisAngle(l.axis, l.side === 'R' ? angle + (FACE.blink - angle) * winked : angle);
    // El de abajo sube con la expresión, un poco en cada parpadeo y más en el
    // ojo que guiña. Con la mirada baja se retira, para no tapar la pupila.
    for (const l of lows) {
      const up = Math.max(0, now.low - Math.max(0, now.ey) * 0.5) + LID.low.blink * shut + (l.side === 'R' ? LID.low.wink * winked : 0);
      l.outer.quaternion.setFromAxisAngle(l.axis, -up);
    }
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
    if (ready && !frame && visible) {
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

  const act = kind => {
    gesture = { kind, at: performance.now() };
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
    // El susto es un respingo: se echa atrás y se estira antes de asentarse.
    if (name === 'startled' && mood !== MOOD.startled) {
      vel.push -= MOTION.jolt.back;
      vel.squash += MOTION.jolt.up;
    }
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
  // Mientras espera, microgestos: uno cada pocos segundos, elegido al azar, y
  // quieta entre medias. Se cortan con cualquier interacción y al dormirse.
  let fidget = 0;
  let settle = 0;
  const title = stage.closest('.org-cover')?.querySelector('h1');
  const between = ([a, b]) => a + Math.random() * (b - a);
  const still = () => {
    clearTimeout(settle);
    idle.gx = idle.gy = idle.sway = idle.lean = idle.brow = 0;
    wake();
  };
  const fidgets = [
    () => blink(),
    () => blink(),
    // Dos parpadeos seguidos.
    () => {
      blink();
      settle = setTimeout(() => {
        blinked = 0;
        blink();
      }, 320);
    },
    // Una mirada de reojo, a un lado o hacia abajo, y vuelve. Parte de ellas
    // van al titular, a su izquierda, con un amago de giro: señala al texto.
    () => {
      const read = title && Math.random() < REACT.read.odds;
      if (read) {
        const r = stage.getBoundingClientRect();
        const t = title.getBoundingClientRect();
        const dy = (t.top + t.height / 2 - (r.top + r.height * 0.42)) / (window.innerHeight / 2);
        idle.gx = -FIDGET.eyes;
        idle.gy = clamp(dy * 0.5, -FIDGET.eyes, FIDGET.eyes);
        idle.sway = -FIDGET.yaw;
      } else {
        idle.gx = (Math.random() < 0.5 ? -1 : 1) * FIDGET.eyes;
        idle.gy = (Math.random() - 0.3) * FIDGET.eyes;
      }
      settle = setTimeout(still, between(FIDGET.hold) * (read ? REACT.read.hold : 1));
    },
    // Recoloca la cabeza: un giro y un ladeo mínimos, con parpadeo.
    () => {
      idle.sway = (Math.random() - 0.5) * 2 * FIDGET.yaw;
      idle.lean = (Math.random() - 0.5) * 2 * FIDGET.tilt;
      blink();
      settle = setTimeout(still, between(FIDGET.hold) * 2);
    },
    // Levanta las cejas un momento.
    () => {
      idle.brow = FIDGET.brow;
      settle = setTimeout(still, between(FIDGET.hold) * 0.6);
    },
  ];
  const twitch = () => {
    if (asleep || !visible) return;
    if (!dragging && !gesture) {
      // Adormilada o concentrada solo parpadea.
      const list = mood === MOOD.drowsy || reading || aim ? fidgets.slice(0, 2) : mood === MOOD.neutral ? fidgets : [];
      if (list.length) {
        still();
        list[Math.floor(Math.random() * list.length)]();
        wake();
      }
    }
    fidget = setTimeout(twitch, between(FIDGET.every));
  };

  const stir = () => {
    clearTimeout(doze);
    clearTimeout(nap);
    clearTimeout(fidget);
    if (idle.gx || idle.gy || idle.sway || idle.lean || idle.brow) still();
    tide.awake = true;
    tide.nudge();
    if (asleep) {
      asleep = false;
      wokeAt = performance.now();
      quiet();
      feel('startled', 700);
      blinked = 0;
    } else if (mood === MOOD.drowsy) feel('neutral');
    if (!visible) return;
    fidget = setTimeout(twitch, between(FIDGET.every));
    // Mientras la tienen cogida no se duerme; al soltarla se vuelve a contar.
    doze = setTimeout(() => dragging || feel('drowsy'), IDLE.drowsy * 1000);
    nap = setTimeout(() => {
      if (dragging) return;
      asleep = true;
      tide.awake = false;
      feel('asleep');
      say('asleep', 0);
    }, IDLE.asleep * 1000);
  };
  for (const type of ['pointermove', 'pointerdown', 'keydown', 'scroll']) window.addEventListener(type, stir, { passive: true });

  // Mirar al puntero. La cabeza gira hacia él y los ojos llegan antes y algo
  // más lejos, como en una mirada de verdad. Un cambio brusco de mirada trae
  // un parpadeo; mirar arriba levanta las cejas.
  let away = true;
  // Hasta cuándo (ms) sostiene una mirada propia sin seguir al puntero.
  let fixed = 0;
  const look = (e, own) => {
    if (!roused) {
      seen = { clientX: e.clientX, clientY: e.clientY };
      return;
    }
    if (dragging || (!own && performance.now() < fixed)) return;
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
    want.lx = clamp(dx, -1, 1);
    want.ly = clamp(dy, -1, 1);
    over = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) < r.width * 0.42;
    wake();
  };
  const rest = () => {
    seen = null;
    if (dragging) return;
    away = true;
    over = false;
    gaze.x = gaze.y = 0;
    want.yaw = want.pitch = base.brow = want.lx = want.ly = 0;
    wake();
  };
  window.addEventListener('pointermove', look, { passive: true });
  document.documentElement.addEventListener('pointerleave', rest, { passive: true });

  // Los botones de la portada: cada uno tiene su cara, que dura mientras el
  // puntero o el foco están en él, y un gesto que se hace una vez al llegar y
  // no se repite hasta pasados unos segundos. «Selected work» es el único que
  // señala hacia el trabajo: cejas arriba y asiente. «About me» va de ella:
  // cómplice, guiña un ojo.
  const AIM = [
    { el: '.atom-cta', face: MOOD.keen, once: () => act('nod') },
    {
      el: '.atom-text-link',
      face: MOOD.coy,
      once: () => {
        winkAt = performance.now();
        wake();
      },
    },
  ];
  const actions = stage.closest('.org-cover')?.querySelector('.org-cover__actions');
  for (const { el, face, once } of AIM) {
    const button = actions?.querySelector(el);
    if (!button) continue;
    let done = -1e9;
    const enter = () => {
      if (dragging) return;
      aim = face;
      const t = performance.now();
      // Dormida, primero el respingo de despertarse; la cara llega después.
      if (!asleep && t - done > 4000) {
        done = t;
        once();
      }
      wake();
    };
    const leave = () => {
      if (aim !== face) return;
      aim = null;
      wake();
    };
    button.addEventListener('pointerenter', enter, { passive: true });
    button.addEventListener('pointerleave', leave, { passive: true });
    button.addEventListener('focus', () => {
      if (!button.matches(':focus-visible')) return;
      stir();
      const r = button.getBoundingClientRect();
      look({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 });
      enter();
    });
    button.addEventListener('blur', () => {
      leave();
      rest();
    });
  }

  // Selección de texto: mientras la haya, se concentra (ver MOOD.focused) y
  // mira al extremo que se mueve, el que lleva el puntero o el teclado. Al
  // deshacerse, parpadea y vuelve a la cara de antes.
  const select = () => {
    const sel = document.getSelection();
    const on = !!sel && !sel.isCollapsed && sel.rangeCount > 0 && sel.toString().trim() !== '';
    if (on) {
      let r = null;
      try {
        const tip = document.createRange();
        tip.setStart(sel.focusNode, sel.focusOffset);
        r = tip.getBoundingClientRect();
        if (!r.width && !r.height && !r.top && !r.left) r = sel.getRangeAt(0).getBoundingClientRect();
      } catch {}
      if (on !== reading) stir();
      if (r && (r.width || r.height || r.top || r.left) && !asleep) look({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 });
    }
    if (on === reading) return;
    reading = on;
    if (!on) blink();
    wake();
  };
  document.addEventListener('selectionchange', select, { passive: true });
  select();

  // Al volver a la pestaña, tras un rato fuera, saluda: cejas arriba y un
  // parpadeo. Dormida ya se lleva el respingo de despertarse.
  let leftAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      leftAt = performance.now();
      return;
    }
    if (performance.now() - leftAt < REACT.back || dragging) return;
    const slept = asleep;
    stir();
    if (slept) return;
    feel('keen', 900);
    blinked = 0;
    blink();
  });

  // LAIYA: al abrirse mira al orbe con una ceja levantada y le sostiene la
  // mirada un momento; al cerrarse vuelve al frente. Se entera por la clase
  // que LAIYA pone en `<html>`, sin que ninguna de las dos sepa de la otra.
  const root = document.documentElement;
  let chatting = root.classList.contains('syx-laiya-open');
  new MutationObserver(() => {
    const open = root.classList.contains('syx-laiya-open');
    if (open === chatting) return;
    chatting = open;
    if (dragging) return;
    stir();
    if (open) {
      fixed = performance.now() + REACT.orb.hold;
      look({ clientX: window.innerWidth * REACT.orb.x, clientY: window.innerHeight * REACT.orb.y }, true);
      feel('sceptical', REACT.orb.hold);
    } else {
      fixed = 0;
      rest();
      blink();
    }
  }).observe(root, { attributes: true, attributeFilter: ['class'] });

  // Al irse la portada de pantalla agacha la cabeza y baja la mirada, hacia
  // donde va quien lee. Vuelve a su sitio al volver arriba.
  const bow = () => {
    const h = stage.getBoundingClientRect().height || 1;
    // Pronto: con un tercio del escenario recorrido ya está agachada del todo,
    // antes de que la cabecera fija le tape los ojos.
    want.bow = clamp(window.scrollY / (h * 0.3), 0, 1) * BOW.head;
    wake();
  };
  window.addEventListener('scroll', bow, { passive: true });
  bow();

  // Arrastrar para girarla. Al soltar vuelve sola y dice algo, según lo que
  // le hayan hecho: un toque, un giro, una vuelta entera o varias.
  let grabX = 0;
  let grabY = 0;
  let movedAt = 0;
  let turned = 0;
  let pokes = [];
  canvas.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    dragging = true;
    turned = 0;
    heldAt = performance.now();
    coasting = false;
    spin.x = spin.y = 0;
    want.drag = now.drag;
    want.tip = now.tip;
    grabX = e.clientX - now.drag * SPIN.px[0];
    grabY = e.clientY - now.tip * SPIN.px[1];
    movedAt = performance.now();
    canvas.setPointerCapture(e.pointerId);
    stage.dataset.grab = '';
    quiet();
    // Cogida por sorpresa: ojos abiertos y cejas arriba mientras dure.
    feel('startled');
    wake();
  });
  canvas.addEventListener('pointermove', e => {
    if (!dragging) return;
    const drag = (e.clientX - grabX) / SPIN.px[0];
    // La inclinación tiene tope, y llega a él frenando, no de golpe.
    const tip = SPIN.tip * Math.tanh((e.clientY - grabY) / SPIN.px[1] / SPIN.tip);
    const t = performance.now();
    const dt = Math.max(0.008, (t - movedAt) / 1000);
    spin.x += ((drag - want.drag) / dt - spin.x) * 0.5;
    spin.y += ((tip - want.tip) / dt - spin.y) * 0.5;
    movedAt = t;
    want.drag = drag;
    want.tip = tip;
    turned = Math.max(turned, Math.abs(want.drag), Math.abs(want.tip) * 2);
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
    const t = performance.now();
    // Soltada en parado no lleva impulso; lanzada, sigue girando y lo que le
    // queda por girar cuenta para el mareo.
    if (t - movedAt > 90) spin.x = spin.y = 0;
    spin.x = clamp(spin.x, -SPIN.max, SPIN.max);
    spin.y = clamp(spin.y, -4, 4);
    coasting = Math.abs(spin.x) > SPIN.slow;
    if (coasting) turned += Math.abs(spin.x) / SPIN.drag;
    else now.drag = ((((now.drag + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;
    want.drag = want.tip = 0;
    blink();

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
      // Dos toques seguidos son un doble clic: guiña.
      // Solo el segundo: quien sigue pinchando deprisa acaba hartándola igual.
      if (pokes.length === 1 && t - pokes[0] < 400) {
        pokes.push(t);
        winkAt = t;
        feel('wink', 1100);
        return;
      }
      pokes.push(t);
      const fed = pokes.length >= 4;
      if (fed) pokes = [];
      feel(fed ? 'annoyed' : 'sceptical', fed ? 2800 : 2000);
      say(fed ? 'annoyed' : 'poke');
      // Harta, dice que no con la cabeza.
      if (fed) act('shake');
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
  // Los materiales de la cabeza son los caros: compilados dentro de `render`
  // paraban la página más de medio segundo. Así se compilan en paralelo y el
  // primer fotograma ya los encuentra hechos.
  await renderer.compileAsync(scene, camera);
  await breathe();
  ready = true;
  // Los ojos, ya donde los deja el reposo —mirando a cámara, como en el
  // render—: si no, el primer fotograma los pintaba de frente y resbalaban a
  // su sitio a la vista, en pleno relevo.
  now.ex = clamp(-REST_YAW * 0.85, -LIMIT.eye[0], LIMIT.eye[0]);
  // Y los párpados, en la cara de reposo, que es la de la imagen fija.
  now.lid = MOOD.neutral.lid;
  now.low = MOOD.neutral.low;
  last = performance.now();
  draw(last);
  // Un fotograma pintado antes de enseñarla: el relevo con la imagen no
  // parpadea.
  requestAnimationFrame(() => {
    stage.dataset.live = '';
    // La trama llega con la cabeza y no antes: la imagen fija lleva su fondo
    // dentro y la tapaba por el centro, y solo asomaba un cerco de puntos.
    // La entrada solo con la portada a la vista y arriba del todo. Si no,
    // la cabeza y la trama están sin más cuando se llegue a ellas.
    const enter = visible && window.scrollY < 40;
    const hold = enter ? ENTER.hold * 1000 : 0;
    field(hold);
    const rouse = () => {
      roused = true;
      window.removeEventListener('pointermove', note);
      if (seen) look(seen);
    };
    if (!enter) {
      rouse();
      return;
    }
    enterAt = performance.now() + hold;
    wake();
    setTimeout(() => {
      rouse();
      blinked = 0;
      blink();
      feel('keen', 700);
    }, hold);
  });
}

if (can()) {
  window.addEventListener('pointermove', note, { passive: true });
  const go = () =>
    (window.requestIdleCallback || setTimeout)(
      () => start().catch(() => {}),
      { timeout: 2000 },
    );
  if (document.readyState === 'complete') go();
  else window.addEventListener('load', go, { once: true });
}
