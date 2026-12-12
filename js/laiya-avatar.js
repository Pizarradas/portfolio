/* LAIYA — el enjambre.
 *
 * El orbe ya no es una esfera sólida: es un enjambre de partículas que se
 * une, se divide y cambia de forma según lo que está haciendo. Módulo ES que
 * se carga al abrir la capa, con el build recortado de Three
 * (`js/vendor/three.laiya.min.js`, `npm run vendor:three`).
 *
 * La forma dice la operación:
 *
 *   sphere   reposo — un cuerpo entero, respira
 *   cloud    pensar — se deshace en una nube que gira…
 *   split    …y se divide en tres núcleos que se buscan y vuelven a unirse
 *   ring     escuchar — un anillo que late con la voz
 *   cube     sistemas — 42DS, tokens, design systems
 *   grid     estructura — el stack, la retícula
 *   helix    tiempo — la trayectoria
 *   line     una sola dirección — el contacto
 *   torus    proceso — un caso contado de principio a fin
 *   network  IA — nodos y conexiones
 *   octa     evidencia — un dato, una medida
 *
 * Entre forma y forma el enjambre hace un solo gesto: se recoge, se suelta
 * por orden describiendo un arco y la figura nueva se dibuja del corazón al
 * contorno (MORPH). Se lee como algo que se reorganiza y no como un fundido. Los hilos
 * que las unen aparecen cuando la forma es estructura y se rompen cuando se
 * divide.
 *
 * En reposo es un semitono en el azul de la marca sobre el papel de la
 * página —la trama de la portada, del revés—, con unas pocas partículas en
 * tinta que hacen de sello. Solo tres estados cambian el color —cian cuando
 * escucha, violeta cuando piensa, gris lila cuando no lo sabe—: la única
 * excepción a la paleta única (BRAND.md §4), acotada a este enjambre. Los
 * demás ánimos se quedan en el azul y se dicen con el movimiento: la
 * emoción con color y cara es cosa del retrato de la portada.
 *
 * La forma dice qué hace; el ánimo, cómo está (MOODS). Cada ánimo es un
 * puñado de parámetros que el cuerpo persigue poco a poco: dónde cae en la
 * rampa de azules, cuánto gris, cuánto caos entre partículas, cómo respira,
 * cuánto centellea, cuánto brilla, si tiembla, si gira deprisa, si se le
 * caen los hombros. Tranquila respira despacio; pensando se agita y gira;
 * contenta centellea y da saltitos; orgullosa de una cifra se queda quieta y
 * nítida; sin saber se apaga a gris y se hunde; con «rompe la web» se vuelve
 * traviesa; si nadie le hace caso, se
 * duerme —y se despierta con un respingo—.
 *
 * Con `prefers-reduced-motion` no hay bucle: se pinta la forma y se para; el
 * ánimo solo cambia el color. En reposo el bucle se detiene a los 5 s (WCAG
 * 2.2.2): antes de pararse se queda dormida, así lo último que se ve es una
 * pose y no un movimiento cortado.
 */
import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  BufferGeometry,
  BufferAttribute,
  ShaderMaterial,
  Points,
  LineSegments,
  Group,
  Color,
  AdditiveBlending,
  NormalBlending,
} from './vendor/three.laiya.min.js';

// Los shaders escriben el color tal cual: los tokens ya están en sRGB.
// Antes se apagaba `ColorManagement` entero, pero ese ajuste es de todo el
// módulo de Three, compartido con la cabeza de la portada: si LAIYA se abría
// mientras la cabeza cargaba, sus luces se creaban sin pasar a lineal y la
// cara salía con otra luz. Ahora solo los colores del orbe se devuelven a
// sRGB (`readColor`), con el mismo resultado que antes.

const N = 2600;
const TAU = Math.PI * 2;

/* ---------------------------------------------------------------- formas */

const rand = (() => {
  let s = 7;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
})();

function shapes() {
  const out = {};
  const make = fn => {
    const a = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const p = fn(i, i / N);
      a[i * 3] = p[0];
      a[i * 3 + 1] = p[1];
      a[i * 3 + 2] = p[2];
    }
    return a;
  };

  // Fibonacci: reparto uniforme, y en orden de espiral, así los vecinos de
  // índice son vecinos en la superficie y los hilos dibujan meridianos.
  const fib = (i, r = 1) => {
    const y = 1 - (i / (N - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const th = i * Math.PI * (3 - Math.sqrt(5));
    return [Math.cos(th) * rad * r, y * r, Math.sin(th) * rad * r];
  };

  out.sphere = make(i => fib(i, 0.95));

  out.cloud = make(() => {
    const u = rand(), v = rand(), w = Math.cbrt(rand());
    const th = u * TAU, ph = Math.acos(2 * v - 1);
    const r = 1.35 * w;
    return [r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th)];
  });

  // Tres núcleos: el enjambre que se divide para analizar.
  out.split = make(i => {
    const k = i % 3;
    const c = [Math.cos((k / 3) * TAU + 0.5) * 0.78, Math.sin((k / 3) * TAU + 0.5) * 0.78, 0];
    const p = fib(Math.floor(i / 3) * 3, 0.36);
    return [c[0] + p[0], c[1] + p[1], c[2] + p[2]];
  });

  out.ring = make((i, t) => {
    const a = t * TAU * 1;
    const band = (i % 7) / 7 - 0.5;
    return [Math.cos(a) * (1 + band * 0.12), Math.sin(a) * (1 + band * 0.12), band * 0.08];
  });

  // Cubo: la mitad de las partículas en las aristas (la estructura), el
  // resto en las caras.
  out.cube = make(i => {
    const s = 0.72;
    if (i % 2 === 0) {
      const e = Math.floor(rand() * 12);
      const t = rand() * 2 - 1;
      const edges = [
        [t, -1, -1], [t, 1, -1], [t, -1, 1], [t, 1, 1],
        [-1, t, -1], [1, t, -1], [-1, t, 1], [1, t, 1],
        [-1, -1, t], [1, -1, t], [-1, 1, t], [1, 1, t],
      ];
      return edges[e].map(v => v * s);
    }
    const f = Math.floor(rand() * 6), u = rand() * 2 - 1, v = rand() * 2 - 1;
    const faces = [[1, u, v], [-1, u, v], [u, 1, v], [u, -1, v], [u, v, 1], [u, v, -1]];
    return faces[f].map(x => x * s);
  });

  // Retícula: un plano de 35 × 40 —filas en orden, así los hilos son líneas
  // de la cuadrícula— inclinado hacia el que mira.
  out.grid = make(i => {
    const cols = 35;
    const x = (i % cols) / (cols - 1) - 0.5;
    const z = Math.floor(i / cols) / (N / cols - 1) - 0.5;
    const yy = 0;
    const ang = 0.9;
    return [x * 2.1, yy * Math.cos(ang) - z * 1.9 * Math.sin(ang), yy * Math.sin(ang) + z * 1.9 * Math.cos(ang)];
  });

  // Doble hélice, con travesaños: el tiempo como estructura.
  out.helix = make((i, t) => {
    const strand = i % 3;
    const k = Math.floor(i / 3) / (N / 3);
    const a = k * TAU * 2.6;
    const y = (k - 0.5) * 2.2;
    if (strand === 2) {
      const f = rand() * 2 - 1;
      return [Math.cos(a) * 0.5 * f, y, Math.sin(a) * 0.5 * f];
    }
    const off = strand ? Math.PI : 0;
    return [Math.cos(a + off) * 0.5, y, Math.sin(a + off) * 0.5];
  });

  // Una línea, con una punta: una sola dirección.
  out.line = make((i, t) => {
    const x = (t - 0.5) * 2.4;
    const j = (rand() - 0.5) * 0.06;
    const head = t > 0.9 ? (t - 0.9) * 4 : 0;
    return [x, j + (i % 2 ? head : -head) * (1 - (t - 0.9) * 10) * 0.3, (rand() - 0.5) * 0.06];
  });

  out.torus = make((i, t) => {
    const u = t * TAU * 24, v = (i % 58) / 58 * TAU;
    const R = 0.72, r = 0.26;
    return [(R + r * Math.cos(v)) * Math.cos(u / 24 * 1), r * Math.sin(v), (R + r * Math.cos(v)) * Math.sin(u / 24)];
  });

  // Red: un grafo de frente —un nodo central, ocho alrededor y los enlaces
  // entre ellos—. Era una maraña de 14 nodos sobre una esfera que giraba:
  // con los enlaces cruzándose en profundidad no se leía en ningún ángulo.
  // Plana e irregular se distingue de `neural`, que va por capas.
  {
    const NODES = [[0, 0.05], [-0.75, 0.6], [0.7, 0.7], [1.05, -0.1], [0.45, -0.78], [-0.5, -0.72], [-1.08, -0.12], [0.08, 0.98], [-0.22, -0.42]];
    const LINKS = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 6], [0, 8], [1, 7], [2, 7], [3, 4], [5, 8], [6, 1], [6, 5], [2, 3]];
    out.network = make(i => {
      if (i % 5 < 2) {
        const k = Math.floor(rand() * NODES.length);
        const p = fib(i, k === 0 ? 0.17 : 0.1);
        return [NODES[k][0] + p[0], NODES[k][1] + p[1], p[2] * 0.3];
      }
      const l = LINKS[Math.floor(rand() * LINKS.length)];
      const a = NODES[l[0]], b = NODES[l[1]];
      const t = rand();
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (rand() - 0.5) * 0.04];
    });
  }


  /* ------------------------------------------------- formas temáticas */
  // Cada cosa que LAIYA señala tiene su forma. No son iconos: son objetos
  // hechos de las mismas partículas, así el cambio de uno a otro se ve.

  // Puntos sobre las caras de una caja centrada en c con medio-lado h.
  const boxPoint = (c, h) => {
    const f = Math.floor(rand() * 6), u = rand() * 2 - 1, v = rand() * 2 - 1;
    const faces = [[1, u, v], [-1, u, v], [u, 1, v], [u, -1, v], [u, v, 1], [u, v, -1]];
    const p = faces[f];
    return [c[0] + p[0] * h[0], c[1] + p[1] * h[1], c[2] + p[2] * h[2]];
  };
  const along = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

  // SPORT: las cuatro barras de la investigación, a su altura real —86 %,
  // 40,86 %, 81,88 % y 100 %—. El enjambre se convierte en el dato.
  const BARS = [0.86, 0.4086, 0.8188, 1];
  out.bars = make(i => {
    const k = i % 4, hgt = BARS[k] * 1.7;
    return boxPoint([-0.84 + k * 0.56, -0.85 + hgt / 2, 0], [0.19, hgt / 2, 0.19]);
  });

  // Mundial: un balón de verdad. Icosaedro truncado (60 vértices, 90
  // aristas): las costuras llevan el 70 % de las partículas.
  {
    const phi = (1 + Math.sqrt(5)) / 2;
    const base = [[0, 1, 3 * phi], [1, 2 + phi, 2 * phi], [phi, 2, 2 * phi + 1]];
    const verts = [];
    for (const b of base)
      for (const sx of [1, -1]) for (const sy of [1, -1]) for (const sz of [1, -1]) {
        const v = [b[0] * sx, b[1] * sy, b[2] * sz];
        for (const p of [[0, 1, 2], [1, 2, 0], [2, 0, 1]]) {
          const w = [v[p[0]], v[p[1]], v[p[2]]];
          if (!verts.some(q => Math.hypot(q[0] - w[0], q[1] - w[1], q[2] - w[2]) < 1e-6)) verts.push(w);
        }
      }
    const edges = [];
    for (let a = 0; a < verts.length; a++)
      for (let b = a + 1; b < verts.length; b++)
        if (Math.abs(Math.hypot(verts[a][0] - verts[b][0], verts[a][1] - verts[b][1], verts[a][2] - verts[b][2]) - 2) < 1e-3) edges.push([verts[a], verts[b]]);
    const R = Math.hypot(...verts[0]);
    const norm = (p, r) => {
      const l = Math.hypot(p[0], p[1], p[2]) || 1;
      return [(p[0] / l) * r, (p[1] / l) * r, (p[2] / l) * r];
    };
    out.ball = make(i => {
      if (i % 10 < 7) {
        const e = edges[Math.floor(rand() * edges.length)];
        return norm(along(e[0], e[1], rand()), 1);
      }
      return fib(i, 0.98);
    });
    void R;
  }

  // ATLAS: un globo terráqueo — solo meridianos y paralelos, con el eje
  // inclinado 23°. Sin relleno y con menos líneas: con doce meridianos, siete
  // paralelos y una quinta parte de las partículas sueltas por la superficie
  // se confundía con el balón del Mundial.
  {
    const TILT = 0.41, ct = Math.cos(TILT), st = Math.sin(TILT);
    const lean = p => [(p[0] * ct - p[1] * st) * 0.98, (p[0] * st + p[1] * ct) * 0.98, p[2] * 0.98];
    out.globe = make(i => {
      const t = rand() * TAU;
      if (i % 2) {
        const m = Math.floor(rand() * 4) * (Math.PI / 4);
        return lean([Math.cos(t) * Math.cos(m), Math.sin(t), Math.cos(t) * Math.sin(m)]);
      }
      const lat = (Math.floor(rand() * 5) - 2) * (Math.PI / 6.5);
      return lean([Math.cos(lat) * Math.cos(t), Math.sin(lat), Math.cos(lat) * Math.sin(t)]);
    });
  }

  // Ilustraciones: un lápiz, de punta.
  out.pencil = make(() => {
    const along2 = rand();
    const ax = [-0.95, -0.95, 0], bx = [0.95, 0.95, 0];
    const len = Math.hypot(1.9, 1.9);
    const dir = [1.9 / len, 1.9 / len, 0];
    const n1 = [-dir[1], dir[0], 0], n2 = [0, 0, 1];
    const a = Math.floor(rand() * 6) * (Math.PI / 3) + rand() * 0.15;
    const tipStart = 0.18;
    const r = along2 < tipStart ? (along2 / tipStart) * 0.2 : 0.2;
    const c = along(ax, bx, along2);
    return [c[0] + (n1[0] * Math.cos(a) + n2[0] * Math.sin(a)) * r, c[1] + (n1[1] * Math.cos(a) + n2[1] * Math.sin(a)) * r, c[2] + (n1[2] * Math.cos(a) + n2[2] * Math.sin(a)) * r];
  });

  // Ubicación: el marcador de un mapa, de frente: la gota con su hueco. En
  // volumen —una bola sobre un cono— y girando se leía como un cucurucho; lo
  // que lo hace marcador es el agujero, y solo se ve de cara.
  {
    const CY = 0.4, R = 0.62, TIP = -1.05, HOLE = 0.25;
    const reach = Math.sqrt((CY - TIP) ** 2 - R * R), half = Math.asin(R / (CY - TIP));
    out.pin = make(i => {
      if (i % 8 === 0) {
        const a = rand() * TAU;
        return [Math.cos(a) * HOLE, CY + Math.sin(a) * HOLE, 0];
      }
      for (;;) {
        const x = (rand() * 2 - 1) * R, y = TIP + rand() * (CY + R - TIP);
        const d = Math.hypot(x, y - CY);
        if (d < HOLE) continue;
        const cone = Math.hypot(x, y - TIP) <= reach && Math.abs(Math.atan2(x, y - TIP)) <= half;
        if (d <= R || cone) return [x, y, (rand() - 0.5) * 0.05];
      }
    });
  }

  // Contacto: un sobre — la caja fina, la solapa en V y el borde.
  out.envelope = make(i => {
    const W = 1.15, H = 0.72;
    const k = i % 4;
    if (k === 0) return along([-W, H, 0.05], [0, -0.1, 0.05], rand());
    if (k === 1) return along([W, H, 0.05], [0, -0.1, 0.05], rand());
    return boxPoint([0, 0, 0], [W, H, 0.04]);
  });

  // CV: una hoja con renglones.
  out.page = make(i => {
    if (i % 3 === 0) return boxPoint([0, 0, 0], [0.72, 0.98, 0.02]);
    const line = Math.floor(rand() * 9);
    const w = line === 0 ? 0.7 : 0.55 + rand() * 0.4;
    return [-0.55 + rand() * w * 1.4 * 0.8, 0.72 - line * 0.18, 0.04];
  });

  // Formación: un birrete, dibujado en tres cuartos y quieto: el tablero en
  // rombo, el casquete debajo y la borla colgando de una esquina. En volumen
  // y girando, el tablero se veía de canto casi siempre y parecía una mesa.
  out.cap = make(i => {
    const k = i % 6;
    const z = (rand() - 0.5) * 0.05;
    if (k < 3) {
      const u = rand() * 2 - 1, v = rand() * 2 - 1;
      return [(u - v) * 0.55, 0.35 + (u + v) * 0.2, z];
    }
    if (k < 5) {
      const x = (rand() * 2 - 1) * 0.55;
      const top = -0.09 + Math.abs(x) * 0.3636;
      const bottom = -0.5 - 0.12 * (1 - (x / 0.55) ** 2);
      return [x, bottom + rand() * (top - bottom), z];
    }
    if (rand() < 0.6) return [0.82 + (rand() - 0.5) * 0.03, 0.26 - rand() * 0.62, z];
    const p = fib(i, 0.09);
    return [0.82 + p[0], -0.44 + p[1] * 1.4, p[2] * 0.3];
  });

  // IA: una red neuronal de tres capas, nodos y conexiones.
  {
    const layers = [4, 6, 4];
    const nodes = layers.map((n, l) => Array.from({ length: n }, (_, k) => [(l - 1) * 0.95, ((k + 0.5) / n - 0.5) * 1.9, 0]));
    out.neural = make(i => {
      if (i % 3 === 0) {
        const L = Math.floor(rand() * 3);
        const c = nodes[L][Math.floor(rand() * nodes[L].length)];
        const p = fib(i, 0.09);
        return [c[0] + p[0], c[1] + p[1], c[2] + p[2]];
      }
      const L = Math.floor(rand() * 2);
      const a = nodes[L][Math.floor(rand() * nodes[L].length)];
      const b = nodes[L + 1][Math.floor(rand() * nodes[L + 1].length)];
      return along(a, b, rand());
    });
  }

  // Trayectoria: una escalera que sube — la escala que no dejó de cambiar.
  out.stairs = make(() => {
    const k = Math.floor(rand() * 5);
    const h = 0.25 + k * 0.33;
    return boxPoint([-0.9 + k * 0.45, -0.95 + h / 2, 0], [0.2, h / 2, 0.3]);
  });

  // Proyectos y sistemas: capas apiladas — marcas distintas sobre un núcleo
  // común (42DS), o casos uno detrás de otro.
  out.stack = make(i => {
    const k = i % 4;
    return boxPoint([-0.24 + k * 0.16, -0.36 + k * 0.24, -0.3 + k * 0.2], [0.75, 0.02, 0.5]);
  });

  // Accesibilidad: la figura universal dentro de su círculo.
  out.access = make((i, t) => {
    const k = i % 5;
    if (k < 2) {
      const a = rand() * Math.PI * 2;
      return [Math.cos(a), Math.sin(a), (rand() - 0.5) * 0.05];
    }
    if (k === 2) {
      const p = fib(i, 0.14);
      return [p[0], p[1] + 0.58, p[2] * 0.3];
    }
    const segs = [[[-0.5, 0.28], [0.5, 0.28]], [[0, 0.32], [0, -0.15]], [[0, -0.15], [-0.32, -0.7]], [[0, -0.15], [0.32, -0.7]]];
    const s2 = segs[Math.floor(rand() * segs.length)];
    const p = along([s2[0][0], s2[0][1], 0], [s2[1][0], s2[1][1], 0], rand());
    return [p[0], p[1], (rand() - 0.5) * 0.06];
  });

  out.octa = make(() => {
    let x = rand() * 2 - 1, y = rand() * 2 - 1, z = rand() * 2 - 1;
    const s = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1;
    return [(x / s) * 1.05, (y / s) * 1.25, (z / s) * 1.05];
  });

  return out;
}

/* --------------------------------------------------------------- shaders */

const POINT_V = /* glsl */ `
attribute float aSeed;
attribute float aBright;
uniform float uSize;
uniform float uPixel;
uniform float uTime;
uniform float uSparkle;
uniform float uShine;
varying float vSeed;
varying float vBright;
varying float vFront;
varying float vTwinkle;
void main(){
  vSeed = aSeed;
  vBright = aBright;
  // Centelleo: cada partícula tiene su ritmo y solo destella un instante.
  vTwinkle = pow(max(0., sin(uTime * (2. + aSeed * 6.) + aSeed * 60.)), 24.) * uSparkle;
  vec4 mv = modelViewMatrix * vec4(position, 1.);
  // Profundidad: lo que está delante es más grande y más luminoso; lo de
  // detrás se apaga. Es lo que hace que una nube de puntos se lea como
  // volumen y no como un disco.
  vFront = clamp((7.4 + mv.z) / 2.4, 0., 1.);
  gl_PointSize = uSize * uPixel * (0.5 + aSeed * 0.8) * mix(0.55, 1.35, vFront) * (1. + vTwinkle * .6) * (.9 + uShine * .2) / -mv.z;
  gl_Position = projectionMatrix * mv;
}`;

const POINT_F = /* glsl */ `
uniform vec3 uDeep;
uniform vec3 uCore;
uniform vec3 uLight;
uniform vec3 uGlow;
uniform float uTint;
uniform float uFlare;
uniform float uDim;
uniform float uAlpha;
uniform float uRamp;
uniform float uGrey;
uniform float uShine;
uniform vec3 uMood;
uniform float uHue;
uniform float uInk;
varying float vSeed;
varying float vBright;
varying float vFront;
varying float vTwinkle;
void main(){
  float d = length(gl_PointCoord - .5);
  // Un núcleo nítido y un halo tenue: con solo el degradado, cada punto era
  // una mancha y las formas se leían borrosas. En tinta no hay halo y el
  // borde es seco: cada partícula es un punto de semitono, como los de la
  // trama de la portada, y la tinta no brilla.
  float disc = mix(smoothstep(.42, .26, d), smoothstep(.4, .34, d), uInk);
  float halo = smoothstep(.5, .0, d) * .3 * (.5 + uShine) * (1. - uInk);
  float a = max(disc, halo) * mix(.22, 1., vFront);
  // Cada partícula tiene su escalón en la rampa; el tinte sube todas hacia
  // la luz y el destello las lleva a blanco un instante.
  // El ánimo desplaza toda la rampa (uRamp); el centelleo sube a la luz.
  float k = clamp(.3 + vSeed * .6 + uTint * .4 + vBright * .5 + (uRamp - .5) * .7 + vTwinkle * .6, 0., 1.);
  vec3 col = k < .5 ? mix(uCore, uLight, k * 2.) : mix(uLight, uGlow, (k - .5) * 2.);
  // En tinta la rampa se queda entre el azul de marca y su tono tenue: es
  // un semitono azul sobre papel. La tinta del texto queda para las
  // partículas brillantes (el 6 %), que hacen de sello, y para el centelleo.
  vec3 inkCol = mix(mix(uCore, uLight, k * .45), uGlow, clamp(vBright * .9 + vTwinkle * .4, 0., 1.));
  col = mix(col, inkCol, uInk);
  // El tono del ánimo, con su propia rampa: hondo, el tono, y luz blanca.
  // Su escalón no lo mueve uRamp: si no, los ánimos claros (contenta,
  // orgullosa) se irían al blanco y perderían su tono.
  float km = clamp(.22 + vSeed * .5 + vBright * .4 + vTwinkle * .7, 0., 1.);
  vec3 mc = km < .5 ? mix(uMood * .35, uMood, km * 2.) : mix(uMood, uGlow, (km - .5) * 2.);
  col = mix(col, mc, uHue);
  // El destello: hacia la luz, o, en tinta, hacia el azul de marca entero
  // (sobre papel, destacar es cargar tinta, y el sello ya es oscuro).
  col = mix(col, mix(uGlow, uCore, uInk), uFlare * .7);
  // Al no saber: hacia el gris de la rampa neutra, menos luz.
  vec3 grey = vec3(dot(col, vec3(.299, .587, .114)));
  col = mix(col, grey * .75, max(uDim * .7, uGrey));
  gl_FragColor = vec4(col * a, a * uAlpha);
}`;

const LINE_V = /* glsl */ `
attribute float aAlpha;
varying float vAlpha;
void main(){
  vAlpha = aAlpha;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}`;

const LINE_F = /* glsl */ `
uniform vec3 uLineCol;
uniform float uLines;
varying float vAlpha;
void main(){
  float a = vAlpha * uLines;
  gl_FragColor = vec4(uLineCol * a, a);
}`;

/* ---------------------------------------------------------------- estado */

const STATES = {
  idle: { amp: 0.035, speed: 0.35, spin: 0.12, lines: 1 },
  listening: { amp: 0.05, speed: 1.1, spin: 0.25, lines: 0.4 },
  thinking: { amp: 0.06, speed: 1.6, spin: 0.9, lines: 0.15 },
  speaking: { amp: 0.04, speed: 0.8, spin: 0.2, lines: 0.8 },
};

// Cuánto hilo lleva cada forma: la estructura se ve; la nube no.
const LINE_WEIGHT = {
  sphere: 0.35, cloud: 0, split: 0.15, ring: 0.6, cube: 0.8, grid: 1, helix: 0.9, line: 0.7, torus: 0.5, network: 1, octa: 0.5,
  bars: 0.5, ball: 0.6, globe: 0.8, pencil: 0.5, pin: 0.4, envelope: 0.6, page: 0.7, cap: 0.4, neural: 0.9, stairs: 0.5, stack: 0.6, access: 0.5, spain: 0.6,
};
// Cómo se deshace una figura y se forma la siguiente. Se busca elegancia,
// no gag: un solo gesto que se lee de principio a fin.
//  · anticipación — antes de soltarse, el cuerpo se recoge (`gather`, durante
//    el primer `lead` del cambio): toma aire.
//  · puesta en escena y acción solapada — las partículas no salen al azar:
//    salen por orden (`spread` es la parte del cambio que ocupa el escalonado)
//    y llegan en ese mismo orden, así la figura nueva se dibuja del corazón
//    al contorno —o de abajo arriba, si es una cáscara— y lo último que se
//    cierra es el perfil.
//  · arcos — nadie viaja en línea recta: el enjambre entero describe un giro
//    (`swirl`, rad) y se abre en profundidad (`depth`) a mitad de camino, y
//    los dos vuelven a cero al llegar.
//  · entrada y salida lentas — cada partícula sale con decisión y frena
//    largo, sin el temblor que antes las agitaba a medio viaje.
//  · continuidad — al cerrarse la figura el cuerpo se expande un punto y
//    vuelve (`swell`, en `settle` s), sin rebote, y centellea apenas.
// `time` es lo que dura el cambio a una figura con nombre (s).
const MORPH = { time: 1.5, spread: 0.4, swirl: 0.5, depth: 0.22, gather: 0.05, lead: 0.2, swell: 0.025, settle: 0.7, glint: 0.25 };

// Las que tienen cara: se leen de frente y no deben girar.
const FLAT = new Set(['spain', 'envelope', 'page', 'access', 'grid', 'line', 'neural', 'stairs', 'bars', 'pencil', 'network', 'pin', 'cap']);
// Formas de texto (`text:42`): los renglones del muestreo hacen de hilos.
const TEXT_LINES = 0.45;

// Ánimos. hue: cuánto vira hacia el tono del estado (`--component-laiya-
// mood-*`). Solo lo tienen atenta, pensando y apenada; en los demás es 0 y
// el enjambre se queda en el azul de marca: se leen en el movimiento.
// ramp: posición en la rampa de la marca (0 navy profundo, 1 casi
// blanco). grey: hacia el gris neutro. chaos: turbulencia entre partículas.
// breathe/hz: amplitud y ritmo de la respiración. sparkle: centelleo.
// glow: halo y tamaño. shiver: vibración del cuerpo. spin: multiplicador del
// giro. droop: se hunde. tilt: ladea la cabeza. hold: si es un ánimo de un
// momento, cuánto dura antes de volver al de fondo.
const MOODS = {
  calm: { hue: 0, ramp: 0.45, grey: 0, chaos: 0.04, breathe: 0.035, hz: 0.22, sparkle: 0.12, glow: 0.5, shiver: 0, spin: 1, droop: 0, tilt: 0 },
  attentive: { hue: 0.7, ramp: 0.6, grey: 0, chaos: 0.08, breathe: 0.02, hz: 0.6, sparkle: 0.45, glow: 0.75, shiver: 0, spin: 0.6, droop: 0, tilt: 0.2 },
  thinking: { hue: 0.75, ramp: 0.25, grey: 0, chaos: 0.55, breathe: 0.015, hz: 1.2, sparkle: 0.25, glow: 0.6, shiver: 0, spin: 2.2, droop: 0, tilt: 0 },
  curious: { hue: 0, ramp: 0.65, grey: 0, chaos: 0.15, breathe: 0.03, hz: 0.5, sparkle: 0.5, glow: 0.7, shiver: 0, spin: 0.8, droop: 0, tilt: 1, hold: 1800 },
  happy: { hue: 0, ramp: 0.9, grey: 0, chaos: 0.12, breathe: 0.05, hz: 0.9, sparkle: 0.9, glow: 1, shiver: 0, spin: 1.4, droop: 0, tilt: 0.3, hold: 2600 },
  proud: { hue: 0, ramp: 0.95, grey: 0, chaos: 0, breathe: 0.02, hz: 0.4, sparkle: 0.35, glow: 0.95, shiver: 0, spin: 0.5, droop: 0, tilt: 0, hold: 3200 },
  sorry: { hue: 0.5, ramp: 0.3, grey: 0.75, chaos: 0.1, breathe: 0.02, hz: 0.15, sparkle: 0, glow: 0.25, shiver: 0, spin: 0.4, droop: 1, tilt: 0, hold: 4200 },
  mischief: { hue: 0, ramp: 0.8, grey: 0, chaos: 0.85, breathe: 0.03, hz: 2, sparkle: 1, glow: 0.9, shiver: 0.35, spin: 2.5, droop: 0, tilt: 0.5 },
  sleepy: { hue: 0, ramp: 0.15, grey: 0.2, chaos: 0.02, breathe: 0.06, hz: 0.12, sparkle: 0.03, glow: 0.2, shiver: 0, spin: 0.15, droop: 0.45, tilt: 0 },
};
// Lo que el motor llama de otra forma.
const MOOD_ALIAS = { neutral: 'calm', idle: 'calm' };
// Por si el CSS aún no ha cargado los tokens: los mismos valores.
const MOOD_FALLBACK = {
  attentive: '#2ee6ff', thinking: '#8f5bff', sorry: '#8a8fb3',
};

const readColor = (el, name, fallback) => {
  const v = getComputedStyle(el).getPropertyValue(name).trim();
  try {
    return new Color(v || fallback).convertLinearToSRGB();
  } catch {
    return new Color(fallback).convertLinearToSRGB();
  }
};

// `reducedMotion` puede cambiar con la página abierta (`setReduced`).
// `onContext('lost' | 'restored')` avisa cuando el navegador quita o devuelve
// el contexto WebGL, para que la capa enseñe el orbe de CSS mientras tanto.
export function createOrb(canvas, { tokensFrom = canvas, reducedMotion = false, base = '', onContext = null } = {}) {
  let renderer;
  try {
    // 'default' y no 'high-performance': un orbe de partículas no justifica
    // despertar la GPU dedicada de un portátil (batería, y en macOS el cambio
    // de GPU puede costar el contexto).
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'default' });
  } catch {
    return null;
  }
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(dpr);

  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 30);
  camera.position.set(0, 0, 6.2);
  const group = new Group();
  scene.add(group);

  // Tinta o luz (`--component-laiya-ink`). Los shaders ya escriben el color
  // premultiplicado por su alfa, así que la mezcla normal necesita que Three
  // lo sepa (`premultipliedAlpha`) o los bordes de cada punto se oscurecen.
  const ink = getComputedStyle(tokensFrom).getPropertyValue('--component-laiya-ink').trim() === '1';
  const blend = ink
    ? { blending: NormalBlending, premultipliedAlpha: true }
    : { blending: AdditiveBlending };

  const palette = {
    uDeep: { value: readColor(tokensFrom, '--component-laiya-orb-deep', '#080f2f') },
    uCore: { value: readColor(tokensFrom, '--component-laiya-orb-core', '#1e3aff') },
    uLight: { value: readColor(tokensFrom, '--component-laiya-orb-light', '#7187ff') },
    uGlow: { value: readColor(tokensFrom, '--component-laiya-orb-glow', '#ffffff') },
  };

  const SHAPES = shapes();
  const seeds = new Float32Array(N);
  const delay = new Float32Array(N);
  const bright = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    seeds[i] = rand();
    delay[i] = rand() * 0.45;
    bright[i] = rand() < 0.06 ? 1 : 0;
  }

  const pos = new Float32Array(SHAPES.sphere);
  const from = new Float32Array(SHAPES.sphere);
  let to = SHAPES.sphere;

  const geo = new BufferGeometry();
  const posAttr = new BufferAttribute(pos, 3);
  geo.setAttribute('position', posAttr);
  geo.setAttribute('aSeed', new BufferAttribute(seeds, 1));
  geo.setAttribute('aBright', new BufferAttribute(bright, 1));

  const pointU = {
    uSize: { value: 24 },
    uPixel: { value: dpr },
    uTint: { value: 0 },
    uFlare: { value: 0 },
    uDim: { value: 0 },
    uAlpha: { value: 1 },
    uTime: { value: 0 },
    uSparkle: { value: MOODS.calm.sparkle },
    uShine: { value: MOODS.calm.glow },
    uRamp: { value: MOODS.calm.ramp },
    uGrey: { value: 0 },
    uMood: { value: palette.uLight.value.clone() },
    uHue: { value: 0 },
    uInk: { value: ink ? 1 : 0 },
    ...palette,
  };
  const points = new Points(
    geo,
    new ShaderMaterial({ vertexShader: POINT_V, fragmentShader: POINT_F, uniforms: pointU, transparent: true, depthWrite: false, ...blend }),
  );
  points.frustumCulled = false;
  group.add(points);

  // Hilos: cada partícula con la siguiente en el orden de su forma. Su alfa
  // cae con la distancia, así un hilo solo existe entre vecinos de verdad.
  const SEG = N - 1;
  const linePos = new Float32Array(SEG * 6);
  const lineAlpha = new Float32Array(SEG * 2);
  const lineGeo = new BufferGeometry();
  const linePosAttr = new BufferAttribute(linePos, 3);
  const lineAlphaAttr = new BufferAttribute(lineAlpha, 1);
  lineGeo.setAttribute('position', linePosAttr);
  lineGeo.setAttribute('aAlpha', lineAlphaAttr);
  const lineU = { uLines: { value: 0.35 }, uLineCol: { value: palette.uLight.value.clone() } };
  const lines = new LineSegments(
    lineGeo,
    new ShaderMaterial({ vertexShader: LINE_V, fragmentShader: LINE_F, uniforms: lineU, transparent: true, depthWrite: false, ...blend }),
  );
  lines.frustumCulled = false;
  group.add(lines);

  /* ------------------------------------------------------------- estado */

  let state = 'idle';
  let target = STATES.idle;
  const cur = { ...STATES.idle };
  let restShape = 'sphere';
  let shapeName = 'sphere';
  let morph = 1;
  let morphDur = 1.1;
  // Lo que hace que la figura se cerró: el pulso de llegada sale de aquí.
  let landed = 10;
  let time = 0;
  let level = 0, levelTarget = 0;
  let tint = 0, tintTarget = 0, flare = 0, dim = 0, bounce = 0;
  // Los principios de animación de Disney (Johnston y Thomas), en física
  // pequeña y barata:
  //  · squash & stretch — `squash`: un muelle poco amortiguado. Positivo
  //    aplasta (aterrizar, coger impulso), negativo estira (saltar).
  //  · follow-through / overlapping action — `drag`: el cuerpo llega y las
  //    partículas siguen un poco más allá y vuelven, cada una con su retardo.
  //  · anticipation — `lean`: antes de salir se echa hacia atrás.
  //  · secondary action — un parpadeo de vez en cuando, mientras está viva.
  const squash = { v: 0, vel: 0 };
  const drag = { x: 0, y: 0, vx: 0, vy: 0 };
  const lean = { x: 0, y: 0, tx: 0, ty: 0, until: 0 };
  let nextBlink = performance.now() + 3000 + Math.random() * 4000;
  // Muelle crítico-blando: (frecuencia, amortiguación) en unidades de mundo.
  const springStep = (o, key, velKey, target, dt, freq, damp) => {
    const kk = Math.pow(2 * Math.PI * freq, 2), cc = 4 * Math.PI * freq * damp;
    o[velKey] += (-kk * (o[key] - target) - cc * o[velKey]) * dt;
    o[key] += o[velKey] * dt;
  };
  let thinkClock = 0;
  // Ánimo: el de fondo (baseMood) y, encima, uno de un momento que caduca.
  let baseMood = 'calm', moodName = 'calm', moodUntil = 0;
  const mood = { ...MOODS.calm };
  let moodTarget = MOODS.calm;
  let clock = 0, sparkBoost = 0, shiverBoost = 0;
  const moodColors = Object.fromEntries(Object.keys(MOOD_FALLBACK).map(n => [n, readColor(tokensFrom, `--component-laiya-mood-${n}`, MOOD_FALLBACK[n])]));
  // Mientras presenta algo no se duerme, aunque nadie toque nada.
  let awake = false;
  const setMoodTarget = (name, { hold } = {}) => {
    name = MOOD_ALIAS[name] || name;
    const m = MOODS[name];
    if (!m) return;
    moodName = name;
    moodTarget = m;
    const ms = hold ?? m.hold;
    moodUntil = ms ? performance.now() + ms : 0;
    if (!ms) baseMood = name;
  };
  const gaze = { x: 0, y: 0, tx: 0, ty: 0 };
  const motion = { vx: 0, vy: 0, x: 0, y: 0 };
  let raf = 0, last = performance.now(), settleUntil = 0, lastActivity = performance.now();
  let visible = true, destroyed = false;

  const lerp = (a, b, t) => a + (b - a) * t;

  // Texto hecho de partículas: se dibuja en un lienzo oculto con la letra
  // de display del sitio y se muestrean los píxeles llenos, renglón a
  // renglón —así los hilos entre vecinos son líneas de barrido—.
  const fontFamily = getComputedStyle(tokensFrom).getPropertyValue('--semantic-font-family-display').trim() || 'sans-serif';
  function textShape(str) {
    const c = document.createElement('canvas');
    const W = 360, H = 160;
    c.width = W;
    c.height = H;
    const g = c.getContext('2d', { willReadFrequently: true });
    let size = 130;
    g.font = `800 ${size}px ${fontFamily}`;
    while (g.measureText(str).width > W * 0.92 && size > 20) {
      size -= 6;
      g.font = `800 ${size}px ${fontFamily}`;
    }
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(str, W / 2, H / 2 + size * 0.04);
    const data = g.getImageData(0, 0, W, H).data;
    const filled = [];
    for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (data[(y * W + x) * 4 + 3] > 140) filled.push([x, y]);
    const a = new Float32Array(N * 3);
    if (!filled.length) return SHAPES.sphere;
    // Se escala por la caja real de lo dibujado: «?» y «LAIYA» ocupan lo
    // mismo en pantalla, no lo mismo en el lienzo.
    let minX = W, maxX = 0, minY = H, maxY = 0;
    for (const [x, y] of filled) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    const sc = Math.min(2.3 / Math.max(1, maxX - minX), 1.7 / Math.max(1, maxY - minY));
    for (let i = 0; i < N; i++) {
      // Reparto uniforme en orden de lectura, con una pizca de ruido para que
      // no se vea la rejilla del muestreo.
      const p = filled[Math.floor((i / N) * filled.length)];
      a[i * 3] = (p[0] - cx + (rand() - 0.5) * 1.6) * sc;
      a[i * 3 + 1] = -(p[1] - cy + (rand() - 0.5) * 1.6) * sc;
      a[i * 3 + 2] = (i % 2 ? 0.07 : -0.07) + (rand() - 0.5) * 0.03;
    }
    return a;
  }

  // España con la geometría real del IGN (assets/laiya/shapes.json, que
  // genera scripts/build-laiya-shapes.mjs). Se pide al crear el enjambre; si
  // alguien la pide antes de que llegue, se aplica al llegar.
  let pending = null;
  fetch(base + 'assets/laiya/shapes.json')
    .then(r => r.json())
    .then(d => {
      const raw = Uint8Array.from(atob(d.spain), ch => ch.charCodeAt(0));
      const q = new Int16Array(raw.buffer);
      const a = new Float32Array(N * 3);
      for (let i = 0; i < N * 3; i++) a[i] = (q[i % q.length] / d.scale) * 1.15;
      SHAPES.spain = a;
      if (pending === 'spain') api.shape('spain');
    })
    .catch(() => {});

  function resolve(name) {
    if (SHAPES[name]) return true;
    if (name.startsWith('text:')) {
      SHAPES[name] = textShape(name.slice(5));
      return true;
    }
    return false;
  }

  const isFlat = name => FLAT.has(name) || name.startsWith('text:');

  function goTo(name, dur = 1.1) {
    if (!resolve(name) || name === shapeName) return;
    from.set(pos); // desde donde esté, aunque sea a mitad de otro cambio
    // Una forma plana tiene que llegar de cara. Si el cuerpo venía girando,
    // el giro se hornea en el punto de partida y la rotación vuelve a cero
    // de golpe: lo que se ve no salta (las partículas están donde estaban)
    // y la forma nueva se dibuja ya de frente, sin pasar de canto ni del
    // revés —un texto a 180° se lee en espejo—.
    if (isFlat(name) && points) {
      const ry = points.rotation.y, rx = points.rotation.x;
      const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
      for (let i = 0; i < N * 3; i += 3) {
        const x = from[i], y = from[i + 1], z = from[i + 2];
        // Ry y después Rx: el orden XYZ de Three aplicado a un vector.
        const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
        from[i] = x1;
        from[i + 1] = y * cx - z1 * sx;
        from[i + 2] = y * sx + z1 * cx;
      }
      pos.set(from);
      points.rotation.set(0, 0, 0);
      lines.rotation.set(0, 0, 0);
    }
    to = SHAPES[name];
    shapeName = name;
    // El orden de salida y de llegada lo pone la figura de destino: del
    // corazón al contorno. Una cáscara —la esfera, el balón, el globo— no
    // tiene corazón (todo está a la misma distancia del centro), así que se
    // enrolla de abajo arriba. Una pizca de azar deshace el frente para que
    // no se vea una línea que barre.
    let rMin = Infinity, rMax = 0, yMin = Infinity, yMax = -Infinity;
    for (let i = 0; i < N * 3; i += 3) {
      const r = Math.hypot(to[i], to[i + 1], to[i + 2]);
      if (r < rMin) rMin = r;
      if (r > rMax) rMax = r;
      if (to[i + 1] < yMin) yMin = to[i + 1];
      if (to[i + 1] > yMax) yMax = to[i + 1];
    }
    const shell = rMax - rMin < rMax * 0.3;
    for (let i = 0; i < N; i++) {
      const j = i * 3;
      const order = shell ? (to[j + 1] - yMin) / (yMax - yMin || 1) : (Math.hypot(to[j], to[j + 1], to[j + 2]) - rMin) / (rMax - rMin || 1);
      delay[i] = MORPH.spread * (order * 0.75 + seeds[i] * 0.25);
    }
    morph = 0;
    morphDur = reducedMotion ? 0.001 : dur;
  }

  function frame(now) {
    raf = 0;
    if (destroyed) return;
    // El sello de rAF es el inicio del fotograma y puede ser ANTERIOR al
    // `performance.now()` con el que `kick` arrancó el bucle: un dt negativo
    // hace que k salga negativo y los lerp se disparen —amplitud, giro, hilos—
    // hasta sacar las partículas del lienzo durante un par de segundos.
    const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
    last = now;
    const k = 1 - Math.pow(0.002, dt);

    for (const key of Object.keys(cur)) cur[key] = lerp(cur[key], target[key], k);
    level = lerp(level, levelTarget, 1 - Math.pow(0.0001, dt));
    if (state !== 'speaking') levelTarget = lerp(levelTarget, 0, k);
    tint = lerp(tint, tintTarget, 1 - Math.pow(0.02, dt));
    flare = Math.max(0, flare - dt * 2.2);
    dim = lerp(dim, 0, dt * 0.45);
    bounce = lerp(bounce, 0, dt * 3);
    motion.x = lerp(motion.x, motion.vx, 1 - Math.pow(0.0005, dt));
    motion.y = lerp(motion.y, motion.vy, 1 - Math.pow(0.0005, dt));
    motion.vx *= Math.pow(0.02, dt);
    motion.vy *= Math.pow(0.02, dt);
    clock += dt;
    // El ánimo se persigue, no se salta: cambia de humor en un segundo largo.
    const km = 1 - Math.pow(0.08, dt);
    for (const key in mood) if (key !== 'hold') mood[key] = lerp(mood[key], moodTarget[key] ?? 0, km);
    sparkBoost = Math.max(0, sparkBoost - dt * 1.6);
    shiverBoost = Math.max(0, shiverBoost - dt * 2.4);
    if (moodUntil && now > moodUntil) {
      moodUntil = 0;
      moodName = baseMood;
      moodTarget = MOODS[baseMood];
    }
    // Si nadie le hace caso, se duerme antes de que el bucle se pare.
    if (!awake && state === 'idle' && moodName === baseMood && baseMood !== 'sleepy' && now - lastActivity > 3200) {
      moodName = 'sleepy';
      moodTarget = MOODS.sleepy;
    }
    time += dt * cur.speed * (1 + mood.chaos * 1.5);

    // Pensar: nube, división en tres, nube… hasta que el estado cambie.
    if (state === 'thinking' && !reducedMotion) {
      thinkClock += dt;
      if (thinkClock > 0.85) {
        thinkClock = 0;
        goTo(shapeName === 'split' ? 'cloud' : 'split', 0.8);
      }
    }

    if (morph < 1) {
      morph = Math.min(1, morph + dt / morphDur);
      if (morph >= 1) {
        // La figura se ha cerrado: un pulso y un centelleo leve.
        landed = 0;
        sparkBoost = Math.max(sparkBoost, MORPH.glint);
        settleUntil = Math.max(settleUntil, now + MORPH.settle * 1000 + 200);
      }
    } else landed += dt;

    // Partículas: cada una con su propio retardo dentro del cambio, más un
    // temblor de ruido barato y, al hablar, una onda que recorre el cuerpo.
    // En las formas que se leen el temblor es mínimo: un borde que vibra
    // emborrona la letra o el contorno.
    const flat = isFlat(shapeName);
    const amp = (cur.amp + level * 0.05) * (flat ? 0.3 : 1);
    // Caos: turbulencia entre partículas. En las formas que se leen, poco.
    const chaos = reducedMotion ? 0 : mood.chaos * (flat ? 0.3 : 1) * 0.28;
    // Una forma que se lee no se hunde tanto: un «?» caído ya no pregunta.
    const sag = mood.droop * (flat ? 0.04 : 0.16);

    // Squash & stretch: vuelve a 0 con rebote. Follow-through: el arrastre
    // persigue la velocidad del vuelo (en px/s de pantalla, y hacia abajo)
    // y, al parar, se pasa de largo y vuelve.
    if (!reducedMotion) {
      springStep(squash, 'v', 'vel', 0, dt, 2.6, 0.22);
      squash.v = Math.max(-0.45, Math.min(0.45, squash.v));
      springStep(drag, 'x', 'vx', -motion.x * 0.00016, dt, 1.6, 0.28);
      springStep(drag, 'y', 'vy', motion.y * 0.00016, dt, 1.6, 0.28);
      // Parpadeo: un aplastado corto, solo despierta y sin forma que leer.
      if (now > nextBlink) {
        nextBlink = now + 3500 + Math.random() * 5000;
        if (moodName !== 'sleepy' && !flat && morph >= 1) squash.vel += 2.2;
      }
    }
    const dragF = flat ? 0.35 : 1;
    const travel = 1 - MORPH.spread;
    for (let i = 0; i < N; i++) {
      const j = i * 3;
      const d = delay[i];
      // Todas tardan lo mismo en hacer su viaje; lo que cambia es cuándo
      // salen. Así llegan escalonadas, no todas en el último fotograma.
      const u = Math.max(0, Math.min(1, (morph - d) / travel));
      // Sale con decisión y frena largo: la mitad smootherstep, la mitad
      // salida cúbica. Solo con la primera, el arranque era tan suave que
      // durante medio segundo no parecía pasar nada.
      const v = 1 - u;
      const t = (u * u * u * (u * (u * 6 - 15) + 10)) * 0.55 + (1 - v * v * v) * 0.45;
      const s = seeds[i] * 40;
      let x = from[j] + (to[j] - from[j]) * t;
      let y = from[j + 1] + (to[j + 1] - from[j + 1]) * t;
      let z = from[j + 2] + (to[j + 2] - from[j + 2]) * t;
      // Arcos: a mitad de viaje la partícula va girada respecto de su línea
      // recta y algo más cerca o más lejos del que mira. Como todas giran
      // hacia el mismo lado, se lee un solo movimiento y no una nube.
      if (t > 0 && t < 1 && !reducedMotion) {
        const arc = Math.sin(t * Math.PI);
        const a = arc * MORPH.swirl * (0.7 + seeds[i] * 0.3);
        const ca = Math.cos(a), sa = Math.sin(a);
        const x0 = x;
        x = x0 * ca - y * sa;
        y = x0 * sa + y * ca;
        z += arc * MORPH.depth * (seeds[i] * 2 - 1);
      }
      // Con movimiento reducido el enjambre no tiembla: quieto en su forma.
      const wob = reducedMotion ? 0 : amp;
      x += Math.sin(time * 2.1 + s) * wob;
      y += Math.cos(time * 1.7 + s * 1.3) * wob;
      z += Math.sin(time * 1.3 + s * 0.7) * wob;
      if (chaos > 0.002) {
        x += Math.sin(time * 3.1 + s * 1.7 + y * 2.3) * chaos;
        y += Math.cos(time * 2.7 + s * 2.1 + x * 2.0) * chaos;
        z += Math.sin(time * 2.3 + s * 1.1 + y * 1.7) * chaos;
      }
      // Hundirse: lo de arriba cae más que lo de abajo, como unos hombros.
      if (sag > 0.002) y -= sag * (0.5 + 0.5 * Math.max(0, y)) * (0.7 + seeds[i] * 0.6);
      if (level > 0.01) {
        const w = 1 + level * (flat ? 0.03 : 0.1) * Math.sin(time * 10 + y * 5);
        x *= w;
        y *= w;
        z *= w;
      }
      // Overlapping action: cada partícula arrastra según su retardo; las de
      // atrás (más retardo) se quedan más lejos.
      if (dragF) {
        const lag = (0.35 + d * 2.4) * dragF;
        x += drag.x * lag;
        y += drag.y * lag;
      }
      pos[j] = x;
      pos[j + 1] = y;
      pos[j + 2] = z;
    }
    posAttr.needsUpdate = true;

    const weight = shapeName.startsWith('text:') ? TEXT_LINES : LINE_WEIGHT[shapeName] || 0;
    const wantLines = weight * cur.lines * (morph < 1 ? morph * morph : 1);
    lineU.uLines.value = lerp(lineU.uLines.value, wantLines, k);
    if (lineU.uLines.value > 0.01) {
      for (let i = 0; i < SEG; i++) {
        const a = i * 3, b = (i + 1) * 3, o = i * 6;
        linePos[o] = pos[a]; linePos[o + 1] = pos[a + 1]; linePos[o + 2] = pos[a + 2];
        linePos[o + 3] = pos[b]; linePos[o + 4] = pos[b + 1]; linePos[o + 5] = pos[b + 2];
        const dx = pos[a] - pos[b], dy = pos[a + 1] - pos[b + 1], dz = pos[a + 2] - pos[b + 2];
        const al = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy + dz * dz) / 0.2) * 0.55;
        lineAlpha[i * 2] = lineAlpha[i * 2 + 1] = al;
      }
      linePosAttr.needsUpdate = true;
      lineAlphaAttr.needsUpdate = true;
    }

    pointU.uTint.value = tint;
    pointU.uFlare.value = flare;
    pointU.uDim.value = dim;
    pointU.uTime.value = clock;
    pointU.uSparkle.value = reducedMotion ? 0 : Math.min(1, mood.sparkle + sparkBoost);
    pointU.uShine.value = mood.glow;
    pointU.uRamp.value = mood.ramp;
    pointU.uGrey.value = mood.grey;
    // El tono viaja hacia el del ánimo; en calma no hace falta moverlo, el
    // `hue` ya lo apaga.
    if (moodColors[moodName]) pointU.uMood.value.lerp(moodColors[moodName], km);
    pointU.uHue.value = mood.hue;
    lineU.uLineCol.value.copy(palette.uLight.value).lerp(pointU.uMood.value, mood.hue);

    // Cuerpo: escala con el latido, estiramiento en la dirección del vuelo.
    const speed = Math.hypot(motion.x, motion.y);
    // Las formas que se leen —texto, España, el sobre…— apenas se deforman
    // ni se inclinan: un «86 %» torcido ya no dice nada.
    const stretch = reducedMotion ? 0 : Math.min(speed / 2400, flat ? 0.08 : 0.28);
    const breath = reducedMotion ? 0 : Math.sin(clock * Math.PI * 2 * mood.hz) * mood.breathe;
    // El cambio de figura respira: se recoge antes de soltarse y, al
    // cerrarse, se expande un punto y vuelve. Pensando no: ahí los cambios
    // se encadenan y el pulso se volvería un latido nervioso.
    let pulse = 0;
    if (!reducedMotion && state !== 'thinking') {
      if (morph < MORPH.lead) pulse = -MORPH.gather * Math.sin((morph / MORPH.lead) * Math.PI);
      else if (morph >= 1 && landed < MORPH.settle) {
        const q = landed / MORPH.settle;
        pulse = MORPH.swell * Math.sin(q * Math.PI) * (1 - q);
      }
    }
    const sc = (1 + Math.sin(bounce * Math.PI) * 0.12 + level * 0.05 + breath + pulse) * (1 - dim * 0.12) * (state === 'listening' ? 1.08 : 1);
    // Squash conserva el volumen: lo que baja en alto lo gana en ancho.
    const sq = reducedMotion ? 0 : squash.v * (flat ? 0.4 : 1);
    group.scale.set(sc * (1 + stretch) * (1 + sq * 0.6), sc * (1 - stretch * 0.5) * (1 - mood.droop * 0.06) * (1 - sq), sc);
    // Vibrar: un temblor de alta frecuencia del cuerpo entero.
    const shiver = reducedMotion ? 0 : (mood.shiver + shiverBoost) * 0.035;
    // Anticipación: echarse hacia atrás un instante antes de salir.
    const leaning = now < lean.until ? 1 : 0;
    lean.x = lerp(lean.x, leaning ? lean.tx : 0, k * 1.6);
    lean.y = lerp(lean.y, leaning ? lean.ty : 0, k * 1.6);
    group.position.set(lean.x + (shiver ? (Math.random() - 0.5) * shiver : 0), lean.y + (shiver ? (Math.random() - 0.5) * shiver : 0), 0);
    // Ladear la cabeza: curiosidad.
    const tilt = flat ? 0 : Math.sin(clock * 1.3) * mood.tilt * 0.16;
    group.rotation.z = stretch > 0.01 && !flat ? Math.atan2(-motion.y, motion.x) : lerp(group.rotation.z, flat ? 0 : -gaze.x * 0.2 + tilt, k);
    // Las formas planas —texto, España, el sobre, la hoja— no giran: se
    // balancean de cara, o se leerían de canto. Las de volumen sí giran.
    if (flat) {
      const r = points.rotation.y % (Math.PI * 2);
      const home = Math.abs(r) > Math.PI ? r - Math.sign(r) * Math.PI * 2 : r;
      points.rotation.y = lerp(home, Math.sin(time * 0.7) * 0.18, k * 0.6);
    } else if (!reducedMotion) {
      points.rotation.y += dt * (cur.spin * mood.spin + stretch * 3);
    }
    lines.rotation.y = points.rotation.y;
    gaze.x = lerp(gaze.x, gaze.tx, k * 0.5);
    gaze.y = lerp(gaze.y, gaze.ty, k * 0.5);
    points.rotation.x = lines.rotation.x = lerp(points.rotation.x, -gaze.y * (flat ? 0.12 : 0.5) + (shapeName === 'grid' ? 0.2 : 0), k);

    renderer.render(scene, camera);

    if (!visible) return;
    const settling = Math.abs(squash.v) + Math.abs(squash.vel) * 0.1 + Math.abs(drag.x) + Math.abs(drag.y) > 0.004;
    const resting = state === 'idle' && morph >= 1 && level < 0.01 && speed < 4 && !settling && now - lastActivity > 5000;
    if ((!reducedMotion && !resting) || now < settleUntil) raf = requestAnimationFrame(frame);
  }

  const kick = (ms = 900) => {
    settleUntil = performance.now() + ms;
    lastActivity = performance.now();
    // Despertar: un respingo y de vuelta al ánimo de fondo.
    if (moodName === 'sleepy' && baseMood !== 'sleepy') {
      moodName = baseMood;
      moodTarget = MOODS[baseMood];
      if (!reducedMotion) shiverBoost = 0.5;
      flare = Math.max(flare, 0.4);
    }
    if (!raf && visible && !lost) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };

  function resize() {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // El tamaño de las partículas sigue al del lienzo: el enjambre se ve
    // igual de denso grande o pequeño.
    pointU.uSize.value = 24 * (h / 220);
    renderer.render(scene, camera);
    kick(200);
  }

  const ro = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
  if (ro) ro.observe(canvas);
  const onVisibility = () => {
    visible = !document.hidden;
    if (visible) kick();
  };
  document.addEventListener('visibilitychange', onVisibility);

  // Contexto perdido (GPU reiniciada, demasiados contextos, cambio de GPU):
  // Three ya pide recuperarlo; aquí se para el bucle y se avisa a la capa.
  // Al volver, Three vuelve a subir lo que necesita en el siguiente render.
  let lost = false;
  const onLost = () => {
    lost = true;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    onContext && onContext('lost');
  };
  const onRestored = () => {
    lost = false;
    resize();
    onContext && onContext('restored');
  };
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);

  resize();
  kick(1600);

  const api = {
    setState(next) {
      if (!STATES[next] || next === state) return;
      state = next;
      target = STATES[next];
      thinkClock = 0;
      if (next === 'thinking') goTo('cloud', 0.7);
      else if (next === 'listening') goTo('ring', 0.8);
      else goTo(restShape, 1.1);
      // El estado pone el ánimo de fondo; los de un momento siguen encima.
      const bg = next === 'thinking' ? 'thinking' : next === 'listening' ? 'attentive' : 'calm';
      if (moodUntil) baseMood = bg;
      else setMoodTarget(bg);
      kick(1600);
    },
    // La forma con la que se queda al terminar de pensar o de hablar.
    shape(name) {
      if (!resolve(name)) {
        pending = name;
        return;
      }
      pending = null;
      restShape = name;
      if (state !== 'thinking' && state !== 'listening') goTo(name, MORPH.time);
      kick(1600);
    },
    // Ánimo con nombre (MOODS). Los de un momento —happy, proud, curious,
    // sorry— caducan solos; `hold` lo cambia.
    setMood(name, hold) {
      name = MOOD_ALIAS[name] || name;
      if (name === 'happy') {
        flare = 1;
        bounce = 1;
        // Exageración: un salto de verdad —se agacha y se estira—.
        if (!reducedMotion) squash.vel -= 3.2;
      } else if (name === 'sorry') {
        dim = 1;
        tintTarget = 0;
      } else if (name === 'proud') {
        flare = Math.max(flare, 0.6);
        if (!reducedMotion) squash.vel -= 1.6;
      }
      setMoodTarget(name, hold != null ? { hold } : {});
      kick(1800);
    },
    // Reacciones pequeñas: teclear la hace centellear; acercarse, curiosear.
    react(kind) {
      if (kind === 'type') {
        sparkBoost = Math.min(1, sparkBoost + 0.35);
        levelTarget = Math.max(levelTarget, 0.25);
        kick(500);
      } else if (kind === 'near') {
        if (moodName === baseMood || moodName === 'sleepy') api.setMood('curious');
        else kick(400);
      }
    },
    // Aterrizar: el golpe se lee en el aplastado (0–1 según la velocidad).
    land(i = 0.6) {
      if (reducedMotion) return;
      squash.vel += 3.5 * Math.max(0, Math.min(1, i));
      kick(1200);
    },
    // Anticipación: se agacha y se echa hacia atrás, en la dirección
    // contraria a la del vuelo (dx, dy en pantalla), durante `ms`.
    anticipate(dx, dy, ms = 140) {
      if (reducedMotion) return;
      const l = Math.hypot(dx, dy) || 1;
      lean.tx = (-dx / l) * 0.12;
      lean.ty = (dy / l) * 0.12;
      lean.until = performance.now() + ms;
      squash.vel += 2.4;
      kick(ms + 600);
    },
    stay(v) {
      awake = !!v;
      if (awake) kick(300);
    },
    get mood() {
      return moodName;
    },
    pulse(v = 0.8) {
      levelTarget = Math.max(levelTarget, Math.min(1, v));
      kick(600);
    },
    setReduced(v) {
      reducedMotion = !!v;
      if (reducedMotion) {
        shiverBoost = 0;
        flare = 0;
      }
      kick(300);
    },
    look(x, y) {
      gaze.tx = Math.max(-1, Math.min(1, x));
      gaze.ty = Math.max(-1, Math.min(1, y));
      if (!reducedMotion) kick(400);
    },
    velocity(vx, vy) {
      motion.vx = vx;
      motion.vy = vy;
      kick(500);
    },
    tint(v) {
      tintTarget = Math.max(0, Math.min(1, v));
      kick(1200);
    },
    flash() {
      if (!reducedMotion) flare = 1;
      kick(900);
    },
    // Explosión: todas las partículas salen hacia fuera y vuelven a su forma.
    burst() {
      if (reducedMotion) return;
      for (let i = 0; i < N * 3; i++) pos[i] *= 2.4;
      from.set(pos);
      morph = 0;
      morphDur = 1.2;
      flare = 1;
      kick(1600);
    },
    resize,
    destroy() {
      destroyed = true;
      if (raf) cancelAnimationFrame(raf);
      ro && ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      renderer.dispose();
    },
  };
  return api;
}
