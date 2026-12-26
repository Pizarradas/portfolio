/* Los gráficos de un artículo de «Writing», contados una vez.
 *
 * Cada gráfico llega dibujado en su estado final: es lo que se ve sin JS, con
 * «reducir movimiento», con ahorro de datos o al imprimir. Aquí solo se vuelve a
 * recorrer el camino hasta ese estado cuando el gráfico entra en pantalla. El
 * movimiento dice lo mismo que el gráfico:
 *
 *   puntos     la guía parecía llena; la comprobación pasa y la deja vacía
 *   carriles   pasan los meses, de marzo a diciembre
 *   casillas   se ejecuta una tarea, y luego otra
 *   versiones  los proyectos se acumulan sobre la versión que usaron
 *   tablero    se lee en orden: pieza, flecha, pieza; y con ratón, señalar una
 *              pieza enseña su camino
 *
 * Nada dura más de tres segundos y medio ni se repite (WCAG 2.2.2). GSAP se pide
 * solo si va a hacer falta.
 */
(() => {
  'use strict';

  const figures = [...document.querySelectorAll('.org-article .mol-case-figure')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  if (!figures.length || calm.matches || navigator.connection?.saveData || !('IntersectionObserver' in window)) return;

  const vendor = new URL('vendor/gsap.min.js', document.currentScript.src).href;

  const TELL = {
    '.mol-ghost-dots': (svg, tl) => {
      const full = svg.querySelector('.mol-ghost-dots__full');
      const scan = svg.querySelector('.mol-ghost-dots__scan');
      const width = svg.viewBox.baseVal.width;
      tl.set([full, scan], { opacity: 1 }, 0)
        // La trama está fijada al dibujo, así que recortar la capa por la
        // izquierda no mueve los círculos: solo los vacía.
        .fromTo(full, { attr: { x: 0, width } }, { attr: { x: width, width: 0 }, duration: 2.2, ease: 'power1.inOut' }, 0.3)
        .fromTo(scan, { x: 0 }, { x: width, duration: 2.2, ease: 'power1.inOut' }, 0.3)
        .to(scan, { opacity: 0, duration: 0.2 });
    },
    '.mol-lanes': (chart, tl) => {
      const MONTH = 0.22;
      chart.querySelectorAll('.mol-lanes__track i').forEach(bar => {
        const [from, to] = [bar.style.gridColumnStart, bar.style.gridColumnEnd].map(Number);
        // Recorte y no escala: escalado, el trazo discontinuo se deforma.
        tl.fromTo(bar, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: (to - from) * MONTH, ease: 'none' }, (from - 1) * MONTH);
      });
    },
    '.mol-tally--versions': (chart, tl) => {
      chart.querySelectorAll('.mol-tally__cells').forEach((pile, i) => {
        tl.from([...pile.children].reverse(), { y: -24, opacity: 0, duration: 0.4, ease: 'power2.out', stagger: 0.08 }, i * 0.2);
      });
    },
    '.mol-tally': (chart, tl) => {
      chart.querySelectorAll('.mol-tally__cells i').forEach((cell, i) => {
        const at = i * 0.13;
        tl.from(cell, { opacity: 0.2, duration: 0.2, ease: 'none' }, at);
        if (cell.classList.contains('is-on')) {
          tl.from(cell, { backgroundColor: 'rgba(0, 0, 0, 0)', duration: 0.12, ease: 'none' }, at + 0.15)
            .from(cell, { scale: 0.7, duration: 0.45, ease: 'back.out(2.5)' }, at + 0.15);
        }
      });
    },
    '.mol-board': (board, tl) => {
      const drawing = [...board.querySelectorAll('.mol-board__svg')].find(s => getComputedStyle(s).display !== 'none');
      if (!drawing) return;
      const parts = [...drawing.querySelectorAll('[data-step]')];
      const pace = Math.min(0.26, 3 / Math.max(...parts.map(p => Number(p.dataset.step))));
      for (const part of parts) {
        const at = Number(part.dataset.step) * pace;
        const edge = part.matches('.atom-board-edge');
        const drawn = edge && !part.matches('.atom-board-edge--weak');
        // El rótulo sale entero: su fondo es lo que evita que la línea lo tache.
        const whole = drawn || part.matches('.atom-board-label');
        tl.from(part, { opacity: 0, duration: whole ? 0.01 : 0.35, ease: 'none' }, at);
        // El dibujo se traza delante del lector y el sello cae al final.
        part.querySelectorAll('.atom-board-art path:not(.is-dashed)').forEach((line, i) => {
          const length = line.getTotalLength();
          tl.fromTo(line, { strokeDasharray: length, strokeDashoffset: length }, { strokeDashoffset: 0, duration: 0.6, ease: 'power1.inOut' }, at + 0.1 + i * 0.06);
        });
        const badge = part.querySelector('.atom-board-badge');
        if (badge) tl.from(badge, { scale: 0, transformOrigin: '50% 50%', duration: 0.45, ease: 'back.out(2.5)' }, at + 0.5);
        if (edge) pulse(part, tl, at, pace * 1.4);
        if (!drawn) continue;
        // La punta es un marcador y no sigue al trazo: sale cuando la línea llega.
        const length = part.getTotalLength();
        const tip = part.getAttribute('marker-end');
        part.removeAttribute('marker-end');
        tl.fromTo(part, { strokeDasharray: length, strokeDashoffset: length }, { strokeDashoffset: 0, duration: pace * 1.4, ease: 'none' }, at)
          .set(part, { attr: tip ? { 'marker-end': tip } : {} }, at + pace * 1.4);
      }
    },
  };

  // Un punto que recorre una flecha y desaparece al llegar.
  function pulse(edge, tl, at, duration) {
    const drawing = edge.ownerSVGElement;
    const dot = drawing.querySelector('.atom-board-pulse').cloneNode();
    const length = edge.getTotalLength();
    const go = { d: 0 };
    tl.call(() => drawing.insertBefore(dot, drawing.querySelector('.atom-board-label')), null, at)
      .set(dot, { opacity: 1 }, at)
      .fromTo(go, { d: 0 }, {
        d: length, duration, ease: 'none',
        onUpdate: () => { const { x, y } = edge.getPointAtLength(go.d); dot.setAttribute('cx', x); dot.setAttribute('cy', y); },
      }, at)
      .call(() => dot.remove(), null, at + duration + 0.01);
    (tl.dots ??= []).push(dot);
  }

  // Con ratón, señalar una pieza enseña su camino: de dónde viene y adónde lleva.
  // Es un énfasis; la relación completa está en «Leer como texto».
  function explore(board, gsap, busy) {
    let run = null;
    const calmDown = drawing => {
      run?.progress(1).kill();
      run?.dots?.forEach(dot => dot.remove());
      run = null;
      gsap.to(drawing.querySelectorAll('[data-node], .atom-board-edge, .atom-board-label text'), { opacity: 1, duration: 0.2, overwrite: true, clearProps: 'opacity' });
    };
    for (const drawing of board.querySelectorAll('.mol-board__svg')) {
      const edges = [...drawing.querySelectorAll('.atom-board-edge')];
      const links = [...drawing.querySelectorAll('[data-from]')]; // flechas y rótulos; de estos se atenúa el texto, no el fondo que tapa la línea
      if (!edges.length) continue; // una matriz o un «dentro de» no tienen camino que seguir
      for (const node of drawing.querySelectorAll('[data-node]')) {
        node.addEventListener('pointerenter', event => {
          if (event.pointerType !== 'mouse' || busy() || calm.matches) return;
          const walk = (start, near, far) => {
            const found = new Map([[start, 0]]);
            const queue = [start];
            while (queue.length) {
              const id = queue.shift();
              for (const e of edges) if (e.dataset[near] === id && !found.has(e.dataset[far])) { found.set(e.dataset[far], found.get(id) + 1); queue.push(e.dataset[far]); }
            }
            return found;
          };
          const ahead = walk(node.dataset.node, 'from', 'to');
          const behind = walk(node.dataset.node, 'to', 'from');
          const inPath = e => (ahead.has(e.dataset.from) && ahead.has(e.dataset.to)) || (behind.has(e.dataset.from) && behind.has(e.dataset.to));
          const off = [...drawing.querySelectorAll('[data-node]')].filter(n => !ahead.has(n.dataset.node) && !behind.has(n.dataset.node)).concat(links.filter(e => !inPath(e)).map(e => e.querySelector('text') ?? e));
          gsap.to(off, { opacity: 0.35, duration: 0.2, overwrite: true });
          run = gsap.timeline();
          // En un ciclo todo está delante y detrás: se empieza por la pieza señalada.
          const first = Math.max(0, ...[...behind].filter(([id]) => !ahead.has(id)).map(([, far]) => far));
          for (const e of edges.filter(inPath)) {
            const order = ahead.has(e.dataset.from) && ahead.has(e.dataset.to) ? first + ahead.get(e.dataset.from) : first - behind.get(e.dataset.from);
            pulse(e, run, order * 0.4, 0.4);
          }
        });
        node.addEventListener('pointerleave', () => calmDown(drawing));
      }
    }
  }

  const kindOf = figure => Object.keys(TELL).find(selector => figure.querySelector(selector));

  function start() {
    const { gsap } = window;
    if (!gsap || calm.matches) return;
    const running = new Map();
    // Terminar deja el dibujo como llegó, sin estilos en línea que estorben a un
    // cambio de tamaño o a la impresión.
    const settle = figure => {
      const tl = running.get(figure);
      if (!tl) return;
      running.delete(figure);
      seen.unobserve(figure);
      tl.progress(1).kill();
      tl.dots?.forEach(dot => dot.remove());
      gsap.set(tl.touched, { clearProps: 'opacity,transform,clipPath,backgroundColor,strokeDasharray,strokeDashoffset' });
    };
    const seen = new IntersectionObserver(entries => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        seen.unobserve(target);
        running.get(target)?.play();
      }
    }, { rootMargin: '0px 0px -25% 0px' });

    for (const figure of figures) {
      const board = figure.querySelector('.mol-board');
      if (board) explore(board, gsap, () => running.has(figure));
      const kind = kindOf(figure);
      // Lo que ya se está viendo no se borra para volver a dibujarlo.
      if (!kind || figure.getBoundingClientRect().top < innerHeight) continue;
      const tl = gsap.timeline({ paused: true, onComplete: () => settle(figure) });
      TELL[kind](figure.querySelector(kind), tl);
      tl.touched = [...new Set(tl.getChildren(true, true, false).flatMap(t => t.targets()).filter(t => t instanceof Element))];
      // `from` y `fromTo` ya han puesto cada pieza en su salida.
      tl.progress(0.0001).progress(0);
      running.set(figure, tl);
      seen.observe(figure);
    }

    // En el índice, el enlace cubre todo el bloque: señalarlo recorre la portada.
    // En el artículo lo hace solo, una vez, al llegar.
    const cover = document.querySelector('.mol-writing-latest, .org-case-opener__cover');
    let tour = null;
    const travel = () => {
      const drawing = [...cover.querySelectorAll('.mol-board__svg')].find(s => s.getBoundingClientRect().width);
      if (!drawing || calm.matches || tour?.isActive()) return;
      tour = gsap.timeline();
      drawing.querySelectorAll('.atom-board-edge').forEach(edge => pulse(edge, tour, (Number(edge.dataset.step) - 1) * 0.25, 0.45));
    };
    if (cover?.matches('.org-case-opener__cover')) gsap.delayedCall(0.8, travel);
    else cover?.addEventListener('pointerenter', ({ pointerType }) => pointerType === 'mouse' && travel());

    const settleAll = () => [...running.keys()].forEach(settle);
    addEventListener('beforeprint', settleAll);
    calm.addEventListener('change', settleAll);
    // El tablero cambia de dibujo con el ancho: el que no se preparó ya está entero.
  }

  if (window.gsap) { start(); return; }
  const script = document.createElement('script');
  script.src = vendor;
  script.onload = start;
  document.head.append(script);
})();
