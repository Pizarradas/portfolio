/* LAIYA — el escenario.
 *
 * LAIYA ya no habla desde una ventana aparte: actúa sobre la página. Este
 * fichero es el director de escena. Recibe una respuesta del motor y la
 * convierte en una secuencia sobre el sitio real:
 *
 *   viajar    el orbe vuela hasta el elemento del que habla mientras la
 *             página se desplaza hasta él
 *   encuadrar la cámara se acerca (dolly sobre <main>) y lo centra en la
 *             zona libre de la pantalla
 *   aislar    todo lo demás se oscurece; el elemento queda en un hueco de
 *             luz con su filete y una pasada de escáner
 *   contar    el subtítulo aparece junto al orbe, palabra a palabra
 *   recorrer  si hay varios elementos —los casos, las etapas—, la cámara y el
 *             hueco pasan de uno a otro; el orbe los sigue
 *
 * La coreografía sale de la base de motion de SYX (mind-system/knowledges/
 * motion): un protagonista por compás, anclas relativas con solape del 30–60 %,
 * salidas al 80 % de la entrada, la luz se mueve con Expo out y cambia de
 * color en lineal, la posición del orbe con un muelle interrumpible, y el
 * subtítulo se sostiene max(1500, 1000 + palabras × 500) ms.
 *
 * Con `prefers-reduced-motion` no hay vuelo, ni zoom, ni desplazamiento
 * animado: el orbe se queda en su sitio, la página salta y el aislamiento
 * entra con un fundido (07-accesibilidad, sustitución «replace»).
 *
 * Expone `window.LaiyaStage.create(options)`.
 */
(function () {
  'use strict';

  const CANCEL = Symbol('laiya-cancel');

  /* ---------------------------------------------------- curvas y muelles */

  // cubic-bezier → función de easing que acepta GSAP. Newton con respaldo de
  // bisección: el mismo algoritmo que usan los navegadores.
  function bezier(x1, y1, x2, y2) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const sx = t => ((ax * t + bx) * t + cx) * t;
    const sy = t => ((ay * t + by) * t + cy) * t;
    const dx = t => (3 * ax * t + 2 * bx) * t + cx;
    const solve = x => {
      let t = x;
      for (let i = 0; i < 8; i++) {
        const e = sx(t) - x;
        if (Math.abs(e) < 1e-6) return t;
        const d = dx(t);
        if (Math.abs(d) < 1e-6) break;
        t -= e / d;
      }
      let lo = 0, hi = 1;
      t = x;
      while (lo < hi) {
        const v = sx(t);
        if (Math.abs(v - x) < 1e-6) return t;
        if (x > v) lo = t;
        else hi = t;
        t = (hi + lo) / 2;
        if (hi - lo < 1e-7) break;
      }
      return t;
    };
    return p => (p <= 0 ? 0 : p >= 1 ? 1 : sy(solve(p)));
  }

  // Muelle amortiguado con física de verdad (04-teoria/springs.md):
  // k = (2π / d)², ζ = 1 − bounce, c = 4πζ / d, masa 1. Interrumpible: cambiar
  // el destino a mitad conserva la velocidad, que es lo que hace que el orbe
  // parezca decidir en vez de recalcular.
  function createSpring(initial) {
    const pos = { ...initial };
    const vel = Object.fromEntries(Object.keys(initial).map(k => [k, 0]));
    const to = { ...initial };
    let k = 1, c = 1;
    return {
      pos,
      vel,
      to,
      params({ duration, bounce }) {
        const z = bounce >= 0 ? 1 - bounce : 1 / (1 + bounce);
        k = Math.pow((2 * Math.PI) / duration, 2);
        c = (4 * Math.PI * z) / duration;
      },
      set(next) {
        Object.assign(to, next);
      },
      jump(next) {
        Object.assign(to, next);
        Object.assign(pos, next);
        for (const key in vel) vel[key] = 0;
      },
      step(dt) {
        let rest = true;
        let left = Math.min(dt, 1 / 30);
        while (left > 0) {
          const h = Math.min(1 / 240, left);
          for (const key in pos) {
            const a = -k * (pos[key] - to[key]) - c * vel[key];
            vel[key] += a * h;
            pos[key] += vel[key] * h;
          }
          left -= h;
        }
        for (const key in pos) {
          const eps = key === 's' ? 0.001 : 0.25;
          if (Math.abs(pos[key] - to[key]) > eps || Math.abs(vel[key]) > eps * 10) rest = false;
        }
        return rest;
      },
    };
  }

  /* ------------------------------------------------------------- tokens */

  // Los tiempos y las curvas viven en SCSS (tokens/components/_laiya.scss);
  // aquí solo se leen. Una sola fuente, como pide 06-sistema/mapeo.
  function readMotion(el) {
    const cs = getComputedStyle(el);
    const raw = n => cs.getPropertyValue(n).trim();
    const sec = n => {
      const v = raw(n);
      return v.endsWith('ms') ? parseFloat(v) / 1000 : parseFloat(v) || 0.4;
    };
    const ease = (n, fb) => {
      const m = raw(n).match(/cubic-bezier\(([^)]+)\)/);
      const p = (m ? m[1] : fb).split(',').map(Number);
      return bezier(p[0], p[1], p[2], p[3]);
    };
    const spring = (n, fb) => {
      const [d, b] = (raw(n) || fb).split(/\s+/).map(parseFloat);
      return { duration: (d || 600) / 1000, bounce: b || 0 };
    };
    return {
      fast: sec('--component-laiya-dur-fast'),
      moderate: sec('--component-laiya-dur-moderate'),
      slow: sec('--component-laiya-dur-slow'),
      slower: sec('--component-laiya-dur-slower'),
      long: sec('--component-laiya-dur-long'),
      enter: ease('--component-laiya-ease-enter', '0,0,0.3,1'),
      exit: ease('--component-laiya-ease-exit', '0.4,0.14,1,1'),
      standard: ease('--component-laiya-ease-standard', '0.4,0.14,0.3,1'),
      emphasized: ease('--component-laiya-ease-emphasized', '0.05,0.7,0.1,1'),
      emphasizedExit: ease('--component-laiya-ease-emphasized-exit', '0.3,0,0.8,0.15'),
      light: ease('--component-laiya-ease-light', '0.16,1,0.3,1'),
      flight: spring('--component-laiya-spring-flight', '600 0.1'),
      hop: spring('--component-laiya-spring-hop', '450 0.25'),
    };
  }

  /* ------------------------------------------------------------ escenario */

  function create(opt) {
    const { gsap, reduced, file, ui, renderBlocks, onGoto, onState, announce, onStep, onInterrupt, onStuck } = opt;
    const root = document.documentElement;
    const main = document.querySelector('main') || document.body;
    const dock = opt.dock;
    const isReduced = () => reduced.matches;

    /* --------------------------------------------------------- marcado */

    // Desde cadenas con `class="…"`: así `check-css` ve las clases en uso.
    const make = html => {
      const t = document.createElement('template');
      t.innerHTML = html.trim();
      return t.content.firstElementChild;
    };

    const hole = make('<div class="org-laiya-spot" aria-hidden="true" hidden><span class="org-laiya-spot__scan"></span></div>');
    // La lente: cuatro paneles alrededor del hueco que desenfocan y
    // desaturan lo que hay detrás. Todo lo que no es el elemento pierde color
    // y nitidez; el elemento queda intacto, con su contraste original.
    const lens = make('<div class="org-laiya-lens" aria-hidden="true" hidden><i></i><i></i><i></i><i></i></div>');
    const panes = [...lens.children];
    // El velo: cuando LAIYA ocupa el centro sin señalar nada, la página se
    // retira un paso hacia atrás.
    const veil = make('<div class="org-laiya-veil" aria-hidden="true" hidden></div>');
    const body = make('<div class="atom-laiya-body" aria-hidden="true"><span class="atom-laiya-orb"></span><canvas></canvas></div>');
    const caption = make(`<div class="mol-laiya-caption" role="group" aria-label="${ui.title || 'LAIYA'}" hidden>
<div class="mol-laiya-caption__body">
<p class="mol-laiya-caption__text" aria-hidden="true"></p>
<div class="mol-laiya-caption__blocks"></div>
</div>
<div class="mol-laiya-caption__foot">
  <button type="button" class="atom-laiya-chip" data-laiya="leave">${ui.exit}</button>
  <p class="mol-laiya-caption__count"></p>
  <button type="button" class="atom-laiya-tool" data-laiya="back" aria-label="${ui.back}" title="${ui.back}"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button>
  <button type="button" class="atom-laiya-chip" data-laiya="pause" aria-pressed="false"><svg aria-hidden="true" viewBox="0 0 24 24"><path class="is-pause" d="M9 6v12M15 6v12"/><path class="is-play" d="M8 5l11 7-11 7z"/></svg><span>${ui.pause}</span></button>
  <button type="button" class="atom-laiya-chip" data-laiya="next"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg><span>${ui.next}</span></button>
</div>
</div>`);
    const portal = make('<div class="org-laiya-portal" aria-hidden="true" hidden></div>');

    document.body.append(veil, lens, hole, body, portal);
    // El subtítulo va justo detrás de la barra en el DOM: se ve fijo donde
    // toque, pero Pausa, Siguiente y sus enlaces quedan a una tabulación del
    // campo, no al final de toda la página (y Pausa es lo que detiene un
    // recorrido que avanza solo: WCAG 2.2.2).
    if (dock && dock.parentNode) dock.after(caption);
    else document.body.append(caption);

    const el = {
      text: caption.querySelector('.mol-laiya-caption__text'),
      blocks: caption.querySelector('.mol-laiya-caption__blocks'),
      body: caption.querySelector('.mol-laiya-caption__body'),
      count: caption.querySelector('.mol-laiya-caption__count'),
      pause: caption.querySelector('[data-laiya="pause"]'),
      next: caption.querySelector('[data-laiya="next"]'),
      back: caption.querySelector('[data-laiya="back"]'),
      leave: caption.querySelector('[data-laiya="leave"]'),
    };

    const M = readMotion(caption);
    const fx = window.LaiyaFx.create({ gsap, motion: M });
    let fxUndo = [];
    function undoFx(instant = false) {
      // En orden inverso: lo último que se aplicó es lo primero que se quita.
      while (fxUndo.length) {
        try {
          fxUndo.pop()(instant);
        } catch {}
      }
    }

    /* ------------------------------------------------- medidas y muelle */

    // Medidas que el bucle lee en cada fotograma, guardadas: leerlas después
    // de que GSAP haya escrito estilos en ese mismo fotograma obligaba al
    // navegador a recalcular el layout cada vez (forced reflow).
    const RO = 'ResizeObserver' in window ? ResizeObserver : null;
    let viewW = root.clientWidth;
    const syncViewW = () => (viewW = root.clientWidth);
    window.addEventListener('resize', syncViewW, { passive: true });
    if (RO) new RO(syncViewW).observe(root);
    const vw = () => viewW;
    const vh = () => window.innerHeight;
    const rem = () => parseFloat(getComputedStyle(root).fontSize) || 16;
    const header = () => {
      const h = document.querySelector('.org-site-header');
      return h ? h.getBoundingClientRect().bottom : 0;
    };
    const wide = () => vw() >= 1002;
    // Un móvil tumbado: sobra ancho y falta alto. El subtítulo acoplado
    // tapaba entero lo que señalaba, así que va en columna, como en escritorio.
    const lying = () => !wide() && vw() >= 600 && vh() < 480;
    // ¿Hay columna para el texto? Con movimiento reducido no hay vuelo, y el
    // texto se acopla abajo, salvo que no quepa debajo (móvil tumbado).
    const columnar = () => lying() || (wide() && !isReduced());
    const gap = () => rem() * 1.272; // E(1)
    // Lo que se ve del orbe es el 62 % del lienzo (1/φ): el resto es halo.
    let bodyW = body.offsetWidth || 120;
    if (RO) new RO(() => (bodyW = body.offsetWidth || 120)).observe(body);
    const bodySize = () => (RO ? bodyW : body.offsetWidth || 120);
    const orbVisible = () => bodySize() * 0.62;

    const orbSpring = createSpring({ x: vw() / 2, y: vh() - 40, s: 0.3 });
    let orb = null; // el avatar de Three.js, cuando haya cargado
    let raf = 0;
    let last = 0;
    let lastPos = { x: 0, y: 0 };

    // Arcos (principio 7): nada vivo vuela en línea recta. El muelle lleva
    // la posición en recta y aquí se le suma una comba perpendicular que
    // crece y se deshace con el avance —sin(π·p)—, hacia arriba, como un
    // salto. Lo pintado es lo que cuenta para la velocidad del enjambre, así
    // que el estiramiento sigue la curva.
    let flight = null;
    // Si un vuelo empieza a mitad de otro, la comba que llevaba no
    // desaparece de golpe: se deshace en 350 ms.
    let residual = null;
    const painted = { x: 0, y: 0 };
    function arcOffset() {
      let rx = 0, ry = 0;
      if (residual) {
        const f = 1 - (performance.now() - residual.t0) / 350;
        if (f <= 0) residual = null;
        else {
          const e = f * f * (3 - 2 * f);
          rx = residual.x * e;
          ry = residual.y * e;
        }
      }
      if (!flight) return { x: rx, y: ry };
      const p = orbSpring.pos;
      const left = Math.hypot(flight.ex - p.x, flight.ey - p.y);
      const t = Math.max(0, Math.min(1, 1 - left / flight.len));
      const lift = Math.sin(Math.PI * t) * flight.bow;
      return { x: flight.nx * lift + rx, y: flight.ny * lift + ry };
    }

    function paintBody() {
      const p = orbSpring.pos;
      const half = bodySize() / 2;
      const a = arcOffset();
      painted.x = p.x + a.x;
      painted.y = p.y + a.y;
      body.style.transform = `translate3d(${painted.x - half}px, ${painted.y - half}px, 0) scale(${p.s})`;
    }

    // Squash al aterrizar (principio 1): cuando un vuelo rápido se detiene,
    // el golpe se lee en el aplastado del cuerpo.
    let topSpeed = 0;
    function loop(now) {
      raf = 0;
      const dt = last ? (now - last) / 1000 : 1 / 60;
      last = now;
      const rest = orbSpring.step(dt);
      paintBody();
      if (orb && dt > 0) {
        const vx = (painted.x - lastPos.x) / dt, vy = (painted.y - lastPos.y) / dt;
        orb.velocity(vx, vy);
        const sp = Math.hypot(vx, vy);
        topSpeed = Math.max(topSpeed, sp);
        if (topSpeed > 500 && sp < 60) {
          orb.land && orb.land(Math.min(1, topSpeed / 2600));
          topSpeed = 0;
          flight = null;
        }
      }
      lastPos = { x: painted.x, y: painted.y };
      if (!rest || residual) raf = requestAnimationFrame(loop);
      else {
        last = 0;
        flight = null;
        topSpeed = 0;
      }
    }

    // Anticipación (principio 3): antes de un vuelo largo se echa hacia
    // atrás —un palmo, 130 ms— y solo entonces sale. Lo corto sale directo.
    let launch = null;
    // Adónde va el orbe, aunque aún esté en el aire: lo que `dodge()` vuelve
    // a comprobar cuando el subtítulo cambia de tamaño.
    let aim = null;
    // El rectángulo del subtítulo acoplado que está a punto de aparecer
    // (lo mide `measureCaption`); se olvida al ocultarlo.
    let pendingCap = null;
    function fly(to, spring = M.flight) {
      to = clearOfCaption(to);
      aim = to;
      orbSpring.params(spring);
      if (launch) launch.kill(), (launch = null);
      if (isReduced()) {
        flight = residual = null;
        orbSpring.jump(to);
        paintBody();
        return;
      }
      const was = arcOffset();
      if (Math.abs(was.x) + Math.abs(was.y) > 0.5) residual = { x: was.x, y: was.y, t0: performance.now() };
      const from = orbSpring.pos;
      const dx = to.x - from.x, dy = to.y - from.y;
      const len = Math.hypot(dx, dy);
      if (len > 60) {
        // Normal hacia arriba (y negativa en pantalla); en un vuelo vertical,
        // hacia el lado de fuera de la pantalla más cercano al centro.
        let nx = -dy / len, ny = dx / len;
        if (ny > 0 || (Math.abs(ny) < 0.2 && nx * (from.x - vw() / 2) < 0)) (nx = -nx), (ny = -ny);
        flight = { ex: to.x, ey: to.y, len, nx, ny, bow: Math.min(110, len * 0.16) };
      } else flight = null;
      const go = () => {
        launch = null;
        orbSpring.set(to);
        if (!raf) raf = requestAnimationFrame(loop);
      };
      if (len > 180 && orb && orb.anticipate) {
        orb.anticipate(dx, dy, 130);
        orbSpring.set({ x: from.x - (dx / len) * 14, y: from.y - (dy / len) * 14 });
        if (!raf) raf = requestAnimationFrame(loop);
        launch = gsap.delayedCall(0.13, go);
      } else go();
      paintBody();
    }

    // El orbe no se posa nunca sobre el texto que está diciendo.
    //
    // Los recorridos ya lo cuidan (`layout` sube o encoge el orbe para que
    // no pise el subtítulo), pero una respuesta libre deja el orbe en el
    // centro de la pantalla y el subtítulo acoplado crece hacia arriba desde
    // la barra: con una ficha de proyecto dentro llegaba a media pantalla y
    // el enjambre quedaba encima de la cita. Así que cualquier destino que
    // pise el subtítulo se recoloca, en este orden:
    //   1. encima del subtítulo, encogido lo justo para caber;
    //   2. al lado, en el margen más ancho;
    //   3. si no hay aire en ningún sitio (móvil con respuesta larga), en su
    //      ranura de la barra.
    // La reserva es la de `layout`: el disco visible más un cuarto, porque
    // las formas temáticas se salen de él.
    function clearOfCaption(pt) {
      // Solo el subtítulo acoplado: el que va en columna junto a un elemento
      // lo coloca `layout` con el orbe ya en cuenta, y su rectángulo
      // mientras cambia de paso sería el del paso anterior.
      if (!pt || caption.dataset.docked !== 'true' || isReduced()) return pt;
      const r = caption.hidden ? pendingCap : caption.getBoundingClientRect();
      if (!r) return pt;
      if (!r.width || !r.height) return pt;
      const G = gap(), full = orbVisible() * 1.25, rad = (full * pt.s) / 2;
      const hit = pt.x + rad > r.left - G * 0.5 && pt.x - rad < r.right + G * 0.5 && pt.y + rad > r.top - G * 0.5 && pt.y - rad < r.bottom + G * 0.5;
      if (!hit) return pt;
      const min = 0.3;
      const above = r.top - G * 0.5 - (header() + G * 0.5);
      if (above >= full * min) {
        const s = Math.min(pt.s, above / full);
        return { x: Math.min(vw() - (full * s) / 2 - G * 0.5, Math.max((full * s) / 2 + G * 0.5, pt.x)), y: r.top - G * 0.5 - (full * s) / 2, s };
      }
      const right = vw() - r.right, left = r.left;
      const side = Math.max(right, left) - G;
      if (side >= full * min) {
        const s = Math.min(pt.s, side / full);
        const x = right >= left ? r.right + G * 0.5 + (full * s) / 2 : r.left - G * 0.5 - (full * s) / 2;
        return { x, y: Math.max(header() + G * 0.5 + (full * s) / 2, r.top + (full * s) / 2), s };
      }
      return restPoint();
    }

    // El subtítulo crece mientras se escribe y cuando llegan las fichas: si
    // ahora pisa el destino del orbe, el orbe se aparta. Un salto corto, no
    // un vuelo: es hacer sitio, no ir a otra parte.
    let dodgeFrame = 0;
    function dodge() {
      if (dodgeFrame) return;
      dodgeFrame = requestAnimationFrame(() => {
        dodgeFrame = 0;
        if (!aim) return;
        const to = clearOfCaption(aim);
        if (to !== aim) fly(to, M.hop);
      });
    }
    if ('ResizeObserver' in window) new ResizeObserver(dodge).observe(caption);

    // Donde descansa: sobre la ranura del orbe en la barra de abajo.
    function restPoint() {
      const slot = dock.querySelector('.org-laiya-dock__slot');
      const r = slot.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, s: r.width / orbVisible() };
    }

    // Posado en la esquina del subtítulo acoplado: habla desde ahí.
    function perchPoint() {
      if (caption.hidden) return hoverPoint();
      const r = caption.getBoundingClientRect();
      const s = wide() ? 0.4 : 0.3;
      const ov = orbVisible() * s;
      return { x: Math.max(ov / 2 + 4, r.left + ov * 0.2), y: r.top - ov * 0.15, s };
    }

    // El centro: donde está LAIYA cuando está activa y no señala nada. Un
    // poco por encima de la mitad, para dejar sitio al subtítulo debajo.
    function centerPoint() {
      if (isReduced()) return restPoint();
      return { x: vw() / 2, y: Math.max(header() + bodySize() * 0.6, vh() * 0.38), s: wide() ? 1.35 : 0.9 };
    }

    // Cuando el visitante retoma la página: se aparta a la esquina, pequeña,
    // sin irse a la barra.
    function floatPoint() {
      if (isReduced()) return restPoint();
      const r = dock.getBoundingClientRect();
      const s = 0.42;
      return { x: vw() - gap() - (orbVisible() * s) / 2, y: r.top - gap() - (orbVisible() * s) / 2, s };
    }

    // Donde espera cuando habla sin señalar nada: encima de la barra.
    function hoverPoint() {
      const r = dock.getBoundingClientRect();
      const s = wide() ? 0.5 : 0.4;
      return { x: r.left + r.width / 2, y: r.top - gap() - (orbVisible() * s) / 2, s };
    }

    /* ----------------------------------------------- cámara y encuadre */

    const cam = { s: 1, tx: 0, ty: 0 };
    let camOn = false;

    function paintCam() {
      if (cam.s === 1 && cam.tx === 0 && cam.ty === 0) {
        main.style.transform = '';
        main.style.transformOrigin = '';
        return;
      }
      main.style.transformOrigin = '0 0';
      main.style.transform = `translate3d(${cam.tx}px, ${cam.ty}px, 0) scale(${cam.s})`;
    }

    const spot = { x: 0, y: 0, w: 0, h: 0, o: 0 };
    function paintSpot() {
      hole.style.transform = `translate3d(${spot.x}px, ${spot.y}px, 0)`;
      hole.style.width = `${spot.w}px`;
      hole.style.height = `${spot.h}px`;
      hole.style.opacity = spot.o;
      hole.hidden = spot.o <= 0.001;
      const W = vw(), H = vh(), x = spot.x, y = spot.y, w = spot.w, h = spot.h;
      const box = (el, l, t, ww, hh) => {
        el.style.transform = `translate3d(${l}px, ${t}px, 0)`;
        el.style.width = `${Math.max(0, ww)}px`;
        el.style.height = `${Math.max(0, hh)}px`;
      };
      box(panes[0], 0, 0, W, y);
      box(panes[1], 0, y + h, W, H - y - h);
      box(panes[2], 0, y, x, h);
      box(panes[3], x + w, y, W - x - w, h);
      lens.style.opacity = spot.o;
      lens.hidden = hole.hidden;
    }

    // Dónde está LAIYA ahora mismo: `rest` (en su ranura), `center`, `float`
    // (apartada en la esquina) o `stage` (señalando). Cualquier cambio de
    // tamaño la devuelve a SU sitio: antes volvía siempre al centro, y en un
    // móvil bastaba con que se escondiera la barra del navegador para que el
    // enjambre se plantara encima de lo que se estaba leyendo.
    let mode = 'rest';
    const veilState = { o: 0 };
    let veiled = false;
    function setVeil(on) {
      veiled = on;
      gsap.killTweensOf(veilState);
      veil.hidden = false;
      gsap.to(veilState, {
        o: on ? 1 : 0,
        duration: isReduced() ? M.moderate : M.slower,
        ease: 'none',
        onUpdate: () => (veil.style.opacity = veilState.o),
        onComplete: () => (veil.hidden = !on),
      });
    }

    // El rectángulo de un elemento SIN la cámara aplicada, en coordenadas de
    // pantalla. La cámara transforma <main> con origen 0 0, así que se
    // invierte: posición relativa a <main> dividida por la escala, más el
    // origen de <main> sin la traslación. Vale a mitad de un movimiento de
    // cámara, porque `cam` es siempre lo que está pintado.
    function baseRect(node) {
      const r = node.getBoundingClientRect();
      const m = main.getBoundingClientRect();
      const m0 = { x: m.left - cam.tx, y: m.top - cam.ty };
      return {
        x: m0.x + (r.left - m.left) / cam.s,
        y: m0.y + (r.top - m.top) / cam.s,
        w: r.width / cam.s,
        h: r.height / cam.s,
      };
    }

    // El mejor marco para un id: la sección entera si cabe; si no, el mayor
    // antecesor del encabezado que quepa. Así nunca se aísla media sección.
    function frameFor(target) {
      const node = typeof target === 'string' ? document.getElementById(target) : target;
      if (!node) return null;
      const room = (vh() - header()) * 0.72;
      const section = node.closest('section, article, nav') || node;
      if (section.getBoundingClientRect().height <= room) return section;
      let best = node;
      let cur = node.parentElement;
      while (cur && section.contains(cur) && cur !== section) {
        if (cur.getBoundingClientRect().height <= room) best = cur;
        else break;
        cur = cur.parentElement;
      }
      return best;
    }

    // La geometría completa de un compás: hacia dónde se desplaza la página,
    // cuánto se acerca la cámara, dónde queda el hueco, el orbe y el texto.
    function layout(node, captionBox) {
      const W = vw(), H = vh(), G = gap(), top = header() + G;
      const dockTop = dock.getBoundingClientRect().top;
      const r0 = baseRect(node);
      // Con movimiento reducido no hay columna ni vuelo: el texto se acopla
      // abajo y el orbe se queda en su ranura (07-accesibilidad: el
      // movimiento se limita al elemento enfocado, nada en la periferia).
      const cols = columnar();

      let zone, side = 'right';
      const capW = captionBox.w;
      if (cols) {
        // Columna para el texto en el lado con más aire.
        side = r0.x + r0.w / 2 > W / 2 + W * 0.08 ? 'left' : 'right';
        const col = capW + G * 2;
        zone = side === 'right' ? { x: G, y: top, w: W - col - G, h: dockTop - top - G } : { x: col, y: top, w: W - col - G, h: dockTop - top - G };
      } else {
        zone = { x: G * 0.75, y: top, w: W - G * 1.5, h: dockTop - captionBox.h - G * 2 - top };
      }

      // La cámara acerca lo pequeño y aleja lo grande: un marco más ancho que
      // la zona libre se reduce hasta caber entero (dolly out) en vez de
      // salirse por un lado. Con un suelo: por debajo de 0,6 ya no se lee.
      const maxScale = wide() ? 1.32 : 1.14;
      const fit = Math.min((zone.w * 0.94) / r0.w, (zone.h * 0.9) / r0.h);
      // Tumbado, la zona es media pantalla y las tarjetas la ocupan entera.
      let s = Math.max(lying() ? 0.5 : 0.6, Math.min(fit, maxScale));
      if (isReduced()) s = 1;

      // Desplazamiento de página: el centro del marco al centro de la zona.
      const docY = window.scrollY + r0.y;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - H);
      const wantCenterY = zone.y + zone.h / 2;
      let scrollTo = docY + r0.h / 2 - wantCenterY;
      if (r0.h * s > zone.h) scrollTo = docY - zone.y; // más alto que la zona: arriba
      scrollTo = Math.max(0, Math.min(maxScroll, scrollTo));
      const dy = window.scrollY - scrollTo;

      // Rect tras el desplazamiento, sin cámara.
      const r1 = { x: r0.x, y: r0.y + dy, w: r0.w, h: r0.h };
      const mr = main.getBoundingClientRect();
      const m0 = { x: mr.left - cam.tx, y: mr.top - cam.ty + dy };

      // Cámara: escala con origen en la esquina de <main> y traslación que
      // lleva el centro del marco al centro de la zona.
      const dest = { x: zone.x + zone.w / 2, y: r1.h * s > zone.h ? zone.y + (r1.h * s) / 2 : wantCenterY };
      // Traslación que lleva el centro del marco al centro de la zona.
      let tx = dest.x - m0.x - s * (r1.x + r1.w / 2 - m0.x);
      let ty = dest.y - m0.y - s * (r1.y + r1.h / 2 - m0.y);
      if (isReduced()) tx = ty = 0;

      const pad = G * 0.6;
      const R = {
        x: m0.x + tx + s * (r1.x - m0.x) - pad,
        y: m0.y + ty + s * (r1.y - m0.y) - pad,
        w: r1.w * s + pad * 2,
        h: r1.h * s + pad * 2,
      };
      // El hueco nunca sale de la pantalla: un marco más alto que la zona se
      // recorta por abajo.
      R.y = Math.max(header() + pad * 0.5, R.y);
      // Y acoplado, tampoco se mete debajo del subtítulo.
      R.h = Math.max(0, Math.min(R.h, (cols ? dockTop : dockTop - captionBox.h - G) - G * 0.5 - R.y));

      // Orbe y texto. Junto a un elemento el enjambre se encoge: el
      // protagonista es lo que señala, no él. Pero no tanto que su forma
      // —el año, la @, el pin— deje de leerse: 1/φ en escritorio.
      const near = wide() ? 0.618 : 0.46;
      // Las formas temáticas (texto, pin, escalera) se salen del disco de
      // 1/φ que mide `orbVisible`: se reserva un cuarto más para que no
      // pisen el hueco.
      const ov = orbVisible() * near * 1.25;
      let orbAt, capAt;
      if (cols) {
        const colX = side === 'right' ? Math.min(R.x + R.w + G, W - capW - G) : Math.max(G, R.x - G - capW);
        orbAt = { x: side === 'right' ? colX + ov / 2 : colX + capW - ov / 2, y: Math.max(top + ov / 2, R.y + ov / 2), s: near };
        capAt = { x: colX, y: orbAt.y + ov / 2 + G * 0.5 };
        capAt.y = Math.max(top, Math.min(capAt.y, dockTop - captionBox.h - G));
        // Un subtítulo largo sube para no meterse tras la barra; el orbe sube
        // con él y, si arriba no cabe entero, se encoge: nunca tapa el texto.
        const room = capAt.y - G * 0.5 - top;
        if (room < ov) {
          const k = Math.max(0.45, room / ov);
          orbAt.s = near * k;
          orbAt.y = top + (ov * k) / 2;
        } else orbAt.y = Math.min(orbAt.y, capAt.y - G * 0.5 - ov / 2);
      } else {
        // Sin columna (móvil): el orbe busca aire fuera del hueco —entre el
        // hueco y el subtítulo acoplado, o encima— y si no lo hay señala
        // desde su ranura. Antes se posaba en la esquina del hueco, y en una
        // pantalla estrecha esa esquina es texto que se está leyendo.
        const capTop = dockTop - captionBox.h - G;
        const below = capTop - (R.y + R.h);
        const above = R.y - top;
        const x = Math.min(W - ov / 2 - G * 0.5, Math.max(ov / 2 + G * 0.5, R.x + R.w - ov / 2));
        if (below >= ov * 0.9) orbAt = { x, y: R.y + R.h + below / 2, s: near };
        else if (above >= ov * 0.9) orbAt = { x, y: R.y - above / 2, s: near };
        else orbAt = restPoint();
        capAt = null; // acoplado sobre la barra
      }
      // Tumbado no hay alto para el orbe y el texto: él espera en su ranura.
      if (lying()) capAt.y = top;
      if (isReduced() || lying()) orbAt = restPoint();

      return { scrollTo, cam: isReduced() ? { s: 1, tx: 0, ty: 0 } : { s, tx, ty }, spot: R, orb: orbAt, caption: capAt, side };
    }

    /* ----------------------------------------------------------- tiempo */

    let runId = 0;
    let paused = false;
    // «Seguir» sigue ya: quien lo pulsa ha terminado de leer. Antes corría
    // entero el tiempo que faltaba, hasta doce segundos sin que pasara nada.
    let nudge = false;
    const live = new Set();

    function guard(id) {
      if (id !== runId) throw CANCEL;
    }

    function wait(ms, id, { pausable = false } = {}) {
      if (pausable) nudge = false;
      return new Promise((resolve, reject) => {
        let left = ms;
        let t0 = performance.now();
        const tick = () => {
          if (id !== runId) return reject(CANCEL);
          const now = performance.now();
          // Con la pestaña oculta el reloj no corre: rAF está parado y las
          // animaciones también, así que el guion espera a que vuelvan.
          if (!document.hidden && !(pausable && paused)) left -= now - t0;
          t0 = now;
          if (pausable && nudge) left = Math.min(left, 400);
          if (left <= 0) return resolve();
          timer = setTimeout(tick, Math.min(left, 120));
        };
        let timer = setTimeout(tick, Math.min(ms, 120));
      });
    }

    function tween(target, vars) {
      const { onDone, ...rest } = vars;
      const t = gsap.to(target, rest);
      live.add(t);
      t.eventCallback('onComplete', () => {
        live.delete(t);
        onDone && onDone();
      });
      return t;
    }

    function killAll() {
      live.forEach(t => t.kill());
      live.clear();
    }

    // Duración según distancia (04-teoria/timing.md): base × √(d / ref),
    // acotada entre los escalones slow y long.
    const travelTime = px => Math.min(M.long, Math.max(M.slow, M.slow * Math.sqrt(Math.abs(px) / 320)));

    /* -------------------------------------------------------- subtítulo */

    function holdFor(text, extra = 0) {
      // 05-tipografia: max(1500, 1000 + palabras × 500, caracteres / 12 × 1000)
      const words = (text.match(/\S+/g) || []).length;
      return Math.max(1500, 1000 + words * 500, (text.length / 12) * 1000) + extra;
    }

    function fillCaption(step, index, total) {
      delete caption.dataset.turning;
      el.text.textContent = '';
      el.blocks.innerHTML = step.blocks && step.blocks.length ? renderBlocks(step.blocks) : '';
      el.count.textContent = total > 1 ? `${index + 1} / ${total}` : '';
      // El pie está siempre, también en una respuesta suelta y en el último
      // paso: es la salida. Antes desaparecía justo al terminar, y la única
      // forma de recuperar la página era cerrar LAIYA entera.
      const last = index >= total - 1;
      const held = document.activeElement;
      el.next.hidden = el.pause.hidden = last;
      el.back.hidden = index <= 0;
      el.leave.textContent = last ? ui.toPage : ui.exit;
      // Si el foco estaba en un botón que ya no toca, pasa a la salida.
      if (held && held.hidden && caption.contains(held)) el.leave.focus({ preventScroll: true });
      el.body.scrollTop = 0;
      caption.dataset.docked = columnar() && step.node ? 'false' : 'true';
      // Con algo que enseñar, el texto ocupa menos (ver `_laiya.scss`).
      caption.dataset.pointing = String(!!step.node);
    }

    // El sitio que la barra le deja al subtítulo: cambia con las sugerencias,
    // con el teclado en pantalla y con la barra del navegador.
    function syncRoom() {
      const top = dock.getBoundingClientRect().top;
      const seen = window.visualViewport ? visualViewport.offsetTop : 0;
      const room = top - gap() * 0.6 - Math.max(header(), seen, 0) - gap() * 0.4;
      caption.style.setProperty('--laiya-dock-clear', `${vh() - top + gap() * 0.6}px`);
      caption.style.setProperty('--laiya-room', `${Math.max(0, room)}px`);
      // Tumbado y con el teclado abierto no queda alto ni para una línea: el
      // texto espera a que se cierre.
      caption.dataset.cramped = String(room < rem() * 5);
    }
    if ('ResizeObserver' in window) new ResizeObserver(syncRoom).observe(dock);

    function measureCaption(step, index, total) {
      fillCaption(step, index, total);
      if (caption.dataset.docked === 'true') placeCaption(null);
      else syncRoom();
      el.text.textContent = step.text;
      const prevHidden = caption.hidden;
      caption.hidden = false;
      caption.style.visibility = 'hidden';
      const r = caption.getBoundingClientRect();
      // Acoplado, su sitio ya es el definitivo: el orbe puede apartarse de él
      // antes de que aparezca, en vez de llegar al centro y tener que saltar.
      pendingCap = caption.dataset.docked === 'true' ? { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height } : null;
      caption.style.visibility = '';
      caption.hidden = prevHidden;
      el.text.textContent = '';
      return { w: r.width, h: r.height };
    }

    function placeCaption(at) {
      if (at) {
        caption.style.transform = `translate3d(${at.x}px, ${at.y}px, 0)`;
        caption.dataset.docked = 'false';
      } else {
        // Acoplado: justo encima de la barra, sugerencias incluidas.
        caption.style.transform = '';
        syncRoom();
        caption.dataset.docked = 'true';
      }
    }

    let textSince = 0;
    // Lo que se está diciendo ahora, para que un aparte espere a que acabe.
    let speaking = Promise.resolve();
    // La frase entera que se está escribiendo, para poder completarla si algo
    // la corta; y la prisa: si llega otra pregunta, no se espera a que acabe.
    let line = '';
    let hurry = false;
    function speak(text, id) {
      const p = say(text, id);
      speaking = p.catch(() => {});
      return p;
    }
    // Texto de los bloques para el lector. No vale `innerText`: mientras el
    // subtítulo entra está en visibility:hidden y devuelve vacío; y
    // `textContent` pega las fichas sin espacio («Who built itThe business»).
    function plainText(node) {
      const walk = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, {
        acceptNode: n => (n.parentElement && n.parentElement.closest('[aria-hidden="true"]') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
      });
      const out = [];
      while (walk.nextNode()) out.push(walk.currentNode.nodeValue);
      return out.join(' ').replace(/\s+/g, ' ').trim();
    }

    async function say(text, id) {
      textSince = performance.now();
      line = text;
      // El lector oye la frase Y lo que la acompaña (cita, ficha, extracto,
      // contacto): la entradilla sola («Las cifras, tal como se publicaron:»)
      // no contesta nada. La voz sintetizada sigue leyendo solo la frase.
      announce(text, plainText(el.blocks));
      onState('speaking');
      if (isReduced()) {
        el.text.textContent = text;
        await wait(120, id);
        onState('idle');
        return;
      }
      const words = text.split(/(\s+)/);
      for (const w of words) {
        guard(id);
        if (hurry) {
          el.text.textContent = text;
          break;
        }
        el.text.textContent += w;
        if (w.trim()) {
          orb && orb.pulse(0.45 + Math.random() * 0.4);
          await wait(30 + Math.random() * 26, id);
        }
      }
      onState('idle');
    }

    async function showCaption(id) {
      const turning = caption.dataset.turning === 'true';
      delete caption.dataset.turning;
      caption.hidden = false;
      gsap.killTweensOf(caption);
      if (isReduced() || turning) {
        gsap.set(caption, { autoAlpha: 1 });
        return;
      }
      gsap.set(caption, { autoAlpha: 0 });
      tween(caption, { autoAlpha: 1, duration: M.slow, ease: M.enter });
      el.text.animate?.([{ transform: `translateY(${gap() * 0.3}px)` }, { transform: 'none' }], { duration: M.slow * 1000, easing: 'cubic-bezier(0,0,.3,1)' });
      guard(id);
    }

    function hideCaption(quick = false) {
      pendingCap = null;
      gsap.killTweensOf(caption);
      if (caption.hidden) return;
      if (isReduced() || quick) {
        caption.hidden = true;
        return;
      }
      tween(caption, { autoAlpha: 0, duration: M.moderate * 0.8, ease: M.exit, onDone: () => (caption.hidden = true) });
    }

    /* ---------------------------------------------------------- compases */

    function setScroll(y) {
      const html = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      window.scrollTo(0, y);
      root.style.scrollBehavior = html;
    }

    // Ajuste fino: lo que se calculó antes de mover nada puede no coincidir
    // con dónde ha quedado el elemento —una sección fijada con
    // ScrollTrigger, un sticky, una imagen que cargó tarde, una pestaña que
    // estuvo oculta—. Se mide de verdad y el hueco se corrige sobre la marcha.
    let current = null;
    let plan = null;
    // Dónde quedó la página al llegar. Si se mueve sin que LAIYA la mueva
    // —la inercia de un gesto, tocar la barra de estado en un iPhone—, el
    // marco se quedaría señalando otra cosa.
    let settledY = null;
    function refit(node, want) {
      if (!node || !node.isConnected) return;
      const real = node.getBoundingClientRect();
      const pad = gap() * 0.6;
      const box = { x: real.left - pad, y: real.top - pad, w: real.width + pad * 2, h: real.height + pad * 2 };
      // Si el elemento no ha quedado donde se planeó —una tarjeta que aún
      // volvía de su sitio al medir, un ScrollTrigger—, se corrige la CÁMARA
      // y no solo el hueco: el subtítulo y el orbe ya están colocados para
      // ese sitio. En vertical solo si el plan no se recortó (marco alto).
      if (want && camOn && !isReduced()) {
        const dx = want.x - box.x;
        const dy = Math.abs(want.h - box.h) < 4 ? want.y - box.y : 0;
        if (Math.abs(dx) + Math.abs(dy) > 8) {
          tween(cam, { tx: cam.tx + dx, ty: cam.ty + dy, duration: M.slow, ease: M.standard, onUpdate: paintCam });
          box.x += dx;
          box.y += dy;
        }
      }
      const top = Math.max(header() + pad * 0.5, box.y);
      const fix = { x: box.x, y: top, w: box.w, h: Math.max(0, Math.min(box.h - (top - box.y), floorOf(want) - top)) };
      if (Math.abs(fix.x - spot.x) + Math.abs(fix.y - spot.y) + Math.abs(fix.w - spot.w) + Math.abs(fix.h - spot.h) > 6) {
        tween(spot, { ...fix, duration: isReduced() ? 0 : M.slow, ease: M.standard, onUpdate: paintSpot });
      }
    }
    // Hasta dónde puede bajar el hueco: lo planeado o, si ya se está
    // hablando, el subtítulo acoplado; si no, la barra.
    function floorOf(want) {
      const docked = caption.dataset.docked === 'true';
      if (want && docked) return want.y + want.h;
      return (docked && !caption.hidden ? caption : dock).getBoundingClientRect().top - gap() * 0.5;
    }
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && root.classList.contains('syx-laiya-staging')) requestAnimationFrame(() => refit(current, plan));
    });

    async function beat(step, i, total, id) {
      const box = measureCaption(step, i, total);
      if (!step.node) {
        // Sin elemento en esta página: LAIYA ocupa el centro, la página se
        // retira detrás del velo y el texto aparece debajo.
        releaseCamera(true);
        setVeil(true);
        undoFx();
        mode = 'center';
        if (step.shape && orb) orb.shape(step.shape);
        // Si sube desde la barra, el texto espera a que haya pasado: si no,
        // el enjambre cruza por encima de la frase mientras se escribe.
        const fromBelow = orbSpring.pos.y > vh() * 0.62 && !isReduced();
        fly(centerPoint(), M.hop);
        placeCaption(null);
        if (fromBelow) await wait(M.slower * 650, id);
        await showCaption(id);
        if (step.fx && step.fx.includes('tremble') && !isReduced()) fxUndo.push(fx.tremble(el.text));
        orb && orb.tint(0.25);
        if (step.special === 'gravity') return gravityBeat(step, id);
        await speak(step.text, id);
        return;
      }

      // Lo que el compás anterior le hizo a la página se deshace ANTES de
      // medir, y de golpe: un titular partido en palabras o una tarjeta a
      // medio volver a su sitio miden distinto que el original.
      undoFx(true);
      mode = 'stage';
      current = plan = settledY = null;
      const L = layout(step.node, box);
      const firstSpot = spot.o < 0.05;
      const travel = travelTime(window.scrollY - L.scrollTo + (L.orb.y - orbSpring.pos.y));
      root.classList.add('syx-laiya-staging');

      // Compás 1 — viaje. Protagonista: el orbe. La página se desplaza con él.
      const moving = [];
      undoFx();
      setVeil(false);
      onState('thinking');
      orb && orb.tint(0.75);
      if (step.shape && orb) orb.shape(step.shape);
      // Acoplado, el cuadro no se va entre paso y paso: se vacía y sus
      // mandos se quedan quietos bajo el dedo. Al esconderse, el segundo toque
      // de «Siguiente, Siguiente» caía en la página.
      if (!caption.hidden && caption.dataset.docked === 'true') {
        gsap.killTweensOf(caption);
        gsap.set(caption, { autoAlpha: 1 });
        caption.dataset.turning = 'true';
      } else hideCaption();
      fly(L.orb, M.flight);

      if (isReduced()) {
        setScroll(L.scrollTo);
      } else {
        const proxy = { y: window.scrollY };
        moving.push(tween(proxy, { y: L.scrollTo, duration: travel, ease: M.standard, onUpdate: () => setScroll(proxy.y) }));
      }

      // Compás 2 — encuadre y aislamiento, anclado al 40 % del viaje.
      await wait(isReduced() ? 0 : travel * 400, id);
      camOn = true;
      if (isReduced()) {
        Object.assign(cam, L.cam);
        paintCam();
        Object.assign(spot, { x: L.spot.x, y: L.spot.y, w: L.spot.w, h: L.spot.h });
        paintSpot();
        tween(spot, { o: 1, duration: M.moderate, ease: 'none', onUpdate: paintSpot });
      } else {
        moving.push(tween(cam, { ...L.cam, duration: Math.max(M.slower, travel), ease: M.emphasized, onUpdate: paintCam }));
        if (firstSpot) {
          // Entra desde un poco más grande y se cierra sobre el marco
          // (shared axis Z: lo que llega viene de delante).
          const grow = gap();
          Object.assign(spot, { x: L.spot.x - grow, y: L.spot.y - grow, w: L.spot.w + grow * 2, h: L.spot.h + grow * 2 });
          paintSpot();
        }
        // También si «Siguiente» cortó el paso anterior a medio encender: si
        // no, el foco se quedaba a media luz.
        if (spot.o < 1) tween(spot, { o: 1, duration: M.slower, ease: 'none', onUpdate: paintSpot });
        tween(spot, { x: L.spot.x, y: L.spot.y, w: L.spot.w, h: L.spot.h, duration: Math.max(M.slower, travel), ease: M.emphasized, onUpdate: paintSpot });
      }
      root.dataset.laiyaSide = L.side;

      await wait(isReduced() ? 60 : Math.max(M.slower, travel) * 1000 * 0.7, id);
      // El ajuste se mide con la cámara y el scroll ya quietos: medir a mitad
      // de movimiento corregiría hacia un sitio que todavía va a cambiar.
      await Promise.all(moving.map(t => new Promise(r => (t.isActive() ? t.eventCallback('onInterrupt', r).then(r) : r()))));
      guard(id);

      // Ajuste fino sobre la posición real (ver `refit`).
      current = step.node;
      plan = L.spot;
      settledY = window.scrollY;
      refit(step.node, plan);

      // Compás 3 — llegada: destello breve, pasada de escáner y texto. El
      // tinte se queda alto: sobre el velo navy, el azul de núcleo no se ve.
      orb && orb.tint(0.65);
      orb && orb.flash();
      // Una cifra hecha de partículas es para enseñarla con orgullo: quieta,
      // nítida y brillante.
      if (orb && /^text:.*\d/.test(step.shape || '')) orb.setMood('proud');
      if (!isReduced()) {
        hole.classList.remove('is-scanning');
        void hole.offsetWidth;
        hole.classList.add('is-scanning');
      }
      if (!isReduced()) {
        fxUndo.push(fx.ripple(orbSpring.to.x, orbSpring.to.y));
        for (const name of step.fx || []) if (fx[name] && name !== 'tremble') fxUndo.push(fx[name](step.node));
      }
      placeCaption(L.caption);
      await showCaption(id);
      await speak(step.text, id);
    }

    // La página se viene abajo, LAIYA lo cuenta y la vuelve a montar.
    async function gravityBeat(step, id) {
      if (isReduced()) {
        await speak(step.text, id);
        if (step.after) await speak(' ' + step.after, id);
        return;
      }
      setVeil(false);
      mode = 'float';
      fly(floatPoint(), M.flight);
      orb && orb.burst();
      orb && orb.setMood('mischief', 30000);
      const rebuild = fx.gravity();
      // Si la escena se corta (Escape, cerrar, otra pregunta), el deshacer
      // la vuelve a montar: una página en el suelo no se queda en el suelo.
      fxUndo.push(instant => rebuild(instant));
      await speak(step.text, id);
      // Tiempo para jugar con los escombros: 5 s como mínimo y, mientras el
      // visitante los coja y los lance, 3 s más desde el último toque, hasta
      // un máximo de 20 s.
      const t0 = performance.now();
      while (performance.now() - t0 < 20000) {
        const until = Math.max(t0 + 5000, (rebuild.touched || 0) + 3000);
        if (performance.now() >= until) break;
        await wait(250, id);
      }
      onState('thinking');
      await rebuild();
      orb && orb.setMood('happy');
      if (step.after) {
        el.text.textContent = '';
        await speak(step.after, id);
      }
      mode = 'center';
      fly(centerPoint(), M.hop);
    }

    // La escena en curso y el paso en el que está: la guía pregunta por
    // ellos para contestar sobre lo que se ve, y para ir atrás o repetir.
    let scene0 = null;
    let at = -1;
    let beating = Promise.resolve();
    // Dónde estaba leyendo el visitante cuando LAIYA empezó a mover la
    // página, para poder devolverlo allí. Una escena nueva después de haber
    // salido de la anterior parte de donde esté ahora.
    let origin = null;
    let left = false;
    async function play(scene, { from = 0, hold = false } = {}) {
      const id = ++runId;
      if (origin === null || (left && scene !== scene0)) origin = window.scrollY;
      left = false;
      hurry = false;
      scene0 = scene;
      orb && orb.stay && orb.stay(true);
      paused = hold;
      syncPause();
      killAll();
      root.classList.add('syx-laiya-active');
      try {
        const steps = scene.steps;
        for (let i = Math.max(0, Math.min(from, steps.length - 1)); i < steps.length; i++) {
          guard(id);
          at = i;
          onStep && onStep(steps[i], i, steps.length);
          const b = beat(steps[i], i, steps.length, id);
          beating = b.catch(() => {});
          await b;
          if (orb && scene.mood && i === 0) orb.setMood(scene.mood);
          const more = i < steps.length - 1;
          const extra = steps[i].blocks && steps[i].blocks.length ? 2500 : 0;
          // El tiempo de lectura cuenta desde que el texto empieza a aparecer:
          // mientras se escribe ya se está leyendo.
          if (more) await wait(Math.max(600, holdFor(steps[i].text, extra) - (performance.now() - textSince)), id, { pausable: true });
        }
      } catch (e) {
        if (e !== CANCEL) throw e;
      } finally {
        // Terminado (y no sustituido por otra escena): ya puede dormirse.
        if (id === runId && orb && orb.stay) orb.stay(false);
      }
    }

    /* ---------------------------------------------------------- apartes */

    // Un aparte: LAIYA contesta sobre lo que está señalando sin moverse. El
    // recorrido se queda en pausa (Siguiente lo reanuda) y el subtítulo
    // cambia de contenido en su sitio; si crece, sube lo justo para no
    // meterse detrás de la barra.
    let asides = 0;
    async function aside({ text, blocks = [], node = null }) {
      const id = runId;
      const mine = ++asides;
      paused = true;
      syncPause();
      // Quien pregunta ya no está leyendo: la frase en curso se completa de
      // golpe en vez de hacerle esperar. Y si pregunta dos veces seguidas,
      // manda la última: antes las dos respuestas se escribían mezcladas.
      hurry = true;
      await beating;
      await speaking;
      if (id !== runId || mine !== asides) return;
      hurry = false;
      // Si lo que se cita está en otro sitio —más abajo en una sección alta,
      // u otra sección del caso—, la cámara va allí sin salir del recorrido:
      // el paso sigue siendo el mismo y «Siguiente» continúa desde él.
      if (node && scene0) {
        const total = scene0.steps.length;
        const prev = scene0.steps[at] || {};
        const b = beat({ node, text, blocks, shape: prev.shape, fx: ['marks'], anchor: prev.anchor }, Math.max(0, at), total, id);
        beating = b.catch(() => {});
        try {
          await b;
        } catch (e) {
          if (e !== CANCEL) throw e;
        }
        return;
      }
      el.blocks.innerHTML = blocks.length ? renderBlocks(blocks) : '';
      el.text.textContent = '';
      el.body.scrollTop = 0;
      caption.hidden = false;
      gsap.killTweensOf(caption);
      gsap.set(caption, { autoAlpha: 1 });
      if (caption.dataset.docked === 'false') {
        const r = caption.getBoundingClientRect();
        const max = dock.getBoundingClientRect().top - gap() - r.height;
        if (r.top > max) caption.style.transform = `translate3d(${r.left}px, ${Math.max(header() + gap(), max)}px, 0)`;
      }
      orb && orb.flash();
      try {
        await (beating = speak(text, id));
      } catch (e) {
        if (e !== CANCEL) throw e;
      }
    }

    const here = () => {
      if (!scene0 || at < 0 || !root.classList.contains('syx-laiya-staging')) return null;
      const step = scene0.steps[at];
      return step ? { step, index: at, total: scene0.steps.length, anchor: step.anchor || null, steps: scene0.steps } : null;
    };
    const jump = (i, hold = false) => scene0 && play(scene0, { from: i, hold });
    // Siguiente manda siempre, también a mitad de frase o de vuelo. Antes solo
    // valía en la espera entre pasos: el resto del tiempo el botón estaba a la
    // vista y no hacía nada. Devuelve si había adónde ir.
    function next() {
      if (!scene0 || at >= scene0.steps.length - 1) return false;
      jump(at + 1);
      return true;
    }

    /* ------------------------------------------------------ liberación */

    function releaseCamera(keepCaption = false) {
      current = plan = settledY = null;
      killAll();
      undoFx();
      root.classList.remove('syx-laiya-staging');
      delete root.dataset.laiyaSide;
      hole.classList.remove('is-scanning');
      const done = () => {
        camOn = false;
        cam.s = 1;
        cam.tx = cam.ty = 0;
        paintCam();
      };
      if (isReduced()) {
        done();
        spot.o = 0;
        paintSpot();
      } else {
        // Salida al ~80 % de la entrada, con curva de salida.
        if (camOn) tween(cam, { s: 1, tx: 0, ty: 0, duration: M.slower * 0.8, ease: M.emphasizedExit, onUpdate: paintCam, onDone: done });
        else done();
        tween(spot, { o: 0, duration: M.slow, ease: 'none', onUpdate: paintSpot });
      }
      if (!keepCaption) hideCaption();
    }

    // ¿Hay algo de LAIYA entre el visitante y la página? El foco o el velo.
    const covering = () => veiled || root.classList.contains('syx-laiya-staging');

    // Lo que hace el visitante manda: rueda, gesto o teclas de desplazamiento
    // cortan la escena en el acto y devuelven la página (nunca se anima
    // contra un scroll del usuario — 02-proposito). Vale también para el
    // velo: si no, la página corría borrosa detrás de una respuesta suelta.
    function interrupt() {
      if (covering()) letGo(!wide());
    }

    // Soltar la página. `quiet`: LAIYA se calla y vuelve a su ranura; es lo
    // que hace el botón de salir y, en un móvil, también un scroll, porque el
    // texto acoplado tapaba media pantalla de lo que se quería leer. Si no,
    // la frase se queda, entera, acoplada sobre la barra.
    function letGo(quiet) {
      runId++;
      left = true;
      el.text.textContent = line;
      delete caption.dataset.turning;
      releaseCamera(!quiet);
      setVeil(false);
      onState('idle');
      if (!quiet && !caption.hidden) placeCaption(null);
      mode = quiet ? 'rest' : 'float';
      if (quiet) {
        root.classList.remove('syx-laiya-active');
        orb && orb.shape('sphere');
        orb && orb.stay && orb.stay(false);
      }
      requestAnimationFrame(settle);
      // El recorrido no se olvida: la escena y el paso se quedan para que
      // «sigue» lo retome donde estaba.
      if (onInterrupt && scene0)
        onInterrupt({ quiet, index: at, total: scene0.steps.length, moved: origin !== null && Math.abs(window.scrollY - origin) > vh() / 2 });
    }
    const leave = () => letGo(true);

    // Cada modo tiene su sitio; señalando, lo coloca `layout`.
    function settle() {
      if (mode === 'rest') fly(restPoint());
      else if (mode === 'center') fly(centerPoint());
      else if (mode === 'float') fly(floatPoint());
    }

    // De vuelta a donde estaba antes de que LAIYA moviera la página.
    function goBack() {
      const y = origin;
      if (covering() || !caption.hidden) leave();
      origin = null;
      if (y !== null) window.scrollTo({ top: y, behavior: isReduced() ? 'instant' : 'smooth' });
    }

    window.addEventListener(
      'scroll',
      () => settledY !== null && Math.abs(window.scrollY - settledY) > vh() / 4 && interrupt(),
      { passive: true },
    );

    // Tocar lo apagado es salir, no pulsar lo que hay debajo: el foco y el
    // velo dejan pasar el puntero, y un toque «para quitarlo» abría un enlace
    // que no se leía. Lo iluminado sí se puede pulsar. Se decide al bajar el
    // dedo, porque el foco que ese mismo toque mueve ya corta la escena.
    let shielded = false;
    document.addEventListener(
      'pointerdown',
      e => {
        const t = e.target;
        shielded = covering() && !dock.contains(t) && !caption.contains(t) && !(current && current.contains(t));
      },
      true,
    );
    document.addEventListener(
      'click',
      e => {
        // `detail` 0: un clic de teclado, que no viene de ningún toque.
        if (!shielded || e.detail === 0) return;
        shielded = false;
        e.preventDefault();
        e.stopPropagation();
        // Mientras viaja de un paso a otro el toque no llega a la página,
        // pero tampoco la echa: suele ser un «Siguiente» repetido.
        if (covering() && !(mode === 'stage' && !current)) leave();
      },
      true,
    );
    const NAV_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']);
    window.addEventListener('wheel', interrupt, { passive: true });
    // En un móvil, un roce no es un scroll: solo corta un arrastre de verdad
    // (un dedo que se mueve más de 24 px), y nunca sobre la barra o el texto.
    let touchY = null;
    window.addEventListener('touchstart', e => (touchY = e.touches[0] ? e.touches[0].clientY : null), { passive: true });
    window.addEventListener(
      'touchmove',
      e => {
        if (dock.contains(e.target) || caption.contains(e.target)) return;
        const y = e.touches[0] ? e.touches[0].clientY : null;
        if (touchY == null || y == null || Math.abs(y - touchY) > 24) interrupt();
      },
      { passive: true },
    );
    // Espacio sobre un botón o un enlace lo activa: no es desplazarse. Si se
    // cortara la escena en el keydown, Pausa o Siguiente desaparecerían
    // antes de su propio clic. Tampoco corta nada dentro de la barra o del
    // subtítulo.
    const OWN_KEYS = 'input, textarea, select, button, a[href], summary, [role="button"], [contenteditable="true"]';
    window.addEventListener('keydown', e => {
      if (!NAV_KEYS.has(e.key)) return;
      const t = e.target;
      if (t.closest && (t.closest(OWN_KEYS) || dock.contains(t) || caption.contains(t))) return;
      interrupt();
    });
    // Tabular por la página con la escena puesta: el foco no puede quedar
    // debajo de la lente o del velo, donde su anillo no se ve (WCAG 2.4.7).
    // Llegar con el teclado a algo de la página es otra forma de decir
    // «déjame a mí»: se corta la escena y se retira el velo.
    document.addEventListener('focusin', e => {
      const t = e.target;
      if (!t || t === document.body || dock.contains(t) || caption.contains(t)) return;
      if (!root.classList.contains('syx-laiya-active') || shielded) return;
      interrupt();
    });
    // Redimensionar no corta el recorrido: cuando la ventana se queda
    // quieta, el paso actual se vuelve a encuadrar con las medidas nuevas, y
    // si estaba en pausa sigue en pausa. Un cambio solo de alto y pequeño es
    // la barra del navegador, y uno grande con el campo en uso, el teclado:
    // ahí basta con ajustar el hueco, sin volver a contar el paso.
    let resizeTimer = 0;
    let lastW = vw(), lastH = vh();
    window.addEventListener('resize', () => {
      const dw = Math.abs(root.clientWidth - lastW), dh = Math.abs(vh() - lastH);
      lastW = root.clientWidth;
      lastH = vh();
      syncRoom();
      if (!root.classList.contains('syx-laiya-staging')) return settle();
      if (!dw && (dh < vh() / 4 || dock.contains(document.activeElement))) return reflow();
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => root.classList.contains('syx-laiya-staging') && jump(at, paused), 260);
    });

    // La barra ha cambiado de sitio (teclado, barra del navegador): texto,
    // hueco y orbe la siguen.
    function reflow() {
      syncRoom();
      if (mode !== 'stage') settle();
      else if (current) refit(current);
    }

    /* -------------------------------------------------- pausa y salto */

    function syncPause() {
      el.pause.setAttribute('aria-pressed', String(paused));
      el.pause.querySelector('span').textContent = paused ? ui.resume : ui.pause;
    }
    caption.addEventListener('click', e => {
      const t = e.target.closest('[data-laiya], [data-goto]');
      if (!t) return;
      if (t.dataset.goto) {
        // Ctrl/⌘/Mayús+clic o clic central: lo que el navegador haga con un
        // enlace (pestaña o ventana nueva). Solo el clic normal cruza el portal.
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        const [f, hash] = t.dataset.goto.split('#');
        return onGoto(f, hash || null);
      }
      if (t.dataset.laiya === 'pause') {
        paused = !paused;
        nudge = !paused;
        syncPause();
      } else if (t.dataset.laiya === 'next') next();
      else if (t.dataset.laiya === 'back') jump(Math.max(0, at - 1));
      else if (t.dataset.laiya === 'leave') leave();
    });

    /* ---------------------------------------------------------- portal */

    // Ir a otra página: el orbe se abre hasta cubrir la pantalla, se navega,
    // y en la página nueva se cierra de vuelta al orbe (container transform).
    function portalOut(href) {
      const p = orbSpring.pos;
      // Con la página nueva en camino esta queda tapada. Si no llega —sin
      // cobertura, o porque se ha parado la carga—, se destapa: no hay otra
      // forma de volver a ella.
      const go = () => {
        location.href = href;
        setTimeout(() => {
          reset();
          onStuck && onStuck();
        }, 8000);
      };
      const radius = Math.hypot(Math.max(p.x, vw() - p.x), Math.max(p.y, vh() - p.y));
      portal.style.setProperty('--laiya-portal-x', `${p.x}px`);
      portal.style.setProperty('--laiya-portal-y', `${p.y}px`);
      portal.hidden = false;
      try {
        sessionStorage.setItem('laiya:portal', JSON.stringify({ x: p.x / vw(), y: p.y / vh() }));
      } catch {}
      if (isReduced()) {
        gsap.fromTo(portal, { autoAlpha: 0, '--laiya-portal-r': `${radius}px` }, { autoAlpha: 1, duration: M.moderate, ease: 'none', onComplete: go });
        return;
      }
      orb && orb.tint(1);
      gsap.fromTo(portal, { autoAlpha: 1, '--laiya-portal-r': '0px' }, { '--laiya-portal-r': `${radius}px`, duration: M.slow * 1.25, ease: M.emphasizedExit, onComplete: go });
    }

    function portalIn() {
      let from = null;
      try {
        from = JSON.parse(sessionStorage.getItem('laiya:portal'));
        sessionStorage.removeItem('laiya:portal');
      } catch {}
      if (!from) return Promise.resolve();
      const x = from.x * vw(), y = from.y * vh();
      const radius = Math.hypot(Math.max(x, vw() - x), Math.max(y, vh() - y));
      const to = restPoint();
      portal.style.setProperty('--laiya-portal-x', `${to.x}px`);
      portal.style.setProperty('--laiya-portal-y', `${to.y}px`);
      portal.hidden = false;
      return new Promise(resolve => {
        if (isReduced()) {
          gsap.fromTo(portal, { autoAlpha: 1, '--laiya-portal-r': `${radius}px` }, { autoAlpha: 0, duration: M.moderate, ease: 'none', onComplete: () => ((portal.hidden = true), resolve()) });
          return;
        }
        gsap.fromTo(portal, { autoAlpha: 1, '--laiya-portal-r': `${radius * 1.05}px` }, { '--laiya-portal-r': '0px', duration: M.slower, ease: M.emphasized, onComplete: () => ((portal.hidden = true), resolve()) });
      });
    }

    // Deja la página limpia de golpe, sin animar: portal, cámara, lente,
    // velo, efectos y clases. Para cuando el navegador devuelve la página
    // desde la bfcache (botón Atrás tras cruzar el portal) tal como se
    // quedó: tapada por el portal y con la cámara puesta.
    function reset() {
      runId++;
      current = plan = settledY = null;
      killAll();
      undoFx(true);
      gsap.killTweensOf(portal);
      portal.removeAttribute('style');
      portal.hidden = true;
      camOn = false;
      cam.s = 1;
      cam.tx = cam.ty = 0;
      paintCam();
      spot.o = 0;
      paintSpot();
      hole.classList.remove('is-scanning');
      hideCaption(true);
      gsap.killTweensOf(veilState);
      veiled = false;
      mode = 'rest';
      veilState.o = 0;
      veil.style.opacity = 0;
      veil.hidden = true;
      root.classList.remove('syx-laiya-staging', 'syx-laiya-active');
      delete root.dataset.laiyaSide;
      orb && orb.shape('sphere');
      fly(restPoint());
      orbSpring.jump(restPoint());
    }

    /* --------------------------------------------------------- arranque */

    fly(restPoint());
    orbSpring.jump(restPoint());
    paintBody();
    paintSpot();

    return {
      body,
      canvas: body.querySelector('canvas'),
      frameFor,
      play,
      attachOrb(o) {
        orb = o;
      },
      // Despierta: sale de la ranura y se queda flotando sobre la barra.
      wake() {
        setVeil(true);
        mode = 'center';
        fly(centerPoint(), M.hop);
        orb && orb.flash();
      },
      sleep() {
        runId++;
        left = true;
        mode = 'rest';
        releaseCamera();
        setVeil(false);
        root.classList.remove('syx-laiya-active');
        orb && orb.shape('sphere');
        fly(restPoint(), M.flight);
      },
      reset,
      settle,
      reflow,
      interrupt,
      leave,
      goBack,
      // ¿Hay algo que quitar de en medio antes de cerrar?
      showing: () => covering() || !caption.hidden,
      busy: () => root.classList.contains('syx-laiya-staging'),
      current: here,
      aside,
      next,
      // Saltar a un paso de la escena en curso (la guía, cuando la pregunta
      // nombra otro paso del recorrido).
      jumpTo: i => scene0 && i >= 0 && i < scene0.steps.length && jump(i),
      back: () => scene0 && jump(Math.max(0, at - 1)),
      again: () => scene0 && jump(at),
      // Lo que se recuerda del último recorrido aunque una interrupción lo
      // haya cortado: para retomarlo con «sigue».
      last: () => (scene0 && at >= 0 && scene0.steps.length > 1 ? { index: at, total: scene0.steps.length, anchor: (scene0.steps[at] || {}).anchor || null } : null),
      resume: () => scene0 && jump(Math.max(0, at)),
      pause() {
        paused = true;
        syncPause();
      },
      thinking() {
        onState('thinking');
        orb && orb.tint(0);
      },
      portalOut,
      portalIn,
      motion: M,
    };
  }

  window.LaiyaStage = { create };
})();
