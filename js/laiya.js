/* LAIYA — la capa.
 *
 * LAIYA no abre una ventana: opera sobre la página. Una barra al pie (el
 * botón que se convierte en campo de pregunta) y, por encima, el orbe, que
 * vuela hasta lo que explica, acerca la cámara, aísla el elemento y lo cuenta
 * con un subtítulo. La puesta en escena vive en js/laiya-stage.js; este
 * fichero es la parte que conversa: la barra, el motor, la voz, la memoria de
 * sesión y la traducción de cada respuesta a una escena sobre el DOM real.
 *
 *   js/laiya.js          barra, conversación, voz, escenas
 *   js/laiya-stage.js    director: orbe, cámara, foco, subtítulo, portal
 *   js/laiya-engine.js   motor local (intenciones + búsqueda)
 *   js/laiya-avatar.js   el orbe en Three.js (módulo ES)
 *   assets/laiya/knowledge-{en,es}.json   ← npm run build:laiya
 *
 * Coste en la carga: este fichero y nada más. Lo demás se pide al acercarse
 * al botón; Three.js, al pintarse el orbe.
 */
(function () {
  'use strict';

  const script = document.currentScript;
  if (!script || !('fetch' in window)) return;

  const ROOT = new URL('..', script.src);
  const LANG = (document.documentElement.lang || 'en').toLowerCase().startsWith('es') ? 'es' : 'en';
  const FILE = location.pathname.split('/').pop() || 'index.html';
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)');
  // Se maneja con el dedo: el teclado tapa media pantalla, y solo sale si se
  // toca el campo.
  const TOUCH = matchMedia('(hover: none) and (pointer: coarse)');
  // Un teléfono, de pie o tumbado: LAIYA es una hoja al pie de la pantalla
  // (js/laiya-sheet.js) y no el escenario de js/laiya-stage.js.
  const PHONE = matchMedia('(width < 48rem), (width < 62.625rem) and (height < 30rem)');
  const KEY = 'laiya:' + LANG;

  const store = {
    get(area, k) {
      try {
        return JSON.parse(window[area].getItem(k));
      } catch {
        return null;
      }
    },
    set(area, k, v) {
      try {
        window[area].setItem(k, JSON.stringify(v));
      } catch {
        /* modo privado o almacenamiento bloqueado: la capa sigue sin memoria */
      }
    },
    drop(area, k) {
      try {
        window[area].removeItem(k);
      } catch {}
    },
  };

  const track = (name, params) => {
    if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
  };

  const esc = s =>
    String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  // Lo que LAIYA carga por su cuenta lleva el mismo sello de versión que este
  // fichero (scripts/version.mjs). Las librerías de vendor/ no llevan ninguno.
  const VERSION = new URL(script.src).search;
  const asset = path => new URL(/^js\/(?!vendor\/)/.test(path) ? path + VERSION : path, ROOT).href;
  const pageHref = (file, id) => (file === 'index.html' ? './' : file) + (id ? '#' + id : '');

  const ICON = {
    voice: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
    close: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    mic: '<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    send: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    arrow: '<svg aria-hidden="true" class="atom-arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  };

  /* ------------------------------------------------------------- estado */

  let K = null;
  let engine = null;
  let guide = null;
  // Lo que ya se ha citado del paso actual, para que «cuéntame más» avance.
  let said = [];
  let stage = null;
  let orb = null;
  let open = false;
  let state = 'idle';
  let topic = null;
  let history = [];
  // El del navegador: aquí `history` es la conversación.
  const history_ = window.history;
  let busy = false;
  let recognition = null;
  let voiceOn = !!store.get('localStorage', 'laiya:voice');
  let loading = null;

  // Lo único que LAIYA tiene que decir antes de cargar su conocimiento: que
  // está cargando o que no ha podido. Por eso va aquí y no en el JSON.
  const MSG = {
    en: { loading: 'Loading LAIYA…', error: 'LAIYA couldn’t load. Try again', errorLive: 'LAIYA couldn’t load. Check your connection and try again.' },
    es: { loading: 'Cargando LAIYA…', error: 'LAIYA no ha cargado. Reintentar', errorLive: 'LAIYA no ha podido cargar. Revisa la conexión y vuelve a intentarlo.' },
  }[LANG];

  /* ---------------------------------------------------------------- barra */

  // El botón y el campo son el mismo objeto: la píldora se abre y dentro
  // aparece la pregunta. El orbe descansa en su ranura de la izquierda.
  const tpl = document.createElement('template');
  tpl.innerHTML = `<div class="org-laiya-dock" data-open="false" role="region" aria-label="LAIYA">
<div class="mol-laiya-suggest" hidden></div>
<div class="org-laiya-dock__bar">
  <span class="org-laiya-dock__slot" aria-hidden="true"><span class="atom-laiya-orb"></span></span>
  <button type="button" class="org-laiya-dock__launch" aria-expanded="false" aria-controls="laiya-composer" aria-keyshortcuts="Control+K Meta+K">${esc(script.dataset.label || 'Ask LAIYA')}</button>
  <form class="mol-laiya-composer" id="laiya-composer" autocomplete="off" hidden>
    <input class="mol-laiya-composer__input" type="text" name="q" maxlength="300" enterkeyhint="send">
    <button type="button" class="atom-laiya-tool" data-laiya="mic" hidden>${ICON.mic}</button>
    <button type="submit" class="atom-laiya-tool atom-laiya-tool--send">${ICON.send}</button>
  </form>
  <button type="button" class="atom-laiya-tool" data-laiya="voice" aria-pressed="${voiceOn}" hidden>${ICON.voice}</button>
  <button type="button" class="atom-laiya-tool" data-laiya="close" hidden>${ICON.close}</button>
</div>
<p class="syx-laiya-sr" role="status" aria-live="polite"></p>
</div>`;
  const dock = tpl.content.firstElementChild;
  dock.tabIndex = -1;
  // En el orden de tabulación va justo después del «Saltar al contenido»:
  // al final del documento quedaba a cincuenta tabulaciones. Se ve fija
  // abajo igual; el sitio en el DOM solo decide cuándo llega el foco.
  const skipLink = document.querySelector('body > .atom-skip-link');
  if (skipLink) skipLink.after(dock);
  else document.body.prepend(dock);

  const el = {
    suggest: dock.querySelector('.mol-laiya-suggest'),
    launch: dock.querySelector('.org-laiya-dock__launch'),
    slot: dock.querySelector('.org-laiya-dock__slot'),
    form: dock.querySelector('form'),
    input: dock.querySelector('input'),
    mic: dock.querySelector('[data-laiya="mic"]'),
    voice: dock.querySelector('[data-laiya="voice"]'),
    close: dock.querySelector('[data-laiya="close"]'),
    live: dock.querySelector('.syx-laiya-sr'),
  };

  /* --------------------------------------------------------------- carga */

  const loadScript = (src, test) =>
    new Promise((resolve, reject) => {
      if (test()) return resolve();
      const s = document.createElement('script');
      s.src = asset(src);
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });

  // Los efectos sobre la página, con GSAP, que ya está en la home y en algunos
  // casos. El teléfono solo los pide si alguien le dice «rompe la página».
  const loadFx = () => Promise.all([loadScript('js/laiya-fx.js', () => window.LaiyaFx), loadScript('js/vendor/gsap.min.js', () => window.gsap)]);
  const loadStage = () =>
    PHONE.matches ? loadScript('js/laiya-sheet.js', () => window.LaiyaSheet) : Promise.all([loadScript('js/laiya-stage.js', () => window.LaiyaStage), loadFx()]);

  function load() {
    if (!loading) {
      const ctrl = new AbortController();
      const get = path => fetch(asset(path), { cache: 'no-cache', credentials: 'same-origin', signal: ctrl.signal });
      loading = Promise.race([
        // Una red que ni contesta ni falla dejaba el botón en «Cargando»
        // para siempre. A los 15 s se da por perdida y se ofrece reintentar.
        // Y se aborta: una petición colgada retiene su entrada en la caché, y
        // el reintento se quedaba esperando detrás de ella.
        new Promise((_, reject) =>
          setTimeout(() => {
            reject(new Error('timeout'));
            ctrl.abort();
          }, 15000),
        ),
        Promise.all([
        get(`assets/laiya/knowledge-${LANG}.json`).then(r => {
          if (!r.ok) throw new Error(r.status);
          return r.json();
        }),
        // El recorrido es un extra: sin él LAIYA sigue contestando, solo que
        // sin apartes dentro de los recorridos.
        get(`assets/laiya/tour-${LANG}.json`)
          .then(r => (r.ok ? r.json() : null))
          .catch(() => null),
        loadScript('js/laiya-engine.js', () => window.LaiyaEngine),
        loadScript('js/laiya-guide.js', () => window.LaiyaGuide),
        loadStage(),
        ]),
      ])
        .then(([k, tour]) => {
          K = k;
          engine = window.LaiyaEngine.create(K);
          guide = tour && window.LaiyaGuide ? window.LaiyaGuide.create({ tour, norm: window.LaiyaEngine.norm, file: FILE }) : null;
          // Las preguntas que ofrece la guía, para reconocerlas al pulsarlas.
          if (tour) K.tourAsk = tour.copy.ask;
          setupStage();
          return K;
        })
        .catch(err => {
          loading = null;
          throw err;
        });
    }
    return loading;
  }

  ['pointerenter', 'focusin', 'touchstart'].forEach(ev => dock.addEventListener(ev, () => load().catch(() => {}), { once: true, passive: true }));
  // El enjambre (Three.js, ~130 KB comprimido) se pide en cuanto el ratón
  // se acerca al lanzador, no al pulsarlo: cuando se abre ya está en caché.
  // Solo con ratón: en un móvil, empezar un scroll con el dedo sobre la barra
  // también es un `pointerenter`, y no es intención de abrir nada.
  const preloadOrb = e => {
    if (e.pointerType !== 'mouse') return;
    dock.removeEventListener('pointerenter', preloadOrb);
    if (!hasWebGL() || document.querySelector('link[data-laiya-preload]')) return;
    for (const href of ['js/laiya-avatar.js', 'js/vendor/three.laiya.min.js']) {
      const l = document.createElement('link');
      l.rel = 'modulepreload';
      l.href = asset(href);
      l.dataset.laiyaPreload = '';
      document.head.appendChild(l);
    }
  };
  dock.addEventListener('pointerenter', preloadOrb, { passive: true });

  function setupStage() {
    const U = K.ui;
    el.input.setAttribute('aria-label', U.inputLabel);
    const narrow = matchMedia('(max-width: 30em)');
    const setPlaceholder = () => (el.input.placeholder = (narrow.matches && U.placeholderShort) || U.placeholder);
    setPlaceholder();
    narrow.addEventListener?.('change', setPlaceholder);
    el.mic.setAttribute('aria-label', U.mic);
    el.mic.title = U.mic;
    const send = dock.querySelector('.atom-laiya-tool--send');
    send.setAttribute('aria-label', U.send);
    send.title = U.send;
    el.close.setAttribute('aria-label', U.close);
    el.close.title = U.close;
    syncVoice();

    useStage();
  }

  // El escenario y la hoja se crean una vez cada uno, cuando hacen falta. Al
  // cambiar de uno a otro el cuerpo que vuela se retira: en el teléfono el
  // orbe es el de la ranura.
  let desk = null;
  let sheet = null;
  function useStage() {
    const phone = PHONE.matches;
    if (phone) sheet = sheet || window.LaiyaSheet.create(stageOptions());
    else desk = desk || window.LaiyaStage.create(stageOptions());
    if (desk) desk.body.hidden = phone;
    if (phone) delete dock.dataset.stage;
    else dock.dataset.stage = 'on';
    stage = phone ? sheet : desk;
  }
  // La ventana ha pasado de una medida a la otra: LAIYA se recoge y, la
  // próxima vez que se abra, lo hace en la forma que toca.
  PHONE.addEventListener?.('change', () => {
    if (!stage) return;
    closeDock({ focus: false });
    stage.reset();
    loadStage()
      .then(() => {
        useStage();
        stage.settle();
      })
      .catch(() => {});
  });

  function stageOptions() {
    return {
      gsap: window.gsap,
      reduced: REDUCED,
      file: FILE,
      ui: K.ui,
      dock,
      loadFx,
      renderBlocks: blocks => blocks.map(renderBlock).join(''),
      onGoto: goTo,
      onState: setState,
      announce,
      onStep: stepChips,
      onInterrupt: afterScene,
      // La página a la que se iba no llega: se vuelve a esta y se dice.
      onStuck: () => {
        closeDock({ focus: false });
        openDock({ greet: false }).then(() => note(K.voice.stuck));
      },
    };
  }

  // La escena se ha cortado —un scroll, un toque fuera, el botón de salir— y
  // la página vuelve a ser del visitante. Lo que queda en la barra son las
  // salidas: retomar lo que se estaba viendo y volver a donde se estaba.
  function afterScene({ quiet, total, moved }) {
    if (quiet && 'speechSynthesis' in window) speechSynthesis.cancel();
    if (!open) return;
    if (quiet && document.activeElement !== el.input) focusDock();
    const list = [];
    if (total > 1 && guide) list.push(guide.label('resume'));
    else if (quiet) list.push({ act: 'again', label: K.ui.again });
    if (moved) list.push({ act: 'origin', label: K.ui.origin });
    if (list.length) renderSuggestions([...list, ...K.suggestions.start.slice(0, 2)]);
  }

  // Con el dedo, el foco va a la barra y no al campo: enfocar el campo abre
  // el teclado encima de lo que LAIYA está a punto de enseñar.
  const focusDock = () => (TOUCH.matches ? dock : el.input).focus({ preventScroll: true });

  // Un aviso de la propia LAIYA: sobre lo que se está viendo, sin moverlo; o
  // en el centro, si no se está viendo nada.
  const note = text => (stage.current() ? stage.aside({ text }) : sayAlone(text));

  // El teclado en pantalla no encoge la ventana: tapa lo que hay fijo abajo,
  // que es justo el campo donde se escribe. Se mide cuánto pisa y la barra
  // sube eso. Con la página ampliada con los dedos no se toca nada.
  {
    const vv = window.visualViewport;
    let lift = 0;
    const sync = () => {
      let need = 0;
      if (open && document.activeElement === el.input && Math.abs(vv.scale - 1) < 0.05) {
        const rest = dock.getBoundingClientRect().bottom + lift;
        need = Math.max(0, Math.round(rest + 8 - (vv.offsetTop + vv.height)));
      }
      if (need === lift) return;
      lift = need;
      dock.style.setProperty('--laiya-keyboard', `${lift}px`);
      if (stage) stage.reflow();
    };
    if (vv) {
      vv.addEventListener('resize', sync);
      vv.addEventListener('scroll', sync);
      el.input.addEventListener('focus', sync);
      el.input.addEventListener('blur', sync);
    }
  }

  // El gesto o botón «Atrás» de Android sale de lo que haya delante —primero
  // la escena, luego LAIYA— en vez de abandonar la web. Solo táctil: en
  // escritorio de eso se encarga Escape. Donde no exista, no cambia nada.
  let watcher = null;
  function watchBack() {
    if (watcher || !TOUCH.matches || !('CloseWatcher' in window)) return;
    try {
      watcher = new window.CloseWatcher();
    } catch {
      return;
    }
    watcher.onclose = () => {
      watcher = null;
      if (!open) return;
      if (!stage.showing()) return closeDock();
      stage.leave();
      watchBack();
    };
  }

  // ¿Hay WebGL? Se pregunta antes de descargar Three.js (el módulo más
  // pesado de la capa): sin WebGL no se baja nada y se queda el orbe de CSS,
  // sin los errores que Three escribe en consola al no poder crear contexto.
  // Se pregunta una vez, y el contexto de prueba se suelta en el acto: cada
  // uno cuenta para el tope de contextos vivos del navegador (16 en Chrome).
  let webgl = null;
  const hasWebGL = () => {
    if (webgl !== null) return webgl;
    try {
      const c = document.createElement('canvas');
      const gl = window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'));
      webgl = !!gl;
      if (gl) {
        const lose = gl.getExtension('WEBGL_lose_context');
        if (lose) lose.loseContext();
      }
    } catch {
      webgl = false;
    }
    return webgl;
  };

  function loadOrb() {
    if (PHONE.matches || orb || dock.dataset.orb) return;
    if (!hasWebGL()) {
      dock.dataset.orb = 'css';
      desk.body.dataset.orb = 'css';
      return;
    }
    dock.dataset.orb = 'loading';
    import(asset('js/laiya-avatar.js'))
      .then(m => {
        orb = m.createOrb(desk.canvas, {
          tokensFrom: dock,
          reducedMotion: REDUCED.matches,
          base: ROOT.href,
          // Sin contexto, el orbe de CSS; al volver, otra vez el de WebGL.
          onContext: s => (desk.body.dataset.orb = s === 'lost' ? 'css' : 'webgl'),
        });
        if (!orb) throw new Error('webgl');
        desk.attachOrb(orb);
        desk.body.dataset.orb = 'webgl';
        orb.setState(state);
      })
      .catch(() => {
        // Sin WebGL o sin módulos: se queda el orbe de CSS, que ya estaba.
        desk.body.dataset.orb = 'css';
      });
  }

  // La preferencia de movimiento puede cambiar con la página abierta (el
  // ajuste del sistema): el orbe la sigue sin recargar. La escena ya la
  // consulta en cada compás.
  if (REDUCED.addEventListener) REDUCED.addEventListener('change', e => orb && orb.setReduced && orb.setReduced(e.matches));

  /* --------------------------------------------------------------- abrir */

  el.launch.addEventListener('click', () => openDock());

  // Estado del lanzador mientras carga y si falla. El texto visible cambia
  // (no solo un atributo): quien pulsa sabe que algo pasa y, si falla, que
  // puede volver a intentarlo con el mismo botón —`load()` ya se rearma—.
  const LABEL = el.launch.textContent;
  function launchState(s) {
    el.launch.textContent = s === 'loading' ? MSG.loading : s === 'error' ? MSG.error : LABEL;
    if (s === 'loading') el.launch.setAttribute('aria-busy', 'true');
    else el.launch.removeAttribute('aria-busy');
    if (s === 'error') dock.dataset.error = 'true';
    else delete dock.dataset.error;
    // Un aviso se lee: mientras dura, la barra no se encoge ni se esconde.
    dock.dispatchEvent(new Event('laiya:launch'));
  }

  // Cerrada con el ratón o el dedo, el foco vuelve al lanzador pero nadie lo
  // está usando con el teclado: no cuenta para mantener la barra a la vista.
  let pointer = false;
  let parked = false;
  addEventListener('pointerdown', () => (pointer = true), { capture: true, passive: true });
  addEventListener('keydown', () => (pointer = parked = false), { capture: true });

  let opening = false;
  let closing = 0;
  async function openDock({ greet = true } = {}) {
    clearTimeout(closing);
    if (opening) return;
    opening = true;
    // Solo se anuncia la carga si tarda: con todo en caché no parpadea.
    const slow = setTimeout(() => launchState('loading'), 300);
    try {
      await load();
      launchState('idle');
    } catch {
      launchState('error');
      el.live.textContent = MSG.errorLive;
      return;
    } finally {
      clearTimeout(slow);
      opening = false;
    }
    if (open) return;
    open = true;
    dock.dataset.open = 'true';
    el.launch.hidden = true;
    el.launch.setAttribute('aria-expanded', 'true');
    el.form.hidden = false;
    el.close.hidden = false;
    el.voice.hidden = !('speechSynthesis' in window);
    el.mic.hidden = !(window.SpeechRecognition || window.webkitSpeechRecognition);
    el.suggest.hidden = false;
    document.documentElement.classList.add('syx-laiya-open');
    if (stage.mount) stage.mount();
    loadOrb();
    restore();
    requestAnimationFrame(() => {
      stage.settle();
      focusDock();
    });
    if (greet) {
      watchBack();
      stage.wake();
      const hello = engine.answer('', { currentFile: FILE, greeted: history.length > 0 });
      perform(hello, { record: false });
      track('laiya_open', { page: FILE });
    }
  }

  // Volver con «Atrás» tras cruzar el portal: el navegador puede devolver
  // esta página desde la bfcache tal como se quedó, tapada por el portal y
  // con la cámara puesta. Se limpia de golpe y la capa vuelve a la barra.
  window.addEventListener('pageshow', e => {
    if (!e.persisted || !stage) return;
    stage.reset();
    closeDock({ focus: false });
  });

  function closeDock({ focus = true } = {}) {
    clearTimeout(closing);
    if (!open) return;
    open = false;
    parked = pointer;
    if (watcher) watcher.destroy();
    watcher = null;
    if (recognition) recognition.abort();
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    stage.sleep();
    dock.dataset.open = 'false';
    el.form.hidden = true;
    el.close.hidden = true;
    el.voice.hidden = true;
    el.suggest.hidden = true;
    el.launch.hidden = false;
    el.launch.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('syx-laiya-open');
    setState('idle');
    requestAnimationFrame(() => {
      stage.settle();
      if (focus) el.launch.focus({ preventScroll: true });
    });
  }

  /* ----------------------------------------- no tapar navegación ni foco */

  // Cerrada, la barra no se sienta encima de los datos de la portada, que
  // quedan al pie del primer pantallazo, justo donde vive el lanzador.
  // Mientras se solapan hace una de dos cosas:
  //
  //  · sube lo justo para quedar encima (`--laiya-lift`), si arriba hay sitio
  //    libre: ni el texto ni los botones de la portada, y sin pasar de media
  //    pantalla;
  //  · si no lo hay —un móvil, donde la portada llena la pantalla entera—, se
  //    esconde bajo el borde (`data-ducked`) y vuelve en cuanto los datos han
  //    pasado por detrás. Con el foco dentro no se esconde: quien llega a ella
  //    con el teclado la ve.
  //
  // Antes subía como mucho dos alturas de barra y, si no bastaba, se quedaba
  // encima: tapaba los datos a 390 y a 820 px, y a 360 px subía sobre los
  // botones (visto el 06/12/2026).
  //
  // Y tampoco se sienta encima del foco de teclado, en ninguna página: al
  // tabular, un enlace podía quedar debajo de la barra con su contorno tapado
  // (WCAG 2.2 SC 2.4.11, Focus Not Obscured; auditado el 06/12/2026). El
  // `scroll-padding-bottom` de `base/_elements.scss` lo evita cuando el
  // navegador tiene que desplazar la página para enseñar el foco; esto cubre
  // el caso que queda, el del elemento que ya estaba a la vista debajo de la
  // barra. Solo con `:focus-visible`: un clic de ratón no mueve nada.
  //
  // Todo eso vale para el primer pantallazo de la portada, que le guarda un
  // sitio. En lo demás se leía a través de ella: tapaba titulares y párrafos
  // en casi todas las pantallas (visto el 31/12/2026). Ahí va de lado y
  // encogida al orbe (`data-side`, `data-compact`):
  //
  //  · si el margen de la página es más ancho que el orbe, vive en él y no
  //    pisa nada;
  //  · si no, se esconde al bajar y vuelve al subir, que es cuando se busca
  //    un mando; tampoco vuelve encima de los datos ni de los enlaces del pie.
  const AVOID = '.mol-fact-strip';
  const FOOT = [...document.querySelectorAll('.org-footer a, .org-footer p')];
  const COVER = document.querySelector('.org-cover');
  const EDGE = document.querySelector('.atom-wordmark');
  const LAND = '.org-cover__copy > :not(.org-cover__actions), .org-cover__actions > a';
  const avoid = [...document.querySelectorAll(AVOID)];
  const land = [...document.querySelectorAll(LAND)];
  dock.style.setProperty('--laiya-lift', '0px');
  {
    let liftTick = 0;
    let first = true;
    let side = false;
    let down = false;
    let lastY = scrollY;
    const hits = (r, b) => r.top < b.bottom && r.bottom > b.top && r.left < b.right && r.right > b.left;
    // De lado. Devuelve si hay que esconderla.
    const aside = held => {
      const page = document.documentElement;
      // Unos píxeles de vaivén no son un cambio de sentido.
      if (Math.abs(scrollY - lastY) > 8) {
        down = scrollY > lastY;
        lastY = scrollY;
      }
      const size = el.slot.offsetWidth;
      const room = EDGE ? EDGE.getBoundingClientRect().left : 0;
      if (held || room > size) return false;
      const end = scrollY + page.clientHeight >= page.scrollHeight - 2;
      if (down && !end) return true;
      const css = getComputedStyle(dock);
      const right = page.clientWidth - (parseFloat(css.right) || 0);
      const bottom = page.clientHeight - (parseFloat(css.bottom) || 0);
      const box = { left: right - size, right, top: bottom - size, bottom };
      return [...avoid, ...FOOT].some(n => hits(n.getBoundingClientRect(), box));
    };
    const lift = () => {
      liftTick = 0;
      let px = 0;
      let duck = false;
      const notice = 'error' in dock.dataset || el.launch.hasAttribute('aria-busy');
      const held = notice || (dock.contains(document.activeElement) && !parked);
      // Dos umbrales, para que no dude alrededor de uno solo.
      const was = side;
      const bar = el.slot.offsetHeight;
      side = !COVER || scrollY > (was ? bar / 2 : bar * 2);
      dock.dataset.side = String(side);
      dock.dataset.compact = String(side && !held);
      if (side && !open) duck = aside(held);
      else lastY = scrollY;
      if (!open) {
        const d = dock.getBoundingClientRect();
        // Dónde descansa la barra, sin subida ni escondite: se calcula desde
        // su `bottom`, no desde donde está ahora, que puede ser a medio camino.
        const bottom = document.documentElement.clientHeight - (parseFloat(getComputedStyle(dock).bottom) || 0);
        const top = bottom - d.height;
        const left = side ? d.left : (document.documentElement.clientWidth - d.width) / 2, right = left + d.width;
        const pad = parseFloat(getComputedStyle(dock).gap) || 8;
        if (!side) for (const n of avoid) {
          const r = n.getBoundingClientRect();
          if (r.top < bottom && r.bottom > top) px = Math.max(px, bottom - r.top + pad);
        }
        if (px) {
          const t = top - px - pad, b = bottom - px + pad;
          const busy =
            t < document.documentElement.clientHeight / 2 ||
            land.some(n => {
              const r = n.getBoundingClientRect();
              return r.top < b && r.bottom > t && r.left < right && r.right > left;
            });
          if (busy) {
            px = 0;
            duck = !held;
          }
        }
        // El foco de teclado. Aquí sí cuenta el solape horizontal: un enlace
        // enfocado a un lado de la barra no está tapado. Con un tope de dos
        // alturas de barra: si el elemento enfocado es mucho más alto —el
        // marco de una tarjeta— la barra solo le pisa una esquina, su
        // contorno se sigue viendo y subirla hasta librarlo entero la
        // mandaría a media pantalla.
        const f = document.activeElement;
        if (!duck && f && f !== document.body && !dock.contains(f) && f.matches(':focus-visible')) {
          const r = f.getBoundingClientRect();
          if (r.top < bottom && r.bottom > top && r.left < right && r.right > left) {
            const need = bottom - r.top + pad;
            if (need <= (bottom - top) * 2) px = Math.max(px, need);
          }
        }
      }
      // La primera vez se coloca sin transición: en un móvil nace escondida,
      // no se la ve bajar.
      if (first) dock.style.transition = 'none';
      dock.style.setProperty('--laiya-lift', `${Math.round(px)}px`);
      dock.dataset.ducked = String(duck);
      if (first) {
        first = false;
        void dock.offsetHeight;
        dock.style.transition = '';
      }
      // El orbe de verdad descansa sobre la ranura: si cambia de sitio, va.
      if (was !== side && !open && stage && stage.settle) stage.settle();
    };
    const queue = () => liftTick || (liftTick = requestAnimationFrame(lift));
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue, { passive: true });
    document.addEventListener('focusin', queue);
    document.addEventListener('focusout', queue);
    dock.addEventListener('laiya:launch', queue);
    dock.addEventListener('transitionend', e => e.propertyName === 'translate' && stage && stage.settle && stage.settle());
    lift();
    new MutationObserver(queue).observe(dock, { attributes: true, attributeFilter: ['data-open'] });
  }

  dock.addEventListener('click', e => {
    const t = e.target.closest('[data-laiya], [data-ask]');
    if (!t) return;
    if (t.dataset.ask) return ask(t.dataset.ask);
    const a = t.dataset.laiya;
    if (a === 'close') closeDock();
    else if (a === 'voice') toggleVoice();
    else if (a === 'mic') listen();
    else if (a === 'again') stage.resume();
    else if (a === 'origin') {
      stage.goBack();
      renderSuggestions(K.suggestions.start);
    } else if (a === 'return') goHome();
  });

  el.form.addEventListener('submit', e => {
    e.preventDefault();
    const q = el.input.value.trim();
    if (!q) return;
    // Se guarda el teclado antes de medir la escena: si no, la respuesta se
    // encuadraba en la media pantalla que queda y luego se quedaba allí.
    if (TOUCH.matches) dock.focus({ preventScroll: true });
    ask(q);
  });

  // Ctrl+K (⌘K en Mac) abre LAIYA o vuelve al campo, como el buscador de
  // muchos sitios. Con modificador y no con «/» a secas: un atajo de una sola
  // tecla imprimible se dispara al dictar o al teclear con un conmutador, y
  // WCAG 2.1.4 lo prohíbe si no se puede desactivar.
  document.addEventListener('keydown', e => {
    if (e.key.toLowerCase() !== 'k' || !(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
    e.preventDefault();
    if (open) {
      if (stage.unfold) stage.unfold();
      el.input.focus({ preventScroll: true });
    } else openDock();
  });

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !open || e.defaultPrevented) return;
    // Con el foco en otro control de la página (el tooltip de la
    // trayectoria, un menú), Escape es de ese control, no de LAIYA.
    const t = document.activeElement;
    const caption = document.querySelector('.mol-laiya-caption');
    if (t && t !== document.body && !dock.contains(t) && !(caption && caption.contains(t))) return;
    // Escape también dispara el «Atrás» de Android (CloseWatcher): una sola vez.
    if (watcher) e.preventDefault();
    if (recognition) return recognition.abort();
    if (stage.busy()) return stage.interrupt();
    closeDock();
  });

  // Gestos mínimos: el puntero cerca la pone curiosa y escribir la hace
  // centellear. Las cosquillas se retiraron: con quien se juega es con el
  // retrato de la portada, y LAIYA es el instrumento.
  const nearOrb = (e, f = 0.4) => {
    const r = stage.body.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    return Math.hypot(dx, dy) < r.width * f;
  };
  let lastNear = 0;
  window.addEventListener(
    'pointermove',
    e => {
      // Con la barra cerrada el orbe descansa en su ranura y no sigue al
      // puntero: cada mirada despertaba el bucle de WebGL mientras se lee la
      // página, sin que nadie hubiera abierto LAIYA.
      if (!orb || !stage || !open || PHONE.matches) return;
      const r = stage.body.getBoundingClientRect();
      orb.look((e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2), -(e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2));
      if (open && orb.react && performance.now() - lastNear > 1500 && nearOrb(e, 0.45)) {
        lastNear = performance.now();
        orb.react('near');
      }
    },
    { passive: true },
  );
  el.input.addEventListener('input', () => orb && orb.react && orb.react('type'));

  function setState(next) {
    state = next;
    dock.dataset.state = next;
    if (stage) stage.body.dataset.state = next;
    if (orb && !PHONE.matches) orb.setState(next);
  }

  /* -------------------------------------------------------- conversación */

  // Las preguntas que se pueden hacer sobre lo que LAIYA está señalando,
  // como sugerencias: cambian con cada paso del recorrido.
  function stepChips(step, i, total) {
    said = [];
    if (!guide || !step || !step.anchor) return;
    const e = guide.entry(step.anchor);
    if (!e) return;
    const list = guide.next(e, null).map(guide.label);
    // En el teléfono «Siguiente» ya está al lado; al acabar, la vuelta.
    if (i < total - 1) {
      if (!PHONE.matches) list.push(guide.label('next'));
    } else if (PHONE.matches && total > 1) list.push({ act: 'origin', label: K.ui.origin });
    if (list.length) renderSuggestions(list);
  }

  // Dentro de un recorrido: la pregunta va sobre lo que se está viendo. Las
  // órdenes (sigue, atrás, repite, para) mueven el recorrido; el resto se
  // contesta con frases de la página, sin mover la cámara. Devuelve false si
  // la pregunta no es sobre esto y debe ir al motor general.
  // ¿Reconoce el motor en la pregunta algo propio —una intención («¿con qué
  // herramientas trabaja?», «¿cómo usa la IA?»), lo que no se publica, o un
  // caso que no es el que se ve—? Entonces manda el motor.
  function strongElsewhere(question, anchor) {
    const a = engine.answer(question, { currentFile: FILE, topic, greeted: true });
    const e = (anchor && guide.entry(anchor)) || {};
    if (a.named) return true;
    return (a.kind === 'intent' && !['greet', 'help', 'here'].includes(a.intent)) || (a.kind === 'project' && a.focus && a.focus.file !== e.case && a.focus.file !== FILE);
  }

  // El elemento donde vive una frase citada: el bloque más pequeño de la
  // página (párrafo, fila, pie de figura…) cuyo texto la contiene. Sirve
  // para llevar la cámara a la cifra y no solo al titular de la sección.
  function nodeForQuote(anchorId, sentence) {
    const root = anchorId && document.querySelector(`[data-laiya="${CSS.escape(anchorId)}"]`);
    if (!root || !sentence) return null;
    const n = s => window.LaiyaEngine.norm(s).replace(/\s+/g, ' ');
    const probe = n(sentence).slice(0, 48);
    if (probe.length < 12) return null;
    let best = null;
    for (const el of root.querySelectorAll('p, li, dd, dt, td, th, figcaption, blockquote, h2, h3, h4, strong, b, span')) {
      if (n(el.textContent).includes(probe) && (!best || best.contains(el))) best = el;
    }
    if (!best) return null;
    // Un bloque que se pueda encuadrar: la figura o el párrafo que lo envuelve.
    return best.closest('figure, li, p, dd, tr, blockquote, .mol-section-heading') || best;
  }
  const offscreen = node => {
    const r = node.getBoundingClientRect();
    return r.top < 0 || r.bottom > innerHeight * 0.82 || r.height < 1;
  };

  // Una frase de LAIYA en el centro, sin señalar nada.
  const sayAlone = (text, shape = 'sphere') => stage.play({ steps: [{ node: null, text, blocks: [], shape, fx: [] }] });

  function askHere(question) {
    if (!guide || !stage) return false;
    const here = stage.current();
    if (!here || !here.anchor) {
      // Sin recorrido a la vista: las órdenes retoman el último (si una
      // interrupción lo cortó) o lo dicen claro, en vez de caer al buscador.
      const cmd = guide.command(question);
      if (cmd === 'leave') {
        el.input.value = '';
        stage.leave();
        return true;
      }
      if (!cmd) {
        // Una pregunta concreta sobre esta página: LAIYA va a donde está la
        // respuesta. Solo si el motor no reconoce algo más específico.
        const g = guide.answerPage(question);
        if (!g || strongElsewhere(question, null)) return false;
        const step = stepFromAnchor(g.anchor, { text: g.text, blocks: [{ type: 'quote', text: g.quote.join(' '), cite: g.cite || '' }] });
        if (!step || !step.node) return false;
        // Directo a la frase si no está en lo que se encuadra (en una sección
        // alta, el encuadre es su titular y la cifra queda más abajo).
        const where = nodeForQuote(g.anchor, g.quote[0]);
        if (where && !step.node.contains(where)) step.node = where;
        el.input.value = '';
        history.push({ role: 'user', text: question }, { role: 'ai', text: [g.text, ...g.quote].join(' ') });
        stage.play({ steps: [step] });
        said = [...g.quote];
        // `play` acaba de poner las sugerencias del paso; las de la respuesta mandan.
        renderSuggestions((g.ask || []).map(guide.label));
        return true;
      }
      el.input.value = '';
      const last = stage.last();
      if (!last) {
        renderSuggestions(K.suggestions.start);
        sayAlone(guide.copy.noTour);
      } else if (cmd === 'back') stage.back();
      else if (cmd !== 'stop') stage.resume();
      return true;
    }
    const peers = here.steps.map(st => st.anchor).filter(Boolean);
    const g = guide.answer(question, here.anchor, { said, peers });
    if (!g) return false;
    // ¿Es de verdad sobre esto, o una pregunta nueva? Las órdenes, los saltos
    // a otro paso y las preguntas sugeridas son de la guía. Si el motor
    // reconoce una intención propia («¿con qué herramientas trabaja?», «¿cómo
    // usa la IA?») o un caso que no es el que se ve, manda el motor: eso
    // abre su propio recorrido.
    const chip = Object.values(K.tourAsk || {}).includes(question.trim());
    // «¿El Mundial fue un encargo de Prensa Ibérica?» nombra un paso del
    // recorrido, pero no pide ir a él: si es propio o encargo, o algo que no
    // se publica, contesta el motor aunque la guía haya visto un salto.
    if (!g.command && !chip) {
      const a = engine.answer(question, { currentFile: FILE, topic, greeted: true });
      if (a.kind === 'intent' && (a.intent === 'ownership' || a.intent === 'private')) return false;
    }
    if (!g.command && !g.jump && !chip && strongElsewhere(question, here.anchor)) return false;
    history.push({ role: 'user', text: question });
    el.input.value = '';
    // La pregunta era sobre otro paso del recorrido: allí se va primero.
    if (g.jump) {
      stage.jumpTo(peers.indexOf(g.jump) >= 0 ? here.steps.findIndex(st => st.anchor === g.jump) : -1);
      if (!g.quote && !g.text) return true;
    }
    if (g.command) {
      if (g.command === 'leave') stage.leave();
      else if (g.command === 'next') {
        // En el último paso no hay más: se dice, en vez de no hacer nada.
        if (!stage.next()) stage.aside({ text: guide.copy.end });
      }
      else if (g.command === 'back') stage.back();
      else if (g.command === 'again') stage.again();
      else stage.pause();
      return true;
    }
    if (g.go && !g.quote) {
      goTo(g.go);
      return true;
    }
    track('laiya_aside', { kind: g.kind || 'free', anchor: here.anchor, page: FILE });
    const blocks = [];
    if (g.quote && g.quote.length) {
      said.push(...g.quote);
      blocks.push({ type: 'quote', text: g.quote.join(' '), cite: g.cite || '' });
    }
    if (g.go) blocks.push({ type: 'goto', file: g.go });
    history.push({ role: 'ai', text: [g.text, ...(g.quote || [])].join(' ') });
    history = history.slice(-12);
    const chips = (g.ask || []).map(guide.label);
    if (here.index < here.total - 1 && !PHONE.matches) chips.push(guide.label('next'));
    renderSuggestions(chips);
    // La cita vive fuera de lo que se ve (otra sección, o más abajo): allí.
    const where = g.quote && nodeForQuote(g.anchor || here.anchor, g.quote[0]);
    // Si ya está dentro de lo iluminado, la cámara no se mueve.
    const inside = where && here.step.node && here.step.node.contains(where) && !offscreen(where);
    const node = where && !inside ? where : null;
    stage.aside({ text: g.text, blocks, node: node || (g.anchor && g.anchor !== here.anchor ? (stepFromAnchor(g.anchor) || {}).node : null) });
    return true;
  }

  async function ask(question) {
    // Vacío o solo espacios: no hay pregunta.
    question = String(question || '').trim();
    if (!question || busy) return;
    clearTimeout(closing);
    watchBack();
    if (askHere(question)) return;
    busy = true;
    el.input.value = '';
    history.push({ role: 'user', text: question });
    let answer;
    // Si algo falla aquí (el motor, la escena, una petición), `busy` no puede
    // quedarse en true: LAIYA dejaría de aceptar preguntas hasta recargar.
    try {
      stage.thinking();
      el.suggest.innerHTML = '';
      answer = engine.answer(question, { currentFile: FILE, topic, greeted: true });
      track('laiya_question', { kind: answer.kind || 'intent', intent: answer.intent || '', page: FILE });
      const remote = K.remote && K.remote.endpoint;
      const fixed = answer.kind === 'intent' && answer.intent !== 'person';
      if (remote && !fixed) answer = await askRemote(question, answer);
    } catch (err) {
      answer = { kind: 'none', mood: 'sorry', text: K.voice.failed, suggestions: K.suggestions && K.suggestions.fallback };
      console.error('LAIYA', err);
    } finally {
      busy = false;
    }
    perform(answer, { record: true });
  }

  async function askRemote(question, local) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), K.remote.timeoutMs || 12000);
    try {
      const ctx = engine.context(question, 6);
      const res = await fetch(K.remote.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          lang: LANG,
          // Qué secciones, no su texto: el Worker lo lee del sitio publicado
          // (ver workers/laiya/worker.js). `refs` de la respuesta son índices
          // de esta misma lista.
          refs: ctx.map(c => ({ file: c.file, id: c.id })),
          history: history.slice(-6).map(h => ({ role: h.role, text: h.text })),
        }),
        signal: ctrl.signal,
      });
      if (!res.ok) throw new Error(res.status);
      const data = await res.json();
      if (!data || !data.text) throw new Error('empty');
      const out = Object.assign({}, local, { text: data.text, remote: true });
      const refs = (data.refs || []).map(i => ctx[i]).filter(Boolean);
      if (refs.length && (local.kind === 'none' || local.kind === 'search')) {
        out.blocks = refs.slice(0, 2).map(r => engine.excerpt(r.file, r.id)).filter(Boolean);
        out.focus = { file: refs[0].file, id: refs[0].id };
        out.kind = 'search';
        out.mood = 'neutral';
      }
      return out;
    } catch {
      return local;
    } finally {
      clearTimeout(timer);
    }
  }

  function perform(answer, { record = true } = {}) {
    if (answer.topic !== undefined) topic = answer.topic;
    if (record) {
      history.push({ role: 'ai', text: answer.text });
      history = history.slice(-12);
    }
    store.set('sessionStorage', KEY, { history, topic, suggestions: answer.suggestions || [] });
    renderSuggestions(answer.suggestions);
    stage.play(buildScene(answer));
    // Una despedida cierra la barra, salvo que se pregunte otra cosa antes.
    if (answer.dock) closing = setTimeout(closeDock, 2400);
  }

  function restore() {
    const saved = store.get('sessionStorage', KEY);
    if (!saved) return;
    history = saved.history || [];
    topic = saved.topic || null;
    renderSuggestions(saved.suggestions);
  }

  // Se vacía y se escribe en el fotograma siguiente: así un texto igual al
  // anterior («repite») se vuelve a anunciar. Un paso sin nada que decir
  // (sin frase ni bloques) no toca la región.
  let announceFrame = 0;
  function announce(text, more = '') {
    const full = [text, more].map(s => (s || '').trim()).filter(Boolean).join(' ');
    if (!full) return;
    el.live.textContent = '';
    cancelAnimationFrame(announceFrame);
    announceFrame = requestAnimationFrame(() => (el.live.textContent = full));
    if (voiceOn && text) speak(text);
  }

  // De qué página se viene, si trajo LAIYA (lo rellena el retorno, abajo).
  let cameFrom = null;
  // La vuelta: «Atrás» del navegador, que devuelve la página como estaba y en
  // su sitio. Si desde que se llegó se ha navegado por esta, «Atrás» ya no
  // lleva allí, y se cruza el portal en sentido contrario.
  function goHome() {
    track('laiya_return', { from: FILE, to: cameFrom.file });
    if (history_.length === cameFrom.length) history_.back();
    else goTo(cameFrom.file);
  }

  function renderSuggestions(list) {
    const chips = (list || [])
      .slice(0, 4)
      .map(s => (s.act ? `<button type="button" class="atom-laiya-chip" data-laiya="${s.act}">${esc(s.label)}</button>` : `<button type="button" class="atom-laiya-chip" data-ask="${esc(s)}">${esc(s)}</button>`));
    // Si se ha llegado aquí de la mano de LAIYA, la vuelta va siempre la
    // primera: a la vista sin arrastrar la fila.
    if (cameFrom) {
      const label = K.ui.returnTo.replace('{page}', cameFrom.name || K.ui.home);
      chips.unshift(`<button type="button" class="atom-laiya-chip" data-laiya="return" aria-label="${esc(label)}" title="${esc(label)}"><span aria-hidden="true">←&nbsp;</span>${esc(cameFrom.name || K.ui.homeShort)}</button>`);
    }
    el.suggest.innerHTML = chips.join('');
    el.suggest.scrollLeft = 0;
  }

  /* -------------------------------------------------------------- escenas */

  // Cada cosa que LAIYA señala tiene su forma, ligada a su tema: el enjambre
  // se convierte en lo que cuenta (ver js/laiya-avatar.js). `text:…` es texto
  // hecho de partículas, con la letra de display del sitio.
  const SHAPE_BY_FILE = {
    'case-42ds.html': 'text:42', // el nombre del sistema
    'case-sport.html': 'bars', // las cuatro cifras de la investigación
    'case-map.html': 'spain', // la geometría real del IGN
    'case-syx.html': 'text:SYX', // el nombre del sistema
    'case-worldcup.html': 'ball', // un balón: icosaedro truncado
    'case-atlas.html': 'globe', // un atlas
    'case-illustrations.html': 'pencil',
    'case-poetica.html': 'text:Aa', // letras: la materia de la obra
  };
  const SHAPE_BY_INTENT = {
    greet: 'sphere',
    identity: 'text:LAIYA',
    person: 'text:JLP',
    projects: 'stack',
    selfDirected: 'neural', // «AI-native execution»: lo que une a los cuatro es la IA
    career: 'stairs',
    tools: 'grid',
    ai: 'neural',
    accessibility: 'access',
    systems: 'stack',
    contact: 'envelope',
    hire: 'envelope',
    cv: 'page',
    writing: 'page',
    location: 'pin',
    languages: 'text:ES · EN',
    education: 'cap',
    thanks: 'sphere',
    bye: 'sphere',
    help: 'text:?',
    destroy: 'cloud',
  };

  // Cada respuesta se traduce a pasos sobre el DOM de ESTA página: qué nodo,
  // qué se dice, qué forma toma el enjambre y qué efectos se le aplican a la
  // página. Si lo que se pregunta no está aquí, el paso no lleva nodo:
  // LAIYA lo cuenta desde el centro con tarjetas y ofrece llevarte (portal).
  // Un paso a partir de un ancla `data-laiya`: el nodo que se encuadra, lo
  // que dice (su ficha del recorrido, o el texto que se le pase) y la forma
  // y los efectos que declara el propio HTML.
  function stepFromAnchor(id, over = {}, base = 'octa') {
    const node = document.querySelector(`[data-laiya="${CSS.escape(id)}"]`);
    if (!node) return null;
    const e = guide && guide.entry(id);
    const d = node.dataset;
    // Una sección se encuadra por su titular: entera si cabe; si no, el
    // mayor bloque que quepa alrededor de él.
    const labelled = node.getAttribute('aria-labelledby');
    const target = d.laiyaKind === 'section' && labelled ? stage.frameFor(labelled) : node;
    return {
      node: target,
      anchor: id,
      text: over.text != null ? over.text : (e && e.say) || '',
      blocks: over.blocks || [],
      shape: over.shape || d.laiyaShape || (e && e.case && SHAPE_BY_FILE[e.case]) || SHAPE_BY_FILE[FILE] || base,
      fx: over.fx || (d.laiyaFx ? d.laiyaFx.split(/\s+/) : []),
    };
  }

  // Qué recorrido cuenta cada intención. Los recorridos los declara el HTML
  // (`data-laiya-tour`, ver scripts/laiya.anchors.mjs) y su texto viene de
  // assets/laiya/tour-*.json: aquí solo se elige cuál.
  const TOUR_OF = { projects: 'projects', selfDirected: 'selfDirected', career: 'career', tools: 'tools', ai: 'ai', person: 'person', contact: 'contact', hire: 'contact' };
  // Un caso contado en la propia página: la apertura y, como mucho, cinco
  // secciones, las que traen cifras o resultados primero (en su orden).
  const CASE_TOUR_MAX = 6;

  function buildScene(a) {
    // Un proyecto del índice se señala solo, sin el grupo que lo rodea.
    const frame = id => {
      const item = a.work && document.getElementById(id) && document.getElementById(id).closest('li');
      // Si se pregunta por una versión, se señala la versión.
      return (item && ((a.group && item.closest('section').querySelector('.mol-project-index__version')) || item)) || stage.frameFor(id);
    };
    const steps = [];
    const base = SHAPE_BY_INTENT[a.intent] || (a.focus && SHAPE_BY_FILE[a.focus.file]) || 'octa';
    const add = step => step && step.node && steps.push(step);
    const slug = f => (f || '').replace(/^case-|\.html$/g, '');

    const fromAnchor = (id, over = {}) => stepFromAnchor(id, over, base);
    const tourSteps = (name, first = {}) => (guide ? guide.ids(name) : []).map((id, i) => fromAnchor(id, i === 0 ? first : {})).filter(Boolean);

    if (a.intent === 'destroy') {
      return { steps: [{ node: null, text: a.text, after: a.after, blocks: [], shape: 'cloud', special: 'gravity' }], mood: 'happy' };
    }

    if (a.kind === 'intent' && TOUR_OF[a.intent]) {
      const first = { text: a.text, shape: base };
      if (a.intent === 'person') first.blocks = (a.blocks || []).filter(b => b.type === 'quote');
      // En el teléfono, a los enlaces directamente: se tocan en la página.
      if (PHONE.matches && TOUR_OF[a.intent] === 'contact') add(fromAnchor('contact.links', { text: a.text }));
      if (!steps.length) steps.push(...tourSteps(TOUR_OF[a.intent], first));
    } else if (a.kind === 'intent') {
      if (a.intent === 'writing' && FILE === 'index.html') add({ node: frame(a.focus.id), text: a.text, blocks: a.blocks, shape: 'page', fx: ['marks'] });
      else if (a.intent === 'cv') add(fromAnchor('contact.links', { text: a.text }));
      else if (['location', 'languages', 'education'].includes(a.intent)) add(fromAnchor(`about.${a.intent}`, { text: a.text }));
      else if (a.intent === 'accessibility' || a.intent === 'systems')
        add(fromAnchor('project.42ds', { text: a.text, blocks: (a.blocks || []).filter(b => b.type === 'excerpt'), shape: a.intent === 'accessibility' ? 'access' : 'stack', fx: ['blueprint', 'marks'] }));
    }

    if (!steps.length && a.kind === 'project' && a.focus) {
      const shape = SHAPE_BY_FILE[a.focus.file] || base;
      if (a.focus.file === FILE) {
        // El caso en el que ya está: la apertura y lo que más cuenta de él.
        const ids = guide ? guide.ids('case') : [];
        const weight = id => {
          const t = ((guide.entry(id) || {}).s || []).map(x => x[1] || '').join(' ');
          return (/\bresult\b/.test(t) ? 2 : 0) + (/\bnumbers\b/.test(t) ? 1 : 0);
        };
        const chosen = ids.slice(1).map((id, i) => [id, i, weight(id)]).sort((x, y) => y[2] - x[2] || x[1] - y[1]).slice(0, CASE_TOUR_MAX - 1).sort((x, y) => x[1] - y[1]).map(x => x[0]);
        add(fromAnchor('case', { text: a.text, shape }) || { node: frame(document.querySelector('h1') && document.querySelector('h1').id), text: a.text, blocks: [], shape, fx: ['kinetic', 'marks'] });
        // Cada sección con una cifra se cuenta con ella («86 %», con dos
        // decimales como mucho: «8.333333%» es un ancho de columna); las demás,
        // con la forma del caso. Antes todo el recorrido llevaba la misma
        // figura y el enjambre no decía nada al pasar de una sección a otra.
        const figureOf = id => {
          const hit = ((guide.entry(id) || {}).s || []).map(x => x[0] || '').join(' ').match(/\b\d{1,3}(?:[.,]\d{1,2})?\s?%/);
          return hit ? 'text:' + hit[0] : shape;
        };
        for (const id of chosen) add(fromAnchor(id, { shape: figureOf(id) }));
      } else add(fromAnchor(`project.${slug(a.focus.file)}`, { text: a.text, blocks: (a.blocks || []).map(b => (b.type === 'project' ? { ...b, compact: true } : b)), shape, fx: ['scatter', 'tilt'] }));
    }

    if (!steps.length && (a.kind === 'section' || a.kind === 'search') && a.focus && a.focus.id) {
      // Si lo que se cuenta gira en torno a una cifra, el enjambre se
      // convierte en ella («86 %»); si no, en la forma del caso.
      const figure = (((a.blocks || [])[0] || {}).text || '').match(/\d+(?:[.,]\d+)?\s?%/);
      if (a.focus.file === FILE) {
        const id = `section.${a.focus.id.replace(/-title$/, '')}`;
        const shape = figure ? 'text:' + figure[0] : SHAPE_BY_FILE[FILE] || 'octa';
        add(fromAnchor(id, { text: a.text, shape, ...(a.work ? { blocks: a.blocks } : {}) }) || { node: frame(a.focus.id), anchor: id, text: a.text, blocks: a.work ? a.blocks : [], shape, fx: ['kinetic', 'marks'] });
        const more = a.work ? [] : (a.blocks || []).slice(1);
        if (steps.length && more.length) steps.push({ node: null, text: '', blocks: more, shape: SHAPE_BY_FILE[FILE] || 'octa' });
      } else {
        // Vive en un caso cuya tarjeta está en esta página: se señala la
        // tarjeta y el extracto va en el subtítulo, con su enlace al caso.
        add(fromAnchor(`project.${slug(a.focus.file)}`, { text: a.text, blocks: a.work ? a.blocks : (a.blocks || []).slice(0, 1), shape: figure ? 'text:' + figure[0] : SHAPE_BY_FILE[a.focus.file] || base, fx: ['scatter', 'tilt'] }));
      }
    }

    if (!steps.length) {
      const blocks = [...(a.blocks || [])];
      // Lo que vive en otra página: una puerta para ir.
      if (a.focus && a.focus.file !== FILE && !blocks.some(b => ['excerpt', 'project', 'note'].includes(b.type)))
        blocks.push({ type: 'goto', file: a.focus.file, id: a.focus.id });
      const sorry = a.kind === 'none';
      steps.push({ node: null, text: a.text, blocks, shape: sorry ? 'text:?' : base, fx: sorry ? ['tremble'] : [] });
    }
    // Un texto que anuncia algo con «:» y no lleva bloques detrás apunta a lo
    // que está iluminado en la página: se cierra con punto para que no
    // parezca cortado («Su postura, en sus palabras.»).
    for (const s of steps) if (s.node && !(s.blocks && s.blocks.length) && /:\s*$/.test(s.text || '')) s.text = s.text.replace(/:\s*$/, '.');
    return { steps: steps.filter(s => s.text || s.blocks.length), mood: a.mood };
  }

  /* ----------------------------------------------------------- navegación */

  function goTo(file, id) {
    track('laiya_goto', { from: FILE, to: file, section: id || '' });
    if (file === FILE) {
      // Con ancla, el paso es de la guía: se puede preguntar sobre él.
      const step = stepFromAnchor(id ? `section.${id.replace(/-title$/, '')}` : 'case');
      if (step && step.node) return stage.play({ steps: [step] });
      const own = id && document.getElementById(id);
      const node = own && own.matches('.mol-project-index li') ? own : id ? stage.frameFor(id) : document.querySelector('h1');
      const text = (node && (node.querySelector('h1, h2, h3, h4') || node).textContent.replace(/[→↗]\s*$/, '').trim()) || '';
      // Un ancla que ya no existe: mejor saludar que un cuadro vacío.
      if (!node || !text) return welcome();
      stage.play({ steps: [{ node, text, blocks: [] }] });
      return;
    }
    // A otra página: la conversación viaja en sessionStorage, y al llegar la
    // escena sigue donde estaba.
    store.set('sessionStorage', KEY + ':resume', { focus: id || null, from: FILE });
    stage.portalOut(pageHref(file, id));
  }

  /* ------------------------------------------------------------- bloques */

  function sourceLabel(selfDirected) {
    return selfDirected ? `<span class="atom-laiya-tag atom-laiya-tag--own">${esc(K.ui.selfDirected)}</span>` : '';
  }

  function renderBlock(b) {
    const U = K.ui;
    switch (b.type) {
      case 'quote':
        return `<blockquote class="mol-laiya-quote"><p>${esc(b.text)}</p><footer>${esc(b.cite)}</footer></blockquote>`;

      case 'person':
      case 'facts':
        return `<dl class="mol-laiya-facts">${(b.facts || b.items || []).map(f => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`).join('')}</dl>`;

      case 'projects':
        return `<ul class="mol-laiya-projects">${b.items
          .map(
            p => `<li><a class="mol-laiya-project" href="${esc(pageHref(p.file))}" data-goto="${esc(p.file)}">
  <img src="${esc(asset(p.image))}" alt="" width="1200" height="630" loading="lazy" decoding="async">
  <span class="mol-laiya-project__body">
    <span class="mol-laiya-project__register">${esc(p.capability ? p.capability.register : '')}${sourceLabel(p.selfDirected)}</span>
    <b>${esc(p.name)}</b>
  </span></a></li>`,
          )
          .join('')}</ul>`;

      case 'project': {
        const p = b.item;
        return `<div class="mol-laiya-case">
  ${b.compact ? '' : `<a class="mol-laiya-case__visual" href="${esc(pageHref(p.file))}" data-goto="${esc(p.file)}"><img src="${esc(asset(p.image))}" alt="${esc(p.headline)}" width="1200" height="630" loading="lazy" decoding="async"></a>`}
  <p class="mol-laiya-case__kicker">${esc(p.capability ? p.capability.register + ' · ' + p.name : p.name)}${sourceLabel(p.selfDirected)}</p>
  <blockquote class="mol-laiya-quote mol-laiya-quote--plain"><p>${esc(p.description)}</p></blockquote>
  ${
    b.sections && b.sections.length
      ? `<ul class="mol-laiya-chips">${b.sections
          .slice(0, 4)
          .map(s => `<li><a class="atom-laiya-chip" href="${esc(pageHref(p.file, s.id))}" data-goto="${esc(p.file + '#' + s.id)}">${esc(s.label)}</a></li>`)
          .join('')}</ul>`
      : ''
  }
  <a class="atom-cta mol-laiya-case__cta" href="${esc(pageHref(p.file))}" data-goto="${esc(p.file)}">${esc(U.open)} ${ICON.arrow}</a>
</div>`;
      }

      case 'excerpt': {
        const here = b.file === FILE;
        return `<div class="mol-laiya-excerpt">
  <p class="mol-laiya-excerpt__source">${esc(b.page)}${b.kicker ? ' · ' + esc(b.kicker) : ''}${sourceLabel(b.selfDirected)}</p>
  <p class="mol-laiya-excerpt__title">${esc(b.title)}</p>
  <blockquote class="mol-laiya-quote mol-laiya-quote--plain"><p>${esc(b.text)}</p></blockquote>
  <a class="atom-text-link mol-laiya-excerpt__go" href="${esc(pageHref(b.file, b.id))}" data-goto="${esc(b.file + (b.id ? '#' + b.id : ''))}">${esc(here ? U.showOnPage : U.goTo)} ${ICON.arrow}</a>${(b.links || [])
          .map(l => `
  <a class="atom-text-link mol-laiya-excerpt__go" href="${esc(l.href)}" rel="noopener" target="_blank">${esc(U[l.label])} ↗</a>`)
          .join('')}
</div>`;
      }

      // Un artículo: vive fuera de LAIYA, así que se va con un enlace normal.
      case 'note':
        return `<div class="mol-laiya-excerpt">
  <p class="mol-laiya-excerpt__source">${esc(K.ui.notes)} · ${esc(b.topic)}</p>
  <p class="mol-laiya-excerpt__title">${esc(b.title)}</p>
  <blockquote class="mol-laiya-quote mol-laiya-quote--plain"><p>${esc(b.summary)}</p></blockquote>
  <a class="atom-text-link mol-laiya-excerpt__go" href="${esc(b.file)}">${esc(K.ui.readNote)} ${ICON.arrow}</a>
  <a class="atom-text-link mol-laiya-excerpt__go" href="writing/">${esc(K.ui.allNotes)} ${ICON.arrow}</a>
</div>`;

      case 'timeline':
        return `<ol class="mol-laiya-timeline">${b.items
          .map(
            (s, i) => `<li style="--laiya-step:${i}">
  <p class="mol-laiya-timeline__when">${esc(s.when)}</p>
  <p class="mol-laiya-timeline__org"><b>${esc(s.org)}</b> <span>${esc(s.scope)}</span></p>
</li>`,
          )
          .join('')}</ol>`;

      case 'tools':
        return `<div class="mol-laiya-tools">${b.tools
          .map(g => `<div class="mol-laiya-tools__group"><p>${esc(g.group)}</p><ul class="mol-laiya-chips">${g.items.map(t => `<li><span class="atom-laiya-chip atom-laiya-chip--static">${esc(t)}</span></li>`).join('')}</ul></div>`)
          .join('')}</div>`;

      case 'contact': {
        const rows = [];
        if (!b.only || b.only === 'email')
          rows.push(`<li><a href="mailto:${esc(b.email)}"><span class="mol-laiya-contact__label">Email</span><span class="mol-laiya-contact__value">${esc(b.email)}</span>${ICON.arrow}</a></li>`);
        if (!b.only)
          rows.push(`<li><a href="${esc(b.linkedin)}" rel="noopener" target="_blank"><span class="mol-laiya-contact__label">LinkedIn</span><span class="mol-laiya-contact__value">${esc(b.linkedin.replace(/^https:\/\/www\./, ''))}</span>${ICON.arrow}</a></li>`);
        if (!b.only || b.only === 'cv')
          rows.push(`<li><a href="${esc(asset(b.cv))}" type="application/pdf" download><span class="mol-laiya-contact__label">CV</span><span class="mol-laiya-contact__value">PDF</span>${ICON.arrow}</a></li>`);
        return `<ul class="mol-laiya-contact">${rows.join('')}</ul>`;
      }

      case 'goto':
        return `<a class="atom-cta" href="${esc(pageHref(b.file, b.id))}" data-goto="${esc(b.file + (b.id ? '#' + b.id : ''))}">${esc(U.goTo)} ${ICON.arrow}</a>`;

      default:
        return '';
    }
  }

  /* ---------------------------------------------------------------- voz */

  function syncVoice() {
    const U = K.ui;
    el.voice.setAttribute('aria-pressed', String(voiceOn));
    el.voice.setAttribute('aria-label', voiceOn ? U.voiceOff : U.voiceOn);
    el.voice.title = voiceOn ? U.voiceOff : U.voiceOn;
  }

  function toggleVoice() {
    voiceOn = !voiceOn;
    store.set('localStorage', 'laiya:voice', voiceOn);
    if (!voiceOn && 'speechSynthesis' in window) speechSynthesis.cancel();
    syncVoice();
  }

  function speak(text) {
    if (!('speechSynthesis' in window) || !text) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = K.ui.locale;
    const voices = speechSynthesis.getVoices();
    const want = K.ui.locale.toLowerCase();
    u.voice = voices.find(v => v.lang.toLowerCase() === want) || voices.find(v => v.lang.toLowerCase().startsWith(want.slice(0, 2))) || null;
    u.rate = 1.02;
    u.onboundary = () => orb && orb.pulse(0.9);
    speechSynthesis.speak(u);
  }

  function listen() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    if (recognition) return recognition.stop();
    let problem = '';
    recognition = new SR();
    recognition.lang = K.ui.locale;
    recognition.interimResults = true;
    let finalText = '';
    el.mic.setAttribute('aria-pressed', 'true');
    el.mic.setAttribute('aria-label', K.ui.micStop);
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    setState('listening');
    recognition.onresult = e => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) finalText += e.results[i][0].transcript;
        else interim += e.results[i][0].transcript;
      }
      el.input.value = (finalText + interim).trim();
      if (orb) orb.pulse(0.7);
    };
    const done = () => {
      recognition = null;
      el.mic.setAttribute('aria-pressed', 'false');
      el.mic.setAttribute('aria-label', K.ui.mic);
      if (state === 'listening') setState('idle');
    };
    recognition.onend = () => {
      done();
      if (!open) return;
      const q = finalText.trim();
      if (q) ask(q);
      else if (problem) note(problem);
    };
    // Sin permiso, o sin haber oído nada, el botón se apagaba sin más y no
    // había forma de saber por qué. Cancelar a propósito no es un fallo.
    recognition.onerror = e => {
      if (e.error !== 'aborted') problem = e.error === 'no-speech' ? K.voice.micSilent : K.voice.micBlocked;
    };
    try {
      recognition.start();
    } catch {
      done();
      note(K.voice.micBlocked);
    }
  }

  // El saludo, sin que nadie haya preguntado.
  const welcome = () => perform(engine.answer('', { currentFile: FILE, greeted: history.length > 0 }), { record: false });

  // Llegar a un caso desde la capa: LAIYA dice dónde estás, señala la
  // apertura y ofrece recorrerlo; desde aquí ya se le puede preguntar.
  function arrive() {
    const name = guide && (guide.copy && (K.pages.find(p => p.file === FILE) || {}).name);
    const step = guide && stepFromAnchor('case');
    if (!step || !step.node || !name) return welcome();
    const e = guide.entry('case') || {};
    step.text = `${guide.copy.arrive.replace('{case}', name)} ${e.say || ''}`.trim();
    stage.play({ steps: [step] });
    renderSuggestions([guide.copy.walk, ...guide.next(e, null).map(guide.label)].slice(0, 4));
  }

  /* ------------------------------------------------------------- retorno */

  // Si se llegó aquí desde la propia capa: el portal se cierra sobre el orbe
  // y la escena sigue con la sección que se pidió.
  const resume = store.get('sessionStorage', KEY + ':resume');
  if (resume) {
    // La pantalla llega tapada —el portal sigue cerrado— hasta que el orbe
    // está listo para abrirlo; sin esto se ve un instante la página desnuda.
    // En el teléfono no hay portal: la página se ve desde el primer momento.
    if (!PHONE.matches) document.documentElement.classList.add('syx-laiya-arriving');
    store.drop('sessionStorage', KEY + ':resume');
    // Con mala cobertura LAIYA puede tardar, o no llegar: la página que se
    // pidió ya está debajo, y a los 4 s se enseña sin esperarla.
    let late = false;
    const uncover = setTimeout(() => {
      late = true;
      document.documentElement.classList.remove('syx-laiya-arriving');
    }, 4000);
    if (PHONE.matches) addEventListener('touchmove', () => (late = true), { once: true, passive: true });
    load()
      .then(async () => {
        clearTimeout(uncover);
        if (resume.from && resume.from !== FILE)
          cameFrom = { file: resume.from, length: history_.length, name: resume.from === 'index.html' ? '' : (K.pages.find(p => p.file === resume.from) || {}).name };
        await openDock({ greet: false });
        // Si ya se está leyendo la página, no se le echa encima el portal ni
        // un recorrido: LAIYA se abre abajo y espera.
        if (late) {
          store.drop('sessionStorage', 'laiya:portal');
          return renderSuggestions(guide ? [guide.copy.walk, ...K.suggestions.start.slice(0, 2)] : K.suggestions.start);
        }
        const opening = stage.portalIn();
        document.documentElement.classList.remove('syx-laiya-arriving');
        await opening;
        if (resume.focus) goTo(FILE, resume.focus);
        else arrive();
      })
      .catch(() => document.documentElement.classList.remove('syx-laiya-arriving'));
  }
})();
