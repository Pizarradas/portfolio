/* LAIYA — la hoja: su versión para el teléfono.
 *
 * En escritorio LAIYA vuela, acerca la cámara y habla al lado de lo que señala
 * (js/laiya-stage.js). En un teléfono no hay «al lado»: aquello se convertía
 * en tres cajas apiladas, una página encogida al 60 % y un orbe buscando
 * hueco. Aquí es otra cosa:
 *
 *   una hoja     todo lo suyo —lo que dice, por dónde va, qué se le puede
 *                preguntar— en una sola superficie pegada al pie, al alcance
 *                del pulgar
 *   la página    ni se encoge, ni se desenfoca, ni se bloquea: se desplaza
 *                hasta lo que se cuenta, que queda marcado con un filete que
 *                va con ella
 *   el ritmo     lo lleva quien lee. No avanza solo, así que tampoco hay nada
 *                que pausar
 *   el scroll    desplazar la página pliega la hoja a una línea. El recorrido
 *                sigue donde estaba: se toca y se abre
 *
 * El orbe es el de CSS: a 44 px las figuras de partículas no se leen, y así un
 * teléfono no descarga Three.js.
 *
 * Expone `window.LaiyaSheet.create(options)`, con los mismos métodos que
 * `LaiyaStage`: `js/laiya.js` no sabe con cuál de los dos habla.
 */
(function () {
  'use strict';

  function create(opt) {
    const { reduced, ui, dock, renderBlocks, onGoto, onState, announce, onStep, onInterrupt, loadFx } = opt;
    const root = document.documentElement;

    const make = html => {
      const t = document.createElement('template');
      t.innerHTML = html.trim();
      return t.content.firstElementChild;
    };
    const head = make(`<div class="org-laiya-sheet__head">
<button type="button" class="org-laiya-sheet__grip" data-laiya="fold" aria-expanded="true" aria-controls="laiya-sheet-body"><span class="org-laiya-sheet__label"></span><span class="org-laiya-sheet__count"></span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button>
</div>`);
    const body = make(`<div class="org-laiya-sheet__body" id="laiya-sheet-body" role="group" aria-label="${ui.title}">
<p class="mol-laiya-caption__text"></p>
<div class="mol-laiya-caption__blocks"></div>
</div>`);
    const actions = make(`<div class="org-laiya-sheet__actions">
<div class="org-laiya-sheet__steps" hidden>
<button type="button" class="atom-laiya-tool" data-laiya="back" aria-label="${ui.back}"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button>
<button type="button" class="atom-laiya-chip org-laiya-sheet__next" data-laiya="next">${ui.next}</button>
</div>
</div>`);
    const el = {
      grip: head.querySelector('.org-laiya-sheet__grip'),
      label: head.querySelector('.org-laiya-sheet__label'),
      count: head.querySelector('.org-laiya-sheet__count'),
      text: body.querySelector('.mol-laiya-caption__text'),
      blocks: body.querySelector('.mol-laiya-caption__blocks'),
      steps: actions.querySelector('.org-laiya-sheet__steps'),
      back: actions.querySelector('[data-laiya="back"]'),
      next: actions.querySelector('[data-laiya="next"]'),
      bar: dock.querySelector('.org-laiya-dock__bar'),
      slot: dock.querySelector('.org-laiya-dock__slot'),
      suggest: dock.querySelector('.mol-laiya-suggest'),
      voice: dock.querySelector('[data-laiya="voice"]'),
      close: dock.querySelector('[data-laiya="close"]'),
    };

    let mounted = false;
    let folded = false;
    let scene = null;
    let at = -1;
    // Lo que se señala ahora mismo, y de dónde se partió para poder volver.
    let marked = null;
    let origin = null;
    let left = true;
    let line = '';
    // Cada escena y cada gesto del visitante cambian el turno: lo que quedara
    // a medias (una corrección de scroll, la gravedad) se retira.
    let turn = 0;
    let undo = null;

    /* ------------------------------------------------------------ montaje */

    // Abierta, las piezas de la barra pasan a su sitio en la hoja, también en
    // el DOM: el foco recorre lo mismo que se ve. Al cerrar vuelven.
    function mount() {
      if (mounted) return;
      mounted = true;
      dock.classList.add('org-laiya-sheet');
      head.prepend(el.slot);
      head.append(el.voice, el.close);
      actions.append(el.suggest);
      dock.prepend(head, body, actions);
      root.classList.add('syx-laiya-sheeted');
      fold(false);
      draw(null);
    }

    function unmount() {
      if (!mounted) return;
      mounted = false;
      el.bar.prepend(el.slot);
      el.bar.append(el.voice, el.close);
      dock.prepend(el.suggest);
      head.remove();
      body.remove();
      actions.remove();
      dock.classList.remove('org-laiya-sheet');
      for (const k of ['fold', 'alone']) delete dock.dataset[k];
      root.classList.remove('syx-laiya-sheeted');
      root.style.removeProperty('--laiya-sheet');
      room = 0;
    }

    // El final de la página también tiene que poder verse: se le añade al pie
    // lo que mide la hoja. Solo crece mientras está abierta; si encogiera al
    // plegarse, la página daría un salto bajo el dedo.
    let room = 0;
    function reserve() {
      if (!mounted || dock.offsetHeight <= room) return;
      room = dock.offsetHeight;
      root.style.setProperty('--laiya-sheet', `${room}px`);
    }
    if ('ResizeObserver' in window) new ResizeObserver(reserve).observe(dock);

    function fold(on) {
      folded = on;
      dock.dataset.fold = String(on);
      el.grip.setAttribute('aria-expanded', String(!on));
      el.label.textContent = on && line ? line : ui.title;
    }

    // `null`: la hoja sin nada que contar, solo con lo que se le puede pedir.
    function draw(step) {
      line = step ? step.text || '' : '';
      const total = scene ? scene.steps.length : 0;
      const touring = !!step && total > 1;
      el.text.textContent = line;
      el.blocks.innerHTML = step && step.blocks && step.blocks.length ? renderBlocks(step.blocks) : '';
      body.hidden = !line && !el.blocks.innerHTML;
      body.scrollTop = 0;
      el.count.textContent = touring ? `${at + 1} / ${total}` : '';
      const held = document.activeElement;
      el.steps.hidden = !touring;
      el.back.hidden = at <= 0;
      el.next.hidden = at >= total - 1;
      // El foco no se queda en un botón que acaba de desaparecer.
      if (held && mounted && dock.contains(held) && !held.getClientRects().length) el.grip.focus({ preventScroll: true });
      dock.dataset.alone = String(!step || !step.node);
      if (step && !reduced.matches) body.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'linear' });
    }

    /* ------------------------------------------------------------- página */

    const header = () => {
      const h = document.querySelector('.org-site-header');
      return h ? Math.max(0, h.getBoundingClientRect().bottom) : 0;
    };
    const rem = () => parseFloat(getComputedStyle(root).fontSize) || 16;

    function unmark() {
      if (marked) marked.classList.remove('syx-laiya-here');
      marked = null;
    }

    // Lo señalado, centrado en lo que la hoja deja libre; si no cabe, desde
    // arriba, que es por donde se empieza a leer. Una ficha empieza por su
    // imagen: si el titular queda debajo de la hoja, se baja hasta verlo.
    function whereTo(node) {
      const r = node.getBoundingClientRect();
      const gap = rem() * 1.272; // E(1)
      const top = header();
      const free = innerHeight - dock.offsetHeight - top;
      let y = scrollY + r.top - top - Math.max(gap, (free - r.height) / 2);
      const title = r.height > free && node.querySelector('h1, h2, h3');
      if (title) y = Math.max(y, scrollY + title.getBoundingClientRect().bottom - top - free + gap);
      return Math.max(0, Math.min(root.scrollHeight - innerHeight, y));
    }

    function show(node) {
      const mine = turn;
      if (node !== marked) {
        unmark();
        marked = node;
        // De borde a borde no hay filete que valga: se saldría por los lados.
        if (node.getBoundingClientRect().width < root.clientWidth - 8) node.classList.add('syx-laiya-here');
      }
      reserve();
      window.scrollTo({ top: whereTo(node), behavior: reduced.matches ? 'instant' : 'smooth' });
      // Por el camino pueden cargar imágenes y mover el sitio: al parar se
      // mira otra vez, salvo que el visitante ya se haya puesto a leer.
      let done = false;
      const settle = () => {
        if (done) return;
        done = true;
        removeEventListener('scrollend', settle);
        if (mine !== turn || folded || !node.isConnected) return;
        const y = whereTo(node);
        if (Math.abs(y - scrollY) > 8) window.scrollTo({ top: y, behavior: reduced.matches ? 'instant' : 'smooth' });
      };
      addEventListener('scrollend', settle);
      setTimeout(settle, 1400);
    }

    // El mejor marco para un id: la sección si cabe en media pantalla; si no,
    // el mayor bloque alrededor de su titular que quepa.
    function frameFor(target) {
      const node = typeof target === 'string' ? document.getElementById(target) : target;
      if (!node) return null;
      const max = (innerHeight - header()) / 2;
      const section = node.closest('section, article, nav') || node;
      if (section.getBoundingClientRect().height <= max) return section;
      let best = node;
      for (let n = node.parentElement; n && n !== section && section.contains(n); n = n.parentElement) {
        if (n.getBoundingClientRect().height > max) break;
        best = n;
      }
      return best;
    }

    /* ------------------------------------------------------------- escena */

    // Texto de los bloques para el lector, con un espacio entre piezas.
    function plainText(node) {
      const walk = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      const out = [];
      while (walk.nextNode()) out.push(walk.currentNode.nodeValue);
      return out.join(' ').replace(/\s+/g, ' ').trim();
    }

    function tell(step) {
      turn++;
      settleGravity();
      fold(false);
      draw(step);
      if (step.node) show(step.node);
      else unmark();
      onState('idle');
      announce(line, plainText(el.blocks));
      if (step.special === 'gravity') gravity(step);
    }

    function go(i) {
      if (!scene) return false;
      at = Math.max(0, Math.min(i, scene.steps.length - 1));
      const step = scene.steps[at];
      onStep && onStep(step, at, scene.steps.length);
      tell(step);
      return true;
    }

    function play(next, { from = 0 } = {}) {
      if (origin === null || left) origin = scrollY;
      left = false;
      scene = next;
      mount();
      go(from);
      return Promise.resolve();
    }

    // Un aparte: contesta sobre lo que se ve. Si la frase vive en otro sitio,
    // la página va allí; el paso sigue siendo el mismo.
    async function aside({ text, blocks = [], node = null }) {
      tell({ text, blocks, node: node || marked });
    }

    // Suelta la página: sin marca y sin texto. El recorrido se recuerda.
    function leave() {
      if (!marked && !line) return;
      turn++;
      left = true;
      settleGravity();
      unmark();
      draw(null);
      fold(false);
      onState('idle');
      if (scene && onInterrupt) onInterrupt({ quiet: true, index: at, total: scene.steps.length, moved: origin !== null && Math.abs(scrollY - origin) > innerHeight / 2 });
    }

    // La página se viene abajo y se vuelve a montar (js/laiya-fx.js). Es lo
    // único de aquí que necesita GSAP, y se pide solo entonces.
    function settleGravity() {
      if (undo) undo(true);
      undo = null;
    }
    async function gravity(step) {
      if (reduced.matches) return;
      const mine = turn;
      try {
        await loadFx();
      } catch {
        return;
      }
      if (mine !== turn) return;
      const fx = window.LaiyaFx.create({ gsap: window.gsap, motion: { slow: 0.4, slower: 0.7, standard: 'power2.inOut', emphasized: 'expo.out' } });
      const rebuild = fx.gravity();
      undo = rebuild;
      const t0 = performance.now();
      const over = () => performance.now() >= Math.min(t0 + 20000, Math.max(t0 + 5000, (rebuild.touched || 0) + 3000));
      while (!over()) {
        await new Promise(r => setTimeout(r, 250));
        if (mine !== turn) return;
      }
      await rebuild();
      if (mine !== turn) return;
      undo = null;
      if (step.after) tell({ text: step.after, blocks: [], node: null });
    }

    /* ------------------------------------------------------------- gestos */

    dock.addEventListener('click', e => {
      if (!mounted) return;
      const t = e.target.closest('[data-laiya], [data-goto]');
      if (!t) return;
      if (t.dataset.goto) {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        const [f, hash] = t.dataset.goto.split('#');
        return onGoto(f, hash || null);
      }
      if (t.dataset.laiya === 'fold') fold(!folded);
      else if (t.dataset.laiya === 'next') go(at + 1);
      else if (t.dataset.laiya === 'back') go(at - 1);
    });

    // Un arrastre de verdad, no un roce: 24 px. Sobre la página pliega la
    // hoja; sobre la hoja, hacia abajo la pliega y hacia arriba la abre.
    let y0 = null;
    let own = false;
    addEventListener(
      'touchstart',
      e => {
        y0 = e.touches[0] ? e.touches[0].clientY : null;
        own = dock.contains(e.target);
      },
      { passive: true },
    );
    addEventListener(
      'touchmove',
      e => {
        if (!mounted || y0 === null || !e.touches[0]) return;
        const dy = e.touches[0].clientY - y0;
        if (Math.abs(dy) < 24) return;
        // Dentro del texto largo se arrastra el texto, no la hoja.
        if (own && body.contains(e.target) && body.scrollHeight > body.clientHeight) return;
        y0 = null;
        yieldTo(own ? dy > 0 : true);
      },
      { passive: true },
    );
    function yieldTo(on) {
      // Con la página en el suelo, arrastrar es jugar con los trozos.
      if (on !== folded && !(on && undo)) fold(on);
    }
    addEventListener('wheel', e => mounted && !dock.contains(e.target) && yieldTo(true), { passive: true });
    // Con teclado: el foco no puede quedar debajo de la hoja (WCAG 2.4.11).
    document.addEventListener('focusin', e => {
      if (!mounted || folded || dock.contains(e.target) || !e.target.matches(':focus-visible')) return;
      if (e.target.getBoundingClientRect().bottom > innerHeight - dock.offsetHeight) yieldTo(true);
    });

    return {
      body: el.slot,
      mount,
      unfold: () => mounted && fold(false),
      frameFor,
      play,
      aside,
      leave,
      interrupt: leave,
      wake: mount,
      sleep() {
        turn++;
        left = true;
        settleGravity();
        unmark();
        unmount();
      },
      reset() {
        this.sleep();
      },
      settle() {},
      reflow: reserve,
      thinking: () => onState('thinking'),
      goBack() {
        const y = origin;
        leave();
        origin = null;
        if (y !== null) window.scrollTo({ top: y, behavior: reduced.matches ? 'instant' : 'smooth' });
      },
      showing: () => !!marked || !!line,
      busy: () => !!marked,
      current() {
        const step = scene && marked && scene.steps[at];
        return step ? { step, index: at, total: scene.steps.length, anchor: step.anchor || null, steps: scene.steps } : null;
      },
      last: () => (scene && at >= 0 && scene.steps.length > 1 ? { index: at, total: scene.steps.length, anchor: (scene.steps[at] || {}).anchor || null } : null),
      next: () => !!scene && at < scene.steps.length - 1 && go(at + 1),
      back: () => go(at - 1),
      again: () => go(at),
      resume: () => go(at),
      jumpTo: i => !!scene && i >= 0 && i < scene.steps.length && go(i),
      // Aquí nada avanza solo.
      pause() {},
      // Ir a otra página es ir a otra página, sin telón.
      portalOut(href) {
        location.href = href;
      },
      portalIn: () => Promise.resolve(),
    };
  }

  window.LaiyaSheet = { create };
})();
