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
 *     segundos de quietud. Después se duerme y ronca alrededor de un minuto
 *     (ver SNORE); luego ya no se mueve nada hasta que alguien la despierta:
 *     el movimiento propio tiene final. Mientras está
 *     despierta flota, muy poco (ver FLOAT), y cada estado la calibra; la
 *     flotación se apaga al dormirse y el bucle de pintado se para con ella.
 *   - En pantallas estrechas no hay cabeza: el SCSS oculta el escenario y el
 *     marcado no pide la imagen. Aquí se comprueba que el escenario se ve.
 *   - Si la mantienen pulsada sin girarla, bizquea hacia la nariz. Con doble
 *     clic guiña un ojo; harta de que la pinchen, niega con la cabeza.
 *   - Cada botón de la portada tiene su cara, mientras el puntero o el foco
 *     están en él, y las dos son a cámara: deja de seguir al puntero y mira a
 *     quien va a pulsar. Ante «Selected work», irónica: de medio lado, los
 *     párpados a media asta, una ceja muy arriba y los ojos en blanco, de
 *     hastío, con toda la cabeza: aprieta los párpados, los ojos hacen el
 *     arco, la cabeza los sigue echándose atrás y acaba en un suspiro. Dura
 *     poco más de un segundo.
 *     Ante «About me», que va de ella, picantona: de frente, la barbilla
 *     baja, mirando desde debajo de las cejas, que suben dos veces seguidas,
 *     y un guiño. Al hacer scroll agacha la cabeza hacia donde va la página.
 *   - Si el puntero se queda quieto en un punto, se queda mirándolo sin
 *     pestañear y los ojos se le van poniendo rojos: los abre más, frunce el
 *     ceño, se arrima y le tiemblan. Cuando no puede más los aprieta con
 *     fuerza, parpadea deprisa, sacude la cabeza y se le pasa. Y entonces
 *     pide explicaciones a quien tiene el ratón: los ojos se van primero a
 *     cámara, la cabeza los sigue hasta ponerse de frente, con la barbilla
 *     baja y una ceja en alto, y remata con un golpe de barbilla, el «¿y
 *     bien?», sin apartar la mirada. Mover el puntero antes también se lo
 *     quita, con un parpadeo.
 *   - Si la marean —el puntero de un lado a otro a toda prisa durante varios
 *     segundos, clics al aire— para probar qué hace, se planta: deja de
 *     seguir al puntero, se vuelve a cámara con el ceño fruncido y se va
 *     acercando muy despacio, entornando los ojos, hasta quedarse encima.
 *     Allí mira de arriba abajo, levanta una ceja y cierra los ojos una vez,
 *     sin prisa. Luego se retira poco a poco, sin quitar la vista hasta el
 *     final, y vuelve a lo suyo. Son casi diez segundos, a propósito. Pasa pocas
 *     veces: tras cada una descansa y la siguiente cuesta más (ver FUSS).
 *   - Los enlaces de la cabecera tienen cada uno un microgesto, sin dejar de
 *     mirar al puntero: reconoce su nombre en el logotipo, asiente ante
 *     «Work», repasa dos renglones por encima de las gafas ante «Writing», se
 *     ladea ante «About», se arrima atenta ante «Contact», se
 *     pone seria y se recoloca las gafas ante el CV, y ladea la cabeza,
 *     curiosa, ante el cambio de idioma.
 *   - Ante el botón que abre LAIYA, recelosa: lo mira con los ojos
 *     entornados y una ceja arriba, se echa un poco atrás y, una vez, mira de
 *     reojo a cámara —«¿de verdad se lo vas a preguntar a ella?»— y le sube
 *     las cejas dos veces, las dos a la vez, sugerente, antes de volver al
 *     botón.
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
 *   - De un movimiento al siguiente no se ve el paso (ver MOTION, al final).
 *     Un gesto que se corta, o que pisa otro, no desaparece: se deshace. El
 *     gesto de un botón es de ese botón: empieza si el puntero se queda en él
 *     y se va con él. De paso por los botones solo cambia la cara.
 *   - Ante cada botón —los de la cabecera, los dos de la portada y el de
 *     LAIYA— dice, en el bocadillo, qué pasa al pulsarlo, y se calla cuando el
 *     puntero o el foco se van.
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
  low: { thick: 0.014, reach: 1.1, fade: [0.6, 1], rest: 0, blink: 0.12, wink: 0.32 },
};
// Bizqueo: al mantenerla pulsada sin girarla, los ojos se van hacia el puente
// de la nariz. `after` y `time` son la espera y lo que tarda en bizquear del
// todo (ms); `turn` y `down`, lo que gira cada ojo hacia dentro y hacia abajo.
// `grip` y `back`, lo deprisa que los ojos siguen al bizqueo mientras la
// pulsan y lo deprisa que se descruzan al soltarla (1/s).
const CROSS = { after: 350, time: 2200, turn: 0.4, down: 0.07, grip: 30, back: 12 };
// Aguantar la respiración: pulsada y sin girarla, además de bizquear se queda
// sin aire, y al soltarla lo recupera. Con los principios de la animación:
//  · anticipación — al cogerla toma aire: se estira (`swell`) en `gulp` s.
//  · tiempo y entrada lenta — el color no sube a ritmo fijo: tras `after` s
//    empieza despacio y se acelera hasta `full` s (va elevado a `curve`: al
//    cuadrado tardaba tres segundos en notarse y el aguante se quedaba sin
//    nada que mirar).
//  · puesta en escena — el color cuenta cuánto lleva: de su piel a colorada
//    (`flush`, lo que multiplica al color) hasta `turn` del recorrido y de
//    ahí a amoratada (`choke`).
//  · acción secundaria — cuanto menos aire, más tiembla (`shake`, rad, a
//    `rate` rad/s) y más quieta se queda la trama (`hush`).
//  · puesta en escena del aguante — no es una espera: va a más. Pasado
//    `strain.from` del recorrido aprieta: se le cierran los párpados
//    (`lid`, `low`), frunce más (`brow`) y mete la barbilla (`nod`). Así la
//    bocanada sale de unos ojos casi cerrados, y el contraste la hace mayor.
//    Y tiene final: a los `limit` s no puede más y coge aire ella sola,
//    aunque la sigan pulsando.
//  · exageración — contenida: el color llega lejos, el gesto no.
//  · exageración — en el aguante, contenida; al soltarla, toda: es como
//    quien sale a la superficie cuando ya no podía más.
//  · puesta en escena, pose a pose — si aguantó lo bastante (`enough`), al
//    soltarla van tres poses y ninguna pisa a la otra:
//      1. la bocanada (MOOD.gasping, `gasp`): los ojos como platos, las
//         cejas en su tope, la barbilla arriba y estirada todo lo que da,
//         echándose atrás. `kick` son los impulsos —lo que se estira, lo que
//         levanta la barbilla y lo que se echa atrás—, `ring` la fuerza del
//         anillo de la trama y `time` lo que la sostiene (ms): coger tanto
//         aire lleva su tiempo.
//      2. el jadeo (`pant`): suelta y vuelve a coger, cada vez con menos
//         fuerza y más despacio —cuándo suelta (ms) y con cuánta—; `draw` es
//         lo que tarda en volver a coger (ms) y `again` la parte de esa
//         fuerza con la que lo hace. Los ojos siguen abiertos y se van
//         soltando —MOOD.keen en el segundo, MOOD.winded en el tercero—:
//         la cara cuenta que se le va pasando. `puff` es la parte de la
//         fuerza de la bocanada con la que jadea. Nada más coger la
//         bocanada parpadea dos veces seguidas (`blinks`, cuándo, ms), como
//         quien recobra el pulso: es la acción secundaria del jadeo.
//      3. el alivio (MOOD.eased, `sigh`): a los `ease` ms cierra los ojos y
//         suelta el último, largo y sin golpe (`out`, la parte de la fuerza:
//         con más, la cabeza se aplastaba hasta su tope y el suspiro parecía
//         un estornudo); dura `relief` ms. Y solo entonces habla: nadie dice
//         nada mientras le falta el aire.
//  · squash & stretch — cada bocanada estira y cada soplido aplasta.
//  · arcos — la barbilla sube al coger aire y cae al soltarlo.
//  · continuidad y acción solapada — el color vuelve el último, saliendo
//    despacio (`drain`, 1/s; `fill` es lo deprisa que sigue al aguante
//    mientras la pulsan) y pasándose de largo: se queda pálida un momento
//    (`pale`, lo que multiplica al color; se le va a `wan` 1/s).
const BREATH = {
  after: 0.35, full: 5.5, gulp: 0.7, swell: 0.04, flush: [1, 0.6, 0.56], choke: [0.76, 0.5, 0.88], turn: 0.55,
  curve: 1.5, limit: 7.5, strain: { from: 0.5, lid: 0.5, low: 0.14, brow: 0.3, nod: 0.08 },
  shake: 0.012, rate: 38, hush: 0.6, enough: 0.3, fill: 8, drain: 1.1,
  gasp: { time: 950, kick: [2.6, 2.2, 6], ring: 1.4 },
  pant: [[950, 1.7], [1750, 1.3], [2750, 0.9]], puff: 0.8, draw: 330, again: 0.85, blinks: [1120, 1640],
  ease: 3950, relief: 1900, out: 0.3, sigh: { power: 1.1, speed: 0.6, width: 0.3, life: 2.6 },
  pale: [1.06, 1.14, 1.16], wan: 0.45,
};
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
  // Picantona, ante el enlace que habla de ella: la barbilla baja y la mirada
  // desde debajo de las cejas, los párpados entornados, una ceja arriba y la
  // cabeza ladeada.
  coy: { stare: true, lid: 0.24, low: 0.2, brow: 0.3, skew: 0.6, nod: 0.07, tilt: 0.1, pace: 0.9, stretch: 0.01 },
  // Irónica, ante el botón del trabajo: párpados a media asta, una ceja muy
  // arriba —la otra que con la picantona— y la cabeza ladeada al otro lado.
  wry: { stare: true, lid: 0.3, low: 0.08, brow: 0.05, skew: -0.9, nod: -0.02, tilt: -0.07, pace: 0.8, stretch: 0 },
  // Recelosa, ante el botón de LAIYA: los ojos entornados desde abajo, una
  // ceja arriba y la cabeza ladeada, apartándose. Las cejas no llegan a sus
  // topes (`ease` rebaja lo que bajan por mirar abajo): pegadas a ellos no
  // tenían recorrido y cualquier gesto encima se veía a saltos.
  wary: { ease: 0.4, lid: 0.2, low: 0.28, brow: 0, skew: 0.5, nod: 0.03, tilt: -0.06, pace: 0.75, stretch: -0.01 },
  // Pidiendo explicaciones, a cámara, tras quedarse sin pestañear por culpa
  // de quien mira: una ceja en su tope de arriba y la otra en el de abajo, el
  // párpado de abajo tenso, la barbilla baja —mira desde debajo de las
  // cejas— y la cabeza ladeada. Llega de golpe.
  indignant: { lid: 0.05, low: 0.24, brow: -0.15, skew: 1, nod: 0.07, tilt: 0.085, pace: 1.7, stretch: 0.02 },
  // Juzgando a quien la marea, a cámara: el ceño fruncido, los párpados
  // tensos, la barbilla baja —mira desde debajo de las cejas— y sin ladearse.
  // Va despacio: pesa.
  judging: { lid: 0.16, low: 0.26, brow: -0.8, skew: 0, nod: 0.09, tilt: 0, pace: 0.6, stretch: 0 },
  // Aliviada, al recuperar el aire (ver BREATH): los ojos cerrados sin
  // apretar, las cejas arriba y sueltas, la barbilla caída y la cabeza algo
  // ladeada, desinflada. Va despacio: es un suspiro.
  eased: { lid: 1.15, low: 0.02, brow: 0.7, skew: 0, nod: 0.17, tilt: 0.09, pace: 0.45, stretch: -0.05 },
  // La bocanada de quien casi se ahoga (ver BREATH): los ojos todo lo
  // abiertos que dan, las cejas en su tope, la barbilla arriba y estirada.
  // Llega de golpe.
  gasping: { lid: -0.13, low: -0.03, brow: 1, skew: 0, nod: -0.2, tilt: 0, pace: 2.4, stretch: 0.1 },
  // Sin resuello, al final del jadeo: los ojos ya casi en su sitio, las
  // cejas aún algo arriba.
  winded: { lid: 0.05, low: 0.04, brow: 0.35, skew: 0, nod: 0.03, tilt: 0.02, pace: 0.8, stretch: 0.01 },
  // Concentrada en lo que selecciona quien lee: párpados entornados, ceño
  // fruncido y la barbilla algo baja.
  focused: { lid: 0.4, low: 0.3, brow: -0.55, skew: 0, nod: 0.05, tilt: 0.03, pace: 0.7, stretch: -0.015 },
};
// Microexpresiones, ante los enlaces de la cabecera: la cara neutra con un
// matiz, sin dejar de mirar al puntero. `near` es lo que se
// acerca a la cámara (unidades). `ease` rebaja lo que suben las cejas por
// mirar arriba: la cabecera está arriba del todo, las cejas ya estaban en su
// tope y no quedaba sitio para que cada enlace las moviera a su manera.
//
// Cada una se lee por una cosa distinta, que es lo que la separa de la de al
// lado (la puesta en escena: una idea por pose): el nombre, por la barbilla;
// el trabajo, por lo que se estira; las notas, por la barbilla baja y la
// mirada por encima de las gafas; «About», por el ladeo; el contacto, por
// lo que se arrima; el CV, por lo que se echa atrás y frunce; el idioma, por
// el ladeo al otro lado. Con todas a medio gas se parecían entre sí, y el
// ritmo (`pace`) también las separa: el contacto llega deprisa, el pudor
// despacio.
const EASE = 0.3;
const MICRO = {
  // Su nombre: orgullo. Barbilla bien arriba, erguida, cejas altas.
  name: { ...MOOD.neutral, ease: EASE, lid: 0.06, brow: 0.3, nod: -0.085, pace: 1.1, stretch: 0.035 },
  // El trabajo: ganas. Ojos abiertos, cejas arriba del todo, se estira y se
  // adelanta un poco.
  work: { ...MOOD.neutral, ease: EASE, lid: -0.03, low: 0, brow: 0.6, pace: 1.5, stretch: 0.045, near: 0.14 },
  // Las notas: la de quien corrige un texto. Barbilla baja, las gafas
  // escurridas por la nariz (`slip`, radianes sobre las patillas) y las cejas
  // arriba, desiguales, para mirar por encima. Sin prisa.
  writing: { ...MOOD.neutral, ease: EASE, lid: 0.12, low: 0.16, brow: 0.5, skew: -0.45, nod: 0.2, pace: 0.85, stretch: -0.01, near: 0.12, slip: 0.2 },
  // Sobre ella: pudor. Muy ladeada, la barbilla baja, una ceja arriba y los
  // párpados caídos; se encoge y llega despacio.
  about: { ...MOOD.neutral, ease: EASE, lid: 0.28, low: 0.16, brow: 0.05, skew: 0.75, nod: 0.05, tilt: 0.12, pace: 0.7, stretch: -0.02 },
  // Contacto: atenta. Se arrima mucho, de golpe, con los ojos muy abiertos.
  contact: { ...MOOD.neutral, ease: EASE, lid: -0.04, low: 0, brow: 0.7, nod: -0.02, pace: 1.6, stretch: 0.02, near: 0.5 },
  // El CV: formal. Se echa atrás, se yergue, barbilla arriba y ceño serio.
  cv: { ...MOOD.neutral, ease: 0.15, lid: 0.16, low: 0.12, brow: -0.5, nod: -0.07, pace: 0.8, stretch: 0.055, near: -0.2 },
  // El idioma: curiosa. La cabeza muy ladeada al otro lado y la otra ceja
  // arriba.
  lang: { ...MOOD.neutral, ease: EASE, lid: 0.08, brow: 0.15, skew: -0.75, tilt: -0.13, pace: 1.1 },
};
// La flotación: en reposo no se queda clavada, levita. Sube y baja (`rise`,
// unidades; la cabeza mide unas tres) cada `time` segundos, y no en línea
// recta: cabecea un cuarto de ciclo por delante de la subida (`nod`,
// radianes: la barbilla va primero y la cabeza la sigue) y se ladea a la
// mitad de frecuencia (`roll`), así que la coronilla dibuja un ocho tumbado.
// Al subir se estira un punto y al bajar se asienta (`swell`). Las gafas y el
// tupé la siguen con su retraso de siempre.
//
// Cada estado la calibra (`by`: cuánto flota y a qué ritmo, sobre 1): en
// reposo, entera; adormilada, más honda y más lenta, como una respiración
// que pesa; concentrada o formal, casi quieta; atenta, corta y viva; con el
// susto, apenas. Lo que no está en la lista flota a `other`. Con los ojos
// irritados se tensa y deja de flotar (`strain`: la parte que le quita el
// rojo). Cogida con la mano no flota: la sujetan. Y dormida tampoco: la
// flotación se apaga con ella y el bucle se para, que es lo que hace que el
// movimiento propio tenga final (WCAG 2.2.2). `ease` es lo deprisa que pasa
// de una calibración a otra (1/s): despacio, para que no se note el cambio.
const FLOAT = {
  time: 4.6,
  rise: 0.03,
  nod: 0.012,
  roll: 0.014,
  swell: 0.006,
  ease: 1.2,
  strain: 0.8,
  other: [0.6, 1],
  by: new Map([
    [MOOD.neutral, [1, 1]],
    [MOOD.drowsy, [1.5, 0.55]],
    [MOOD.focused, [0.35, 0.8]],
    [MOOD.startled, [0.15, 1.6]],
    [MOOD.keen, [0.8, 1.3]],
    [MOOD.annoyed, [0.5, 1.4]],
    [MOOD.sceptical, [0.7, 0.9]],
    [MOOD.indignant, [0.3, 1]],
    [MOOD.judging, [0.12, 0.6]],
    [MOOD.dizzy, [0.3, 1]],
    [MOOD.squint, [0.3, 1]],
    [MOOD.wry, [0.7, 0.8]],
    [MOOD.coy, [0.8, 1.15]],
    [MOOD.wary, [0.4, 0.9]],
    [MICRO.name, [0.9, 1]],
    [MICRO.work, [0.9, 1.3]],
    [MICRO.writing, [0.4, 0.7]],
    [MICRO.about, [0.9, 0.8]],
    [MICRO.contact, [0.5, 1.4]],
    [MICRO.cv, [0.3, 0.7]],
    [MICRO.lang, [0.9, 1.1]],
  ]),
};
// La mirada fija. Con el puntero quieto en la página se queda mirándolo y deja
// de pestañear. A los `after` segundos empiezan a enrojecérsele los ojos y a
// los `full` están rojos del todo (`tint`: el color por el que se multiplica
// el blanco del ojo). Mientras, el esfuerzo: abre más los párpados (`wide`),
// sube los de abajo (`low`), frunce el ceño (`brow`), se arrima al punto
// (`near`, unidades) y los ojos le tiemblan (`shake`, radianes, a `rate`
// rad/s). A los `relief` segundos no puede más (ver SQUEEZE). `clear` es lo
// deprisa que se le pasa el rojo (1/s).
const STARE = { after: 5, full: 15, relief: 15.6, tint: [1, 0.27, 0.25], wide: -0.07, low: 0.14, brow: -0.4, near: 0.28, shake: 0.014, rate: 42, clear: 2.2 };
// El alivio, cuando ya no aguanta sin pestañear: primero abre los ojos del
// todo (`lead`, parte del tiempo: el impulso), luego los aprieta y aguanta
// (hasta `hold`) y los suelta. Apretar baja las cejas (`brow`), sube el
// párpado de abajo (`low`), agacha la cabeza (`dip`) y la encoge (`squash`).
// Después, dos parpadeos rápidos y una sacudida pequeña (`shake`, parte del
// gesto de negar).
const SQUEEZE = { time: 1.1, lead: 0.14, hold: 0.7, brow: 0.7, low: 0.3, dip: 0.07, squash: 0.06, shake: 0.35 };
// Segundos sin que nadie haga nada: primero se le caen los párpados, luego
// se duerme.
const IDLE = { drowsy: 20, asleep: 30 };
// El ronquido. La trama es la boca: dormida, lo que suena es el ronquido, y
// el bocadillo lo escribe letra a letra y se va, como en un tebeo. Cada
// `time` segundos: al coger aire, `rasp` —unos anillos cortos y seguidos, el
// carraspeo— y las zetas que van saliendo (una cada `letter` ms); a los
// `out` segundos lo suelta, `sigh`, un anillo ancho y lento; a los `hush` el
// bocadillo se va. La cabeza se hincha al coger aire y se deshincha al
// soltarlo (`swell`), y levanta un poco la barbilla (`lift`, radianes).
// Ronca `count` veces, alrededor de un minuto, y después duerme en silencio,
// con el «Zzz» fijo: el movimiento propio sigue teniendo final (WCAG 2.2.2).
const SNORE = {
  time: 4.2,
  count: 14,
  letter: 400,
  out: 1.3,
  hush: 3.2,
  swell: 0.035,
  lift: 0.03,
  rasp: { power: 0.25, count: 3, beat: 170, width: 0.1, life: 0.8 },
  sigh: { power: 0.4, speed: 0.7, width: 0.24, life: 2.2 },
};
// La cabezada, justo antes de dormirse del todo: se resiste. Primero se le
// cierran los ojos y se le cae la cabeza (hasta `sink`, parte del tiempo:
// `shut`, de 0 a 1; `dip`, radianes; `squash`). Entonces da el respingo
// (hasta `snap`): abre los ojos más de lo que los abre nunca (`wide`,
// radianes sobre FACE.wide), sube las cejas (`brow`), levanta la cabeza
// pasándose y rebotando (`lift`, radianes; `bounce`, parte de `lift`) y se
// estira (`stretch`). Los aguanta abiertos a la fuerza (hasta `hold`), con
// los párpados temblando (`shake`, radianes, a `rate` rad/s) y cediendo poco
// a poco (`slip`, parte de lo abierto). Y pierde: los párpados caen despacio
// y a los `out` (parte del tiempo) ya está dormida. Si alguien se mueve
// mientras, se deshace deprisa (`quit`, 1/s).
const FIGHT = { time: 3.4, sink: 0.3, snap: 0.36, hold: 0.68, out: 0.9, shut: 0.9, dip: 0.2, squash: 0.045, wide: -0.07, brow: 0.9, droop: 0.35, lift: 0.07, bounce: 0.5, stretch: 0.05, shake: 0.02, rate: 34, slip: 0.3, quit: 10 };

// Lo que dice el bocadillo, según lo que le hayan hecho. Voz de BRAND.md §3:
// frases cortas, secas, sin exclamaciones ni preguntas; las cifras son las de
// la página.
const SAY = {
  en: {
    poke: [
      'That is my face. The work is further down.',
      'Almost twenty years of experience. Still clickable.',
      '91% of shared changes reach every brand in one commit. You chose my forehead.',
      'Modelled in Blender. Poked on the web.',
      'The case studies respond to clicks too.',
    ],
    turn: [
      'Fine. That is my good side.',
      'Rotated without a design review.',
      'I usually move the components. Not the other way round.',
    ],
    spin: ['Full rotation. No regressions found.', 'The back is modelled too. You are welcome.', '360 degrees. The beard held.'],
    dizzy: ['That is enough QA for one head.'],
    wake: ['I was awake. I was reviewing tokens.', 'Resting state. It is in the spec.'],
    annoyed: ['This is not the contact button.', 'Still me. Try the work section.'],
    cross: ['That is a long press. There is no context menu.', 'I can see my own nose now. Thank you.', 'Long press detected. Nothing is mapped to it.'],
    breath: ['Air. Thank you.', 'You held the button. I held my breath.', 'Breathing is back in scope.'],
    asleep: ['Zzz'],
    // Ante cada botón, lo que pasa al pulsarlo.
    name: ['That is me. You are already at the top.'],
    work: ['Straight to the work. Good.'],
    writing: ['Short notes. One idea each. I counted.'],
    about: ['About me. If you insist.'],
    contact: ['Email and LinkedIn. I answer.'],
    cv: ['The CV. A PDF, 1.3 MB.'],
    lang: ['Same site, two languages.'],
    cta: ['The work is below. I will wait.'],
    me: ['It is about me. Go on.'],
    laiya: ['LAIYA answers for me. I will watch.'],
  },
  es: {
    poke: [
      'Esa es mi cara. El trabajo está más abajo.',
      'Casi veinte años de experiencia. Y sigo siendo clicable.',
      'El 91 % de los cambios compartidos llega a todas las marcas en un commit. Tú has elegido mi frente.',
      'Modelado en Blender. Pinchado en la web.',
      'Los casos también responden a los clics.',
    ],
    turn: [
      'Vale. Ese es mi lado bueno.',
      'Girado sin design review.',
      'Lo normal es que mueva yo los componentes. No al revés.',
    ],
    spin: ['Vuelta completa. Sin regresiones.', 'La nuca también está modelada. De nada.', '360 grados. La barba ha aguantado.'],
    dizzy: ['Suficiente QA para una sola cabeza.'],
    wake: ['Estaba despierto. Repasaba tokens.', 'Estado de reposo. Está en la especificación.'],
    annoyed: ['Este no es el botón de contacto.', 'Sigo siendo yo. Prueba con los proyectos.'],
    cross: ['Eso es una pulsación larga. No hay menú contextual.', 'Ya me veo la nariz. Gracias.', 'Pulsación larga detectada. No tiene nada asignado.'],
    breath: ['Aire. Gracias.', 'Tú aguantabas el botón. Yo, la respiración.', 'Respirar vuelve a estar en el alcance.'],
    asleep: ['Zzz'],
    name: ['Ese soy yo. Ya estás arriba.'],
    work: ['Directo al trabajo. Bien.'],
    writing: ['Notas breves. Una idea en cada una. Las he contado.'],
    about: ['Sobre mí. Si insistes.'],
    contact: ['Email y LinkedIn. Contesto.'],
    cv: ['El CV. Un PDF de 1,3 MB.'],
    lang: ['El mismo sitio, en dos idiomas.'],
    cta: ['El trabajo está abajo. Espero.'],
    me: ['Va sobre mí. Adelante.'],
    laiya: ['LAIYA contesta por mí. Yo vigilo.'],
  },
};
// Lo que dura en pantalla lo que dice ante un botón (ms), si el puntero no se
// va antes: al irse, se calla.
const HINT = 5000;
// Gestos: un movimiento que se hace una vez y termina. `time` en segundos,
// `size` en radianes. Asentir es bajar y volver; negar, tres vaivenes que se
// apagan. Los dos se anuncian: `lead` es la parte del tiempo que se va en
// coger impulso hacia el lado contrario y `back`, cuánto (parte de `size`).
// `squash` es lo que se aplasta la cabeza al asentir.
//
// El guiño no es un parpadeo de un solo ojo, que se leía como un tic: lo hace
// media cara. El ojo cierra sin prisa (`close`, parte del tiempo), aguanta
// cerrado (hasta `hold`) y abre más despacio todavía. Mientras, la ceja de
// ese lado baja (`brow`), el párpado de abajo sube (LID.low.wink), el otro
// ojo se entorna un poco (`squint`, radianes), la cabeza se ladea hacia el
// ojo que guiña (`tilt`), baja la barbilla (`dip`), se encoge un poco
// (`squash`) y se vuelve y se acerca a la cámara (`turn`, `near`), que es a
// quien va el guiño. `after` es la pausa (ms) entre las cejas y el guiño,
// cuando van seguidos: sin ella los dos gestos se pisaban.
//
// Los ojos en blanco (`roll`), en tres tiempos y a lo grande. Primero el
// impulso (`lead`, parte del tiempo): aprieta los párpados (`shut`, de 0 a 1),
// baja la barbilla (`dip`) y se encoge (`squash`). Entra despacio y suelta
// deprisa: `peak` es la parte del impulso en que llega al fondo. Si llega
// parpadeando, no abre para volver a cerrar: sigue desde ahí. Luego la
// vuelta: la mirada sube por un lado, pasa por arriba y baja por el otro
// (`side` y `up`, radianes), con los párpados donde están, así que el iris se
// esconde debajo. Arriba no se para: sigue de un lado al otro, más despacio.
// `drift` es la parte de la vuelta que va a ritmo constante y `linger` lo que
// se demora arriba el resto (1 no se demora; más, más). Con todo demorándose,
// los ojos se quedaban en blanco más de un segundo y el gesto se moría.
// La cabeza hace el mismo arco: se echa atrás (`head`), va de un lado al otro
// (`sway`) ladeándose (`tilt`), se aleja (`back`, unidades) y se estira
// (`stretch`), y las cejas suben (`brow`). Pero no a la vez. `lag` es cuándo
// sale cada cosa respecto al final del impulso (parte del tiempo): los ojos,
// antes de que los párpados acaben de abrir; la cabeza, detrás de los ojos;
// las cejas, las últimas. A la vuelta bajan en el mismo orden, así que la
// mirada ya está en su sitio cuando la cabeza cae. Y ahí, el suspiro
// (`sigh`): la cabeza sigue cayendo y se recoge (rad/s y estiramiento/s), con
// un parpadeo lento.
const GESTURE = {
  nod: { time: 0.72, size: 0.14, lead: 0.24, back: 0.32, squash: 0.3 },
  shake: { time: 1.05, size: 0.18, lead: 0.14, back: 0.4 },
  wink: { time: 1, close: 0.2, hold: 0.52, brow: 0.55, squint: 0.1, tilt: 0.05, turn: 0.07, near: 0.18, dip: 0.045, squash: 0.03, after: 160 },
  roll: { time: 1.1, lead: 0.18, peak: 0.6, lag: [-0.04, 0.03, 0.07], shut: 0.75, dip: 0.07, squash: 0.05, drift: 0.8, linger: 3, side: 0.3, up: 0.44, head: 0.15, sway: 0.1, tilt: 0.075, back: 0.3, stretch: 0.06, brow: 0.65, sigh: [1.5, 0.9] },
  // La mirada de reojo a cámara: los ojos dejan lo que miran, van a quien
  // mira la página, aguantan y vuelven. `after` es lo que espera (ms), `go` y
  // `hold` la parte del tiempo en que llegan y hasta la que aguantan, y `brow`
  // lo que suben las cejas mientras.
  glance: { after: 500, time: 1.3, go: 0.18, hold: 0.7, brow: 0.35, head: 0, near: 0 },
  // La mirada a cámara ante el botón de LAIYA, de una pieza y sin tirones.
  // Los ojos van primero y la cabeza detrás, más despacio (`headIn`: entre
  // qué partes del tiempo se vuelve); a la vuelta salen los ojos y la cabeza
  // los sigue (`back`: cuándo han vuelto los ojos; `headOut`, la cabeza). Un
  // parpadeo tapa cada salto de la mirada. `wave` es la parte del tiempo en
  // que empiezan las cejas, con la cabeza ya llegando.
  tease: { after: 420, time: 2.5, go: 0.1, hold: 0.76, back: 0.88, brow: 0, head: 0.35, near: 0.3, headIn: [0.03, 0.27], headOut: [0.8, 1], wave: 0.2 },
  // El baile de cejas, sugerente: las dos a la vez, arriba y abajo, `turns`
  // veces seguidas, la segunda algo menos (`size`, de -1 a 1). Van juntas:
  // una subiendo y otra bajando parecían dos piezas sueltas y no una cara.
  // Antes, el impulso: bajan un poco (`lead`, parte del tiempo; `back`,
  // cuánto). Mientras bailan parten de más arriba (`lift`) y la ceja en alto
  // de la cara se iguala con la otra; las dos cosas entran y salen despacio
  // (`blend`: la parte del tiempo que tardan en entrar y en salir). La cabeza
  // acompaña cada subida con un golpe de barbilla (`chin`, radianes).
  wave: { time: 1.35, lead: 0.16, back: 0.14, turns: 2, size: 0.6, lift: 0.3, blend: [0.22, 0.3], chin: 0.035 },
  // Pedir explicaciones: la misma mirada a cámara, en tres tiempos. Primero
  // el impulso (`wind`: se echa atrás y se encoge, unidades/s y
  // estiramiento/s). Luego los ojos saltan a cámara ellos solos (`go`) y la
  // cabeza sale después y llega más tarde (`headIn`), hasta ponerse de frente
  // (`head`: la parte del camino), arrimándose (`near`, unidades) y bajando un
  // poco a mitad del giro (`dip`, radianes: el arco). Ya de frente, el golpe
  // de barbilla hacia arriba (`chin`: parte del gesto de asentir, al revés; a
  // los `beat` ms), el «¿y bien?», con la ceja saltando con él (`pop`, de -1 a
  // 1). Y la aguanta, quieta, hasta `hold`; a la vuelta salen los ojos, tras
  // un parpadeo, y la cabeza los sigue (`back`, `headOut`). `after` es lo que
  // espera tras el alivio (ms).
  demand: { after: 520, time: 2.7, go: 0.07, hold: 0.8, back: 0.9, brow: 0, head: 0.85, near: 0.36, headIn: [0.045, 0.2], headOut: [0.84, 1], dip: 0.05, wind: [2.6, 0.7], chin: 0.5, beat: 400, pop: 0.3 },
  // Juzgar a quien la marea (ver FUSS): la misma mirada a cámara, larga y
  // lenta, que es lo que la hace incómoda. Va por poses, cada una con su
  // pausa, y cada tiempo sale de un principio de la animación clásica:
  //   1. El parón. Se queda clavada, coge impulso hacia atrás (`wind`) y solo
  //      se mueven los ojos, que van a cámara: mandan ellos.
  //   2. La cabeza los sigue y se pone de frente sin prisa (`headIn`), bajando
  //      a mitad del giro (`dip`): el arco.
  //   3. Antes de venir se echa un poco atrás (`recoil`: entre qué partes del
  //      tiempo, y cuánto, en parte del `zoom`): la anticipación.
  //   4. Viene (`loom`: entre qué partes del tiempo se acerca, y entre cuáles
  //      se va; `zoom`, cuánto, en unidades: la cámara está a 14,5). Sale y
  //      llega despacio, y no en línea recta: baja a mitad de camino (`arc`,
  //      unidades). Según se acerca estira el cuello (`stretch`), baja la
  //      barbilla (`chin`, radianes) —mira cada vez más desde debajo de las
  //      cejas—, entorna los ojos (`squint`: lo que cierra el párpado de
  //      arriba y lo que sube el de abajo), la luz le baja (`lamp`: las
  //      sombras suben por la cara) y la trama de detrás se aquieta (`hush`),
  //      se oscurece hacia fuera (`dusk`) y se encoge (ver TRAME.react): la
  //      puesta en escena, que no deja mirar a otro sitio.
  //   5. No llega del todo: se queda a `creep` del camino, aguanta, y el
  //      último tramo lo hace de un golpe (`lean`), encogiéndose al frenar
  //      (`stop`, estiramiento/s), con las gafas y el tupé pasándose de largo.
  //      Al llegar ladea la cabeza (`cock`, radianes).
  //   6. Ya encima, lo que hace mientras juzga: baja la mirada a la mano que
  //      tiene el ratón y la vuelve a subir (`scan`: entre qué partes del
  //      tiempo, y cuánto, en radianes), levanta una ceja (`quirk`) y cierra
  //      los ojos despacio, una vez (`droop`: entre qué partes, y cuánto).
  //   7. Se retira más despacio de lo que vino. La cabeza se va primero y los
  //      ojos se quedan en quien mira hasta el final (`hold`, `back`).
  // `mood` es la parte del tiempo que dura la cara.
  judge: { time: 9.6, mood: 0.87, go: 0.03, hold: 0.93, back: 0.97, brow: 0, head: 1, near: 0.2, headIn: [0.05, 0.2], headOut: [0.85, 1], dip: 0.05, wind: [3, 0.8], recoil: [0.15, 0.24, 0.08], loom: [0.2, 0.56, 0.82, 0.99], creep: 0.8, lean: [0.6, 0.635], stop: 0.7, zoom: 3.3, arc: 0.08, chin: 0.05, stretch: 0.025, squint: [0.16, 0.12], cock: 0.085, scan: [0.67, 0.78, 0.12], quirk: 0.5, droop: [0.79, 0.86, 1], lamp: 0.45, hush: 0.75, dusk: 1 },
  // Las cejas, arriba dos veces seguidas, y no iguales, que quedaba mecánico:
  // un toque corto y luego uno más alto y más largo (`size`, de -1 a 1;
  // `split` es la parte del tiempo que se lleva el primero). Las dos cejas van
  // a la vez: `lag` es lo que una se retrasa (parte del tiempo) y es cero,
  // porque desfasadas parecían piezas sueltas. La cabeza sube con
  // ellas (`lift`, radianes) y se estira (`stretch`). `after` es lo que espera
  // a que la cabeza llegue (ms). Antes de todo coge impulso (`wind`): se va
  // hacia el lado contrario, hacia atrás y se encoge (rad/s, unidades/s y
  // estiramiento/s), y de ahí sale hacia la cámara.
  // Leer: baja la vista al texto (`down`; la cabeza la sigue, `dip`) y los ojos
  // recorren `lines` renglones, despacio de izquierda a derecha
  // y de un salto a la línea siguiente (`turn`: la parte del renglón que se va
  // en volver). `eyes` es lo que se mueven a cada lado, `drop` lo que bajan por
  // renglón y `head` lo que la cabeza acompaña (radianes).
  read: { time: 2.4, lines: 2, turn: 0.18, eyes: 0.3, down: 0.12, drop: 0.07, head: 0.09, dip: 0.08 },
  flick: { after: 320, time: 0.85, size: [0.45, 0.95], split: 0.4, lag: 0, lift: 0.045, stretch: 0.045, wind: [1.5, 3.5, 0.6] },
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
//
// Y lo que une un movimiento con el siguiente, para que el paso de uno a otro
// no se vea:
// El arco no va pegado a la velocidad: la sigue frenando (`ease`, 1/s) y al
// tope se acerca sin tocarlo. Pegado, cada cambio de rumbo —entrar o salir de
// un botón— era un cabeceo de varios grados en dos fotogramas.
// `eyes`: lo deprisa que los ojos van a lo que miran (1/s), saliendo y
// llegando despacio. Antes arrancaban a toda velocidad en el primer fotograma.
// `seam`: la costura. Cuando un gesto se corta o lo pisa otro, lo que aportaba
// no desaparece de golpe: la cabeza sigue un fotograma con la velocidad que
// llevaba y la diferencia se deshace sola, así de deprisa (1/s).
// `dwell`: lo que el puntero tiene que quedarse en un botón (ms) para que haga
// su gesto. La cara llega al momento; el gesto, solo si se queda. Cruzar la
// cabecera o los botones de paso disparaba seis gestos en un segundo.
const MOTION = {
  spring: { head: [10, 0.6], depth: [9, 0.5], brow: [13, 0.45] },
  arc: { dip: 0.035, roll: 0.03, max: 0.07, ease: 9 },
  eyes: 26,
  seam: 13,
  dwell: 140,
  loose: {
    specs: { at: [0, 1.65, 0.2], spring: [21, 0.28], gain: 0.6, max: 0.045 },
    tuft: { at: [0.2, 2.3, 0.1], above: 3.3, spring: [12, 0.2], gain: 0.5, max: 0.06 },
  },
  squash: { spring: [16, 0.3], max: 0.12, spin: 0.07 },
  jolt: { back: 10, up: 1.1 },
  // Lo que tarda en entrar un impulso (s): ver `kick`.
  kick: 0.08,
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
// El mareo a propósito: quien mueve el puntero a toda prisa un buen rato, o
// pincha al aire, está probando qué hace. Lo mide un depósito que se llena y
// se vacía. Se llena mientras el puntero va más deprisa que `fast` (anchos de
// ventana por segundo: cruzar la pantalla una vez no cuenta, agitarlo sí), y
// tarda `fill` segundos seguidos en llenarse; cada clic fuera de un enlace o
// un botón suma `click`. Se vacía solo en `drain` segundos. Lleno, juzga (ver
// GESTURE.judge). Para que no sea un recurso: después descansa `again`
// segundos sin contar nada y la vez siguiente hace falta `harder` veces más.
const FUSS = { fast: 1.5, fill: 3.6, drain: 7, click: 0.15, again: 45, harder: 1.6 };
// Lo que la hace un objeto y no un vídeo.
// `LAMP`: cuánto se desplaza la luz principal con el puntero (unidades de la
// escena, a los lados y en vertical); las sombras de cejas, nariz y gafas se
// mueven con ella.
const LAMP = { x: 9, y: 5 };
// `PUSH`: cuánto se acerca a la cámara (unidades; la cámara está a 14,5) con
// el puntero encima y al mantenerla pulsada, mientras bizquea.
// `read`: lo que se acerca mientras hay texto seleccionado. `wary`: lo que se
// echa atrás ante el botón de LAIYA. `coy`: lo que se arrima, picantona.
const PUSH = { near: 0.3, press: 1.3, read: 0.22, wary: -0.25, coy: 0.32 };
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
// De 0 a 1 entre `a` y `b`, saliendo y llegando despacio.
const ramp = (x, a, b) => {
  const u = clamp((x - a) / (b - a), 0, 1);
  return u * u * (3 - 2 * u);
};
// Lleva `s.x` hacia `to` con un muelle crítico, exacto para cualquier `dt`:
// sale despacio, llega despacio y no se pasa. `s.v` es su velocidad y `w` lo
// deprisa que va (1/s).
const glide = (s, to, w, dt) => {
  const e = Math.exp(-w * dt);
  const d = s.x - to;
  const j = (s.v + w * d) * dt;
  s.x = to + (d + j) * e;
  s.v = (s.v - w * j) * e;
};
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
  return { pose, neck, eyes, lids, lows, brows, specs, tuft, sclera: materials.eyeball, skin: materials.skin };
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
// textura. Y un solo movimiento propio, la onda: la lente que seguía al
// puntero competía con la cabeza, que ya lo sigue.
//
// Lo demás no es suyo: es la cabeza, que la mueve. La trama es su acción
// secundaria, así que nunca va por delante ni hace nada que ella no haya
// hecho antes (ver `tide`):
// `react`: la onda coge el ritmo de la cara —deprisa y amplia con el susto,
// lenta y honda adormilada, casi quieta cuando se concentra— sin cambiar de
// golpe (`ease`, 1/s; `calm` y `wild`, entre qué amplitudes). Respira con la
// flotación: los puntos crecen cuando la cabeza sube (`swell`). Se desplaza
// al revés que el giro, como un fondo que está detrás (`drift`, radios del
// retrato por radián), y llega tarde y frenando (`lag`, 1/s). Mareada, la
// retícula se mece con ella (`reel`, radianes).
// `ring`: el anillo. Cada vez que la cabeza habla, se asusta o hace un gesto,
// sale de ella un frente que recorre la trama hacia fuera (`speed`, radios
// por segundo, desde `from`), ancho `width` y vivo `life` segundos. A su paso
// los puntos crecen (`size`) y se apartan (`push`, pasos de la retícula), y
// justo por delante se encogen (`lead`): se anuncia antes de llegar. Como
// viaja, lo de fuera reacciona después que lo de dentro. Al hablar sale uno
// por palabra, alternando fuerte y flojo (`talk`, hasta `words`, cada `beat`
// ms): la trama lleva el compás de la frase. `speed` por `beat` tiene que
// pasar del doble de `width`, o los anillos se funden en una sola onda.
//
// Y la luz. En reposo la trama es tinta plana, como en prensa: todos los
// puntos con la misma opacidad y solo cambia el tamaño. La opacidad se mueve
// únicamente cuando pasa algo, y siempre con el tamaño, nunca por su cuenta:
// `wave.glow`: la cresta de la onda brilla un poco más que el valle.
// `ring.glow`: el frente del anillo destella y lo de justo delante se apaga,
// con lo que el anillo se anuncia también en la luz y hace falta deformar
// menos para que se vea.
// `born.glow` y `born.pop`: al nacer, cada punto llega encendido y pasado de
// tamaño, y se asienta.
// `react.sleep`: dormida, la trama baja la luz; al despertar, vuelve.
// `react.dusk`: cuando juzga (ver GESTURE.judge) la trama se oscurece, más
// hacia fuera (lo que pierde en el centro y lo que pierde de más en el
// borde): un foco que se cierra sobre la cabeza.
// `react.depth`: la trama está detrás. Cuando la cabeza se acerca a la
// cámara, la retícula se encoge hacia el centro (parte por unidad de avance)
// y cuando se echa atrás, se abre: el fondo se aleja mientras ella crece, el
// travelling compensado del cine.
// `light`: entre qué opacidades se mueve un punto (1 es la tinta) y de cuánto
// en cuánto. Los puntos se pintan por niveles, un trazo por nivel: en reposo
// es uno solo, igual que antes.
const TRAME = {
  react: { ease: 1.6, calm: 0.45, wild: 1.7, swell: 0.07, drift: 0.07, lag: 5, reel: 0.05, depth: 0.035, sleep: 0.35, dusk: [0.3, 0.5] },
  ring: { speed: 1.5, from: 0.35, born: 0.09, width: 0.12, life: 1.05, size: 0.45, push: 0.22, lead: 0.4, glow: 0.7, talk: [0.55, 0.3], words: 7, beat: 250 },
  light: { low: 0.2, high: 2.4, step: 0.1 },
  pitch: 26,
  turn: Math.PI / 4,
  inner: 0.5,
  outer: 1.5,
  dot: 0.27,
  ink: 0.24,
  cut: 0.2,
  wave: { size: 0.3, length: 0.55, time: 5, glow: 0.2 },
  // La entrada: la trama nace de la cabeza y se abre hacia fuera. `time` es
  // lo que tarda (s), `from` dónde empieza y `edge` lo blando que es el
  // frente, los dos en radios del retrato.
  born: { time: 0.9, from: 0.3, edge: 0.4, glow: 0.8, pop: 0.25 },
};

// Lo que la cabeza le cuenta a la trama: si está despierta, el ritmo de su
// cara (`pace`), por dónde va la flotación (`lift`, de -1 a 1), hacia dónde
// está vuelta (`turn`: a los lados y en vertical), lo tensa que está (`calm`:
// 1 es tranquila), cuánto se marea (`reel`), lo que se ha acercado a la
// cámara (`near`, unidades) y cuánto se cierra el foco (`dusk`, de 0 a 1). `nudge` y `ring` los pone la
// trama: uno para que la avisen cuando cambia algo y otro para que le manden
// un anillo, con su fuerza.
const tide = { awake: true, pace: 1, lift: 0, turn: [0, 0], calm: 1, reel: 0, near: 0, dusk: 0, nudge: () => {}, ring: () => {} };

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
 * nadie toque nada) la onda se apaga y solo queda el ronquido (ver SNORE),
 * alrededor de un minuto; después el bucle se para, y vuelve al despertarla. Así el movimiento no es perpetuo (WCAG 2.2.2) y sin la cabeza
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
  // Lo que le llega de la cabeza, ya frenado: el ritmo, el desplazamiento y
  // los anillos en curso.
  let speed = 1;
  const shift = { x: { x: 0, v: 0 }, y: { x: 0, v: 0 }, z: { x: 0, v: 0 } };
  let rings = [];
  // Los niveles de luz (ver TRAME.light): cuántos hay y cuál es la tinta.
  const levels = Math.round((TRAME.light.high - TRAME.light.low) / TRAME.light.step) + 1;
  const paths = new Array(levels);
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
    // El ritmo de la cara, sin cambios bruscos; la amplitud va con él.
    const { react, ring } = TRAME;
    speed += (tide.pace - speed) * (1 - Math.exp(-dt * react.ease));
    const reach2 = TRAME.wave.size * swing * clamp(speed, react.calm, react.wild) * tide.calm;
    phase += (dt / TRAME.wave.time) * Math.PI * 2 * speed;
    const beat = (Math.PI * 2) / TRAME.wave.length;
    // Detrás de la cabeza: se va al lado contrario del giro, y llega tarde.
    glide(shift.x, -tide.turn[0] * radius * react.drift, react.lag, dt);
    glide(shift.y, -tide.turn[1] * radius * react.drift, react.lag, dt);
    if (Math.abs(shift.x.v) + Math.abs(shift.y.v) > 0.5) moving = true;
    // Y detrás en profundidad: se encoge cuando ella se acerca.
    glide(shift.z, tide.near, react.lag, dt);
    if (Math.abs(shift.z.v) > 0.01) moving = true;
    const depth = Math.max(0.5, 1 - react.depth * shift.z.x);
    // La luz de todo: baja dormida y cuando el foco se cierra.
    const lit = 1 - react.sleep * (1 - swing);
    const [dim, rim] = react.dusk;
    const waved = TRAME.wave.size ? reach2 / TRAME.wave.size : 0;
    const ox = cx + shift.x.x;
    const oy = cy + shift.y.x;
    const cos = Math.cos(TRAME.turn + tide.reel * react.reel);
    const sin = Math.sin(TRAME.turn + tide.reel * react.reel);
    const breath = 1 + tide.lift * react.swell * swing;
    // Los anillos: por dónde va el frente de cada uno y cuánto le queda.
    rings = rings.filter(r => t - r.at < r.life * 1000);
    for (const r of rings) {
      const age = Math.max(0, (t - r.at) / 1000);
      r.front = ring.from + r.speed * age;
      // Nace de cero (`born`, s) y se apaga despacio: no aparece de golpe.
      r.left = r.power * ramp(age, 0, ring.born) * (1 - age / r.life) ** 2;
    }
    if (rings.length) moving = true;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = ink;
    paths.fill(null);
    const reach = radius * TRAME.outer;
    const steps = Math.ceil(reach / TRAME.pitch) + 1;
    for (let i = -steps; i <= steps; i++) {
      for (let j = -steps; j <= steps; j++) {
        const u = i * TRAME.pitch;
        const v = j * TRAME.pitch;
        let x = ox + (u * cos - v * sin) * depth;
        let y = oy + (u * sin + v * cos) * depth;
        if (x < wall || y > floor || x < 0 || x > w || y < 0) continue;
        const far = Math.hypot(u, v) / radius;
        // Crece de fuera adentro y, ya detrás de la cabeza, no hace falta más.
        let size = smooth((TRAME.outer - far) / (TRAME.outer - TRAME.inner));
        // Se apaga al acercarse al texto y a los datos, sin corte.
        size *= smooth((x - wall) / (radius * 0.35)) * smooth((floor - y) / (radius * 0.25));
        let glow = lit;
        let pop = 0;
        if (grown < 1) {
          const come = smooth((front - far) / TRAME.born.edge);
          size *= come;
          // Recién llegado: encendido y pasado de tamaño, y se asienta.
          pop = 4 * come * (1 - come);
          glow += TRAME.born.glow * pop;
        }
        // El corte va antes de la onda: así decide qué puntos existen y la
        // onda solo los hace respirar, sin encenderlos y apagarlos en el borde.
        if (size < TRAME.cut) continue;
        const crest = Math.sin(far * beat - phase);
        size *= (1 + reach2 * crest) * breath * (1 + TRAME.born.pop * pop);
        glow += TRAME.wave.glow * waved * crest;
        // Al paso de un anillo crece y se aparta; justo por delante, se encoge.
        let bump = 0;
        for (const g of rings) {
          const d = (far - g.front) / g.width;
          if (d < -3 || d > 5) continue;
          bump += g.left * (Math.exp(-d * d) - ring.lead * Math.exp(-((d - 1.7) ** 2)));
        }
        if (bump) {
          size *= Math.max(0.2, 1 + ring.size * bump);
          glow += ring.glow * bump;
          const away = (bump * ring.push * TRAME.pitch) / (far * radius || 1);
          x += (x - ox) * away;
          y += (y - oy) * away;
        }
        // Por fuerte que sea el anillo, dos puntos vecinos no llegan a fundirse.
        const r = Math.min(size * TRAME.dot, 0.48) * TRAME.pitch * depth;
        // El foco: lo de fuera se apaga más que lo de dentro.
        if (tide.dusk) glow *= 1 - tide.dusk * (dim + rim * clamp((far - TRAME.inner) / (TRAME.outer - TRAME.inner), 0, 1));
        const level = clamp(Math.round((glow - TRAME.light.low) / TRAME.light.step), 0, levels - 1);
        const path = (paths[level] ||= new Path2D());
        path.moveTo(x + r, y);
        path.arc(x, y, r, 0, Math.PI * 2);
      }
    }
    for (let k = 0; k < levels; k++) {
      if (!paths[k]) continue;
      ctx.globalAlpha = TRAME.ink * (TRAME.light.low + k * TRAME.light.step);
      ctx.fill(paths[k]);
    }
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
  // Cada anillo puede traer su forma (el ronquido, ver SNORE); si no, la de
  // TRAME.ring.
  tide.ring = (power, { speed = TRAME.ring.speed, width = TRAME.ring.width, life = TRAME.ring.life } = {}) => {
    if (!visible) return;
    rings.push({ at: performance.now(), power, speed, width, life, front: 0, left: 0 });
    wake();
  };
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

  const { pose, neck, eyes, lids, lows, brows, specs, tuft, sclera, skin } = build(T, file, envMap);
  const white = sclera ? sclera.color.clone() : null;
  const flesh = skin ? skin.color.clone() : null;
  scene.add(pose);
  const depth = pose.position.z;

  /* ----------------------------------------------------------- movimiento */

  // Giro respecto a la pose del render. `want` es adónde va; `now`, dónde
  // está. El arrastre suma un giro propio que vuelve a cero al soltar.
  // `gaze` es adónde miran los ojos, medido desde la cámara: en reposo, a
  // quien mira la página. `lid` y `brow` son la expresión: 0 es la del modelo.
  // `mood` es la expresión del momento (ver MOOD) y se suma a todo lo demás.
  const now = { yaw: 0, pitch: 0, ex: 0, ey: 0, drag: 0, tip: 0, lid: 0, low: 0, brow: 0, skew: 0, nod: 0, tilt: 0, cross: 0, bow: 0, sway: 0, lean: 0, lx: 0, ly: 0, push: 0, squash: 0, slip: 0 };
  const want = { yaw: 0, pitch: 0, drag: 0, tip: 0, lid: 0, low: 0, brow: 0, skew: 0, nod: 0, tilt: 0, bow: 0, sway: 0, lean: 0, lx: 0, ly: 0, push: 0, squash: 0, slip: 0 };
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
  // El arco del giro (ver MOTION.arc): lo que baja y lo que se ladea ahora.
  const arc = { dip: 0, roll: 0 };
  // La flotación (ver FLOAT): cuánto flota ahora, a qué ritmo y por dónde va.
  const hover = { gain: 0, rate: 1, phase: 0 };
  // Los ojos y el bizqueo, cada uno con su velocidad (ver `glide`).
  const sight = { x: { x: 0, v: 0 }, y: { x: 0, v: 0 }, cross: { x: 0, v: 0 } };
  // Las costuras (ver MOTION.seam). Cada cosa que se pinta —el cuello, cada
  // ojo, cada párpado, cada ceja— pasa por una. `out` y `vel` son lo que se
  // pintó en el fotograma anterior y a qué velocidad iba; `x` y `v`, lo que la
  // costura suma ahora y cómo se deshace. `mend` la pide: en el fotograma
  // siguiente cada pieza sigue por donde iba, y lo que eso se separe de su
  // sitio nuevo se queda en `x`. `turn` es para el giro, que cuenta vueltas.
  const seam = { on: false, busy: false, list: [] };
  const joint = turn => {
    const j = { x: 0, v: 0, out: 0, vel: 0, raw: 0, late: false, set: false, turn };
    seam.list.push(j);
    return j;
  };
  const mend = () => {
    seam.on = true;
  };
  // Tras un parón —la pestaña oculta, la portada fuera de pantalla— los
  // gestos han seguido corriendo sin pintarse. Se retoma desde lo último que
  // se vio, en parado.
  const rejoin = () => {
    seam.on = true;
    for (const j of seam.list) j.vel = 0;
  };
  const sew = (j, raw, dt) => {
    if (!j.set) {
      j.set = true;
      j.out = j.raw = raw;
    }
    if (j.turn && Math.abs(raw - j.raw) > 3) {
      const lap = Math.round((raw - j.raw) / (2 * Math.PI)) * 2 * Math.PI;
      j.out += lap;
      j.raw += lap;
    }
    if (seam.on) {
      j.x = j.out + j.vel * dt - raw;
      j.v = 0;
      j.late = true;
      seam.busy = true;
    } else {
      // Un fotograma después ya se sabe a qué velocidad va lo nuevo: la
      // costura lleva la que falta para que la pieza no cambie de velocidad.
      if (j.late) {
        j.v = j.vel - (raw - j.raw) / dt;
        j.late = false;
      }
      if (j.x || j.v) {
        glide(j, 0, MOTION.seam, dt);
        if (Math.abs(j.x) < 0.0004 && Math.abs(j.v) < 0.003) j.x = j.v = 0;
        else seam.busy = true;
      }
    }
    const out = raw + j.x;
    j.vel = (out - j.out) / dt;
    j.out = out;
    j.raw = raw;
    return out;
  };
  const stitch = { rx: joint(), ry: joint(true), rz: joint() };
  for (const e of eyes) e.seam = [joint(), joint()];
  for (const part of [...lids, ...lows, ...brows]) part.seam = joint();
  // El bucle se paró con algo a medias, por no estar a la vista.
  let stalled = false;
  // Cada entrada y cada salida de un botón. Lo que un botón deja para luego
  // —el guiño, el suspiro— solo se hace si nadie se ha movido de él.
  let visit = 0;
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
  // Los impulsos (el respingo del susto, el golpe de cada botón): un empujón
  // a la velocidad de un canal con muelle. No entra de golpe en un fotograma:
  // se reparte en `MOTION.kick` segundos, para que arranque sin tirón.
  const kicks = [];
  const kick = (key, amount) => kicks.push({ key, amount, left: MOTION.kick });
  // Desde cuándo (ms) dura el ronquido en curso (ver SNORE); -1, ninguno.
  let snoreAt = -1;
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
  let flickAt = -1;
  let flickSize = 1;
  let rollAt = -1;
  let readAt = -1;
  // Lo cerrados que van los párpados por el parpadeo en curso (de 0 a 1) y lo
  // que de eso hereda el impulso de los ojos en blanco (ver GESTURE.roll).
  let shutting = 0;
  let pressed = 0;
  // La mirada fija (ver STARE): desde cuándo está quieto el puntero (ms), lo
  // rojos que tiene los ojos (de 0 a 1), si ya se alivió y desde cuándo
  // aprieta los párpados (ms, o -1).
  let stillAt = performance.now();
  let red = 0;
  // Lo que lleva sin aire, de 0 a 1 (ver BREATH).
  let breath = 0;
  // Lo pálida que se queda al recuperarlo, de 0 a 1.
  let wan = 0;
  // Ya cogió aire por su cuenta: al soltarla no hay nada más que decir.
  let spent = false;
  let relieved = false;
  let squeezeAt = -1;
  // La cabezada (ver FIGHT): desde cuándo (ms, o -1) y cuánto queda de ella
  // si la interrumpen (de 1 a 0).
  let fightAt = -1;
  let fighting = 1;
  let dropped = false;
  let glanceAt = -1;
  let waveAt = -1;
  // Qué mirada a cámara es: la de reojo o la de pedir explicaciones.
  let glancing = GESTURE.glance;

  const draw = t => {
    frame = 0;
    // `t` es de cuando empezó el fotograma: recién despertado el bucle puede
    // quedar por detrás de `last`, y un paso negativo desharía el anterior.
    const gap = (t - last) / 1000;
    const dt = gap > 0.002 ? Math.min(0.05, gap) : 0.016;
    if (gap > 0.25) rejoin();
    last = t;
    let moving = dragging;
    const face = mood !== MOOD.neutral ? mood : aim || (reading ? MOOD.focused : mood);
    // El ritmo de la cara manda en todo lo que no son los ojos.
    const k = 1 - Math.exp(-dt * 7 * face.pace);
    // La mirada fija: el rojo sube con el tiempo que lleva sin pestañear y se
    // va, más deprisa, en cuanto pestañea o deja de mirar.
    const staring = roused && !away && !asleep && !dragging && !relieved;
    const sore = staring ? clamp(((t - stillAt) / 1000 - STARE.after) / (STARE.full - STARE.after), 0, 1) : 0;
    const aim2 = sore * sore * (3 - 2 * sore);
    if (aim2 > red) red = aim2;
    else red += (aim2 - red) * (1 - Math.exp(-dt * STARE.clear));
    if (red < 0.002 && aim2 === 0) red = 0;
    else moving = true;
    if (white) sclera.color.setRGB(white.r * (1 + (STARE.tint[0] - 1) * red), white.g * (1 + (STARE.tint[1] - 1) * red), white.b * (1 + (STARE.tint[2] - 1) * red));
    // Aprieta los párpados (ver SQUEEZE): `pried` es el impulso, abrirlos del
    // todo; `squeezed`, apretarlos.
    let pried = 0;
    let squeezed = 0;
    if (squeezeAt >= 0) {
      const p = (t - squeezeAt) / 1000 / SQUEEZE.time;
      if (p >= 1) squeezeAt = -1;
      else {
        const { lead, hold } = SQUEEZE;
        const ease = x => x * x * (3 - 2 * x);
        if (p < lead) pried = Math.sin((Math.PI * p) / lead);
        else squeezed = p < lead + 0.1 ? ease((p - lead) / 0.1) : p < hold ? 1 : 1 - ease((p - hold) / (1 - hold));
        moving = true;
      }
    }
    // La cabezada (ver FIGHT): `sunk` es lo que se le cierran los ojos y se le
    // cae la cabeza; `perked`, el respingo; `reared`, la cabeza, que se pasa y
    // rebota; `forced`, lo que aguanta los párpados abiertos.
    let sunk = 0;
    let perked = 0;
    let reared = 0;
    let forced = 0;
    if (fightAt >= 0) {
      const p = (t - fightAt) / 1000 / FIGHT.time;
      if (dropped) fighting *= Math.exp(-dt * FIGHT.quit);
      if (p >= 1 || fighting < 0.01) fightAt = -1;
      else {
        const { sink, snap, hold } = FIGHT;
        // Se cierran despacio y cada vez más deprisa: pesan.
        sunk = (p < sink ? (p / sink) ** 2 : 1 - ramp(p, sink, snap)) * fighting;
        perked = ramp(p, sink, snap) * (1 - ramp(p, hold, 1)) * fighting;
        const q = Math.max(0, (p - snap) / (hold - snap));
        reared = perked * (1 + FIGHT.bounce * Math.exp(-5 * q) * Math.cos(q * Math.PI * 3.5));
        forced = perked * (1 - FIGHT.slip * ramp(p, snap, hold));
        moving = true;
      }
    }
    // Juzgando (ver GESTURE.judge): `loomed` es lo que se ha acercado, de 0 a
    // 1 y vuelve (un poco por debajo de cero mientras coge impulso);
    // `cocked`, el ladeo al llegar; `scanned`, la mirada de arriba abajo;
    // `quirked`, la ceja; `drooped`, el parpadeo lento.
    let loomed = 0;
    let cocked = 0;
    let scanned = 0;
    let quirked = 0;
    let drooped = 0;
    if (glanceAt >= 0 && glancing.loom && t >= glanceAt) {
      const { loom, creep, lean, recoil, scan, droop } = glancing;
      const p = (t - glanceAt) / 1000 / glancing.time;
      const bump = (a, b) => Math.sin(Math.PI * clamp((p - a) / (b - a), 0, 1)) ** 2;
      const gone = 1 - ramp(p, loom[2], loom[3]);
      const last = ramp(p, lean[0], lean[1]);
      loomed = (creep * ramp(p, loom[0], loom[1]) + (1 - creep) * last) * gone - recoil[2] * bump(recoil[0], recoil[1]);
      cocked = last * gone;
      scanned = bump(scan[0], scan[1]) * scan[2];
      quirked = ramp(p, (scan[0] + scan[1]) / 2, scan[1]) * gone;
      drooped = bump(droop[0], droop[1]) * droop[2];
    }
    const close = Math.max(0, loomed);
    const [narrow, tense] = glancing.squint || [0, 0];
    // Sin aire aprieta (ver BREATH.strain), más cuanto menos le queda.
    const taut = heldAt >= 0 ? ramp(breath, BREATH.strain.from, 1) : 0;
    want.lid = base.lid + face.lid + STARE.wide * red + loomed * narrow + taut * BREATH.strain.lid;
    want.brow = clamp(base.brow * (face.ease ?? 1) + face.brow + idle.brow + STARE.brow * red - taut * BREATH.strain.brow, -1, 1);
    want.sway = idle.sway;
    want.slip = asleep ? 0 : face.slip || 0;
    want.lean = idle.lean;
    want.skew = face.skew + quirked * (glancing.quirk || 0);
    want.nod = face.nod + close * (glancing.chin || 0) + taut * BREATH.strain.nod;
    want.tilt = face.tilt + cocked * (glancing.cock || 0);
    want.low = face.low + STARE.low * red + loomed * tense + taut * BREATH.strain.low;
    for (let i = kicks.length - 1; i >= 0; i--) {
      const k = kicks[i];
      vel[k.key] += (k.amount * Math.min(dt, k.left)) / MOTION.kick;
      k.left -= dt;
      if (k.left <= 0) kicks.splice(i, 1);
      moving = true;
    }
    for (const key of ['yaw', 'pitch', 'lid', 'low', 'brow', 'skew', 'nod', 'tilt', 'bow', 'sway', 'lean', 'lx', 'ly', 'push', 'squash', 'slip']) {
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
    let ex = loose || asleep ? 0 : clamp((gaze.x - (REST_YAW + now.yaw + now.drag)) * 0.85, -LIMIT.eye[0], LIMIT.eye[0]) + idle.gx;
    let ey = loose || asleep ? 0 : clamp(gaze.y - now.pitch + now.bow * (BOW.eyes / BOW.head), -LIMIT.eye[1], LIMIT.eye[1]) + idle.gy;
    // Lee (ver GESTURE.read). Entra y sale despacio, para que no haya salto.
    let reads = 0;
    let bent = 0;
    if (readAt >= 0) {
      const { time, lines: rows, turn, eyes: reach, down, drop, head, dip: stoop } = GESTURE.read;
      const p = (t - readAt) / 1000 / time;
      if (p >= 1) readAt = -1;
      else if (loose || asleep) {
        readAt = -1;
        mend();
      } else {
        const row = Math.min(rows - 1, Math.floor(p * rows));
        const q = p * rows - row;
        // De -1 a 1 a lo largo del renglón; al final, de vuelta.
        const along = q < 1 - turn ? (2 * q) / (1 - turn) - 1 : 1 - 2 * ramp(q, 1 - turn, 1);
        const much = ramp(p, 0, 0.12) * (1 - ramp(p, 0.86, 1));
        ex += (along * reach - ex) * much;
        ey += (down + row * drop - ey) * much;
        bent = stoop * much;
        reads = along * head * much;
        moving = true;
      }
    }
    // La mirada de reojo a cámara (ver GESTURE.glance).
    let glanced = 0;
    let headed = 0;
    let swung = 0;
    if (glanceAt >= 0 && t >= glanceAt) {
      const p = (t - glanceAt) / 1000 / glancing.time;
      if (p >= 1) glanceAt = -1;
      else if (loose || asleep) {
        // La cogen o se duerme a media mirada: se corta, con costura.
        glanceAt = -1;
        mend();
      } else {
        const { go, hold, back = 1, headIn = [0, go], headOut = [hold, back] } = glancing;
        glanced = ramp(p, 0, go) * (1 - ramp(p, hold, back));
        headed = ramp(p, headIn[0], headIn[1]) * (1 - ramp(p, headOut[0], headOut[1]));
        // El arco del giro de ida: la cabeza baja a mitad de camino.
        if (p < headIn[1]) swung = Math.sin(Math.PI * headed) * (glancing.dip || 0);
        // A cámara desde donde está la cabeza de verdad (`was`: el fotograma
        // anterior), no desde donde miraba al puntero: con la cabeza
        // volviéndose hacia la cámara, o dando el golpe de barbilla, los ojos
        // deshacen ese giro y la mirada no se mueve de quien mira.
        ex += (clamp(-(REST_YAW + was.y) * 0.85, -LIMIT.eye[0], LIMIT.eye[0]) - ex) * glanced;
        ey += (clamp(-was.x, -LIMIT.eye[1], LIMIT.eye[1]) - ey) * glanced;
        // Y desde ahí, la mirada de arriba abajo de quien juzga.
        ey += scanned;
        moving = true;
      }
    } else if (glanceAt >= 0) moving = true;
    sight.x.x = now.ex;
    sight.y.x = now.ey;
    glide(sight.x, ex, MOTION.eyes, dt);
    glide(sight.y, ey, MOTION.eyes, dt);
    now.ex = sight.x.x;
    now.ey = sight.y.x;
    if (Math.abs(ex - now.ex) + Math.abs(ey - now.ey) > 0.0006 || Math.abs(sight.x.v) + Math.abs(sight.y.v) > 0.004) moving = true;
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
    // Pulsada, los ojos van con el tiempo que lleva; al soltarla se descruzan
    // saliendo despacio, y si la vuelven a pulsar antes no saltan a su sitio.
    sight.cross.x = now.cross;
    glide(sight.cross, cross, heldAt >= 0 ? CROSS.grip : CROSS.back, dt);
    now.cross = sight.cross.x;
    if (Math.abs(cross - now.cross) > 0.0006 || Math.abs(sight.cross.v) > 0.004) moving = true;
    if (heldAt >= 0 && held > 0.25 && mood === MOOD.startled) feel('squint');

    // Sin aire (ver BREATH). `gulped` es la bocanada del principio; `breath`,
    // lo que lleva aguantando: sigue de cerca al tiempo mientras la pulsan y
    // se va despacio al soltarla. El color sale de ahí, en dos tramos.
    const apnea = heldAt < 0 ? -1 : (t - heldAt) / 1000 - BREATH.after;
    const gulped = apnea < 0 ? 0 : ramp(apnea, 0, BREATH.gulp);
    const choking = apnea < 0 ? 0 : clamp(apnea / (BREATH.full - BREATH.after), 0, 1) ** BREATH.curve;
    // No puede más: coge aire ella sola, aunque la sigan pulsando.
    if (apnea > BREATH.limit - BREATH.after) {
      heldAt = -1;
      spent = true;
      surface(breath);
    }
    breath += (choking - breath) * (1 - Math.exp(-dt * (choking > breath ? BREATH.fill : BREATH.drain)));
    if (breath < 0.002 && choking === 0) breath = 0;
    else moving = true;
    // La palidez asoma según se va el color y se le pasa sola.
    wan *= Math.exp(-dt * BREATH.wan);
    if (wan < 0.004) wan = 0;
    else moving = true;
    if (flesh) {
      const { flush, choke, turn, pale } = BREATH;
      const a = clamp(breath / turn, 0, 1);
      const b = clamp((breath - turn) / (1 - turn), 0, 1);
      const c = wan * (1 - clamp(breath * 3, 0, 1));
      const mix = i => (1 + (flush[i] - 1) * a) * (1 + (choke[i] / flush[i] - 1) * b) * (1 + (pale[i] - 1) * c);
      skin.color.setRGB(flesh.r * mix(0), flesh.g * mix(1), flesh.b * mix(2));
    }

    // Los ojos en blanco (ver GESTURE.roll). `wound` es el impulso, de 0 a 1 y
    // vuelve; `rolled`, la vuelta, igual; `round` va de un lado al otro
    // pasando por cero arriba del todo. Esos dos son los de los ojos. La
    // cabeza lleva los suyos (`thrown`, `swept`), que salen después, y las
    // cejas el suyo (`arched`), el último.
    let wound = 0;
    let rolled = 0;
    let round = 0;
    let thrown = 0;
    let swept = 0;
    let arched = 0;
    let kept = 0;
    if (rollAt >= 0) {
      const { time, lead, peak, lag, drift, linger } = GESTURE.roll;
      const p = (t - rollAt) / 1000 / time;
      if (p >= 1) rollAt = -1;
      else {
        // El impulso entra despacio y suelta deprisa.
        const u = p / lead;
        if (u < peak) wound = Math.sin((Math.PI / 2) * (u / peak)) ** 2;
        else if (u < 1) wound = Math.cos((Math.PI / 2) * ((u - peak) / (1 - peak))) ** 2;
        // El parpadeo que venía de camino no vuelve a abrir: lo que llevaba
        // cerrado se queda hasta que aprieta.
        kept = pressed * (1 - ramp(u, 0, peak));
        // La vuelta de cada cosa, que sale `late` después del impulso: sale
        // deprisa, cruza por arriba más despacio, sin pararse, y baja deprisa.
        const span = 1 - lead - Math.max(...lag);
        const sweep = late => {
          const x = (2 * (p - lead - late)) / span - 1;
          if (x <= -1 || x >= 1) return 0;
          return 0.5 + 0.5 * (drift * x + (1 - drift) * Math.sign(x) * Math.abs(x) ** linger);
        };
        const [eyes, head, brow] = lag.map(sweep);
        rolled = Math.sin(Math.PI * eyes);
        round = -Math.sin(2 * Math.PI * eyes);
        thrown = Math.sin(Math.PI * head);
        swept = -Math.sin(2 * Math.PI * head);
        arched = Math.sin(Math.PI * brow);
        moving = true;
      }
    }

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
    shutting = shut;
    // El párpado acompaña a la mirada: baja al mirar abajo. Hacia arriba casi
    // no sube: se metía bajo la ceja y se llevaba las pestañas con él.
    const lid = now.lid + now.ey * (now.ey > 0 ? 0.7 : 0.15);
    const eased = lid + (FACE.wide - lid) * pried;
    // Abiertos a la fuerza tiemblan, más cuanto más ceden.
    const open = eased + (FACE.wide + FIGHT.wide - eased) * forced + Math.sin((t / 1000) * FIGHT.rate) * FIGHT.shake * (perked - forced) * 3;
    const angle = open + (FACE.blink - open) * Math.max(shut, kept, drooped, wound * GESTURE.roll.shut, squeezed, sunk * FIGHT.shut);
    // El guiño (ver GESTURE.wink): el ojo más cercano a la cámara en la pose
    // de reposo cierra, aguanta y abre.
    let winked = 0;
    if (winkAt >= 0) {
      const p = (t - winkAt) / 1000 / GESTURE.wink.time;
      if (p >= 1) winkAt = -1;
      else {
        const { close, hold } = GESTURE.wink;
        const ease = x => x * x * (3 - 2 * x);
        winked = p < close ? ease(p / close) : p < hold ? 1 : 1 - ease((p - hold) / (1 - hold));
        moving = true;
      }
    }

    // Las cejas, dos veces arriba.
    let flicked = 0;
    let late = 0;
    if (flickAt >= 0) {
      const { time, size, split, lag } = GESTURE.flick;
      const p = (t - flickAt) / 1000 / time;
      if (p >= 1 + lag) flickAt = -1;
      else {
        const bump = x => (x <= 0 || x >= 1 ? 0 : x < split ? Math.sin((Math.PI * x) / split) ** 2 * size[0] : Math.sin((Math.PI * (x - split)) / (1 - split)) ** 2 * size[1]);
        flicked = bump(p) * flickSize;
        late = bump(p - lag) * flickSize;
        moving = true;
      }
    }

    // El baile de cejas (ver GESTURE.wave): `risen` es lo que suben las dos,
    // `waved` cada subida, de 0 a 1, y `dancing` lo que se igualan.
    let waved = 0;
    let risen = 0;
    let dancing = 0;
    if (waveAt >= 0 && t >= waveAt) {
      const { time, lead, back, turns, size, lift, blend } = GESTURE.wave;
      const p = (t - waveAt) / 1000 / time;
      if (p >= 1) waveAt = -1;
      else if (asleep) {
        waveAt = -1;
        mend();
      } else {
        dancing = ramp(p, 0, blend[0]) * (1 - ramp(p, 1 - blend[1], 1));
        risen = dancing * lift;
        if (p < lead) risen -= back * Math.sin((Math.PI * p) / lead) ** 2;
        else {
          const q = (p - lead) / (1 - lead);
          // La segunda subida, algo menor que la primera, no un eco.
          waved = Math.sin(Math.PI * turns * q) ** 2 * (1 - 0.3 * q);
          risen += waved * size;
        }
        moving = true;
      }
    } else if (waveAt >= 0) moving = true;

    let nodded = 0;
    let shaken = 0;
    if (gesture) {
      const p = (t - gesture.at) / 1000 / GESTURE[gesture.kind].time;
      if (p >= 1) gesture = null;
      else {
        // Primero el impulso, hacia el lado contrario; luego el gesto.
        const { lead, back } = GESTURE[gesture.kind];
        const size = GESTURE[gesture.kind].size * gesture.scale;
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

    // El ronquido: coge aire despacio y lo suelta más despacio.
    let snored = 0;
    if (snoreAt >= 0) {
      const p = (t - snoreAt) / 1000;
      if (p >= SNORE.hush) snoreAt = -1;
      else {
        snored = ramp(p, 0, SNORE.out) * (1 - ramp(p, SNORE.out, SNORE.hush));
        moving = true;
      }
    }

    const wink = Math.max(0, winked);
    want.push = asleep ? 0 : (over ? PUSH.near : 0) + (face === MOOD.focused ? PUSH.read : 0) + (face === MOOD.wary ? PUSH.wary : 0) + (face === MOOD.coy ? PUSH.coy : 0) + (face.near || 0) + headed * glancing.near + loomed * (glancing.zoom || 0) + STARE.near * red - thrown * GESTURE.roll.back + now.cross * PUSH.press + wink * GESTURE.wink.near;
    pose.position.z = depth + now.push + backIn;
    // La flotación (ver FLOAT). La calibración llega despacio y la fase no se
    // corta nunca: cambia el ritmo, no el sitio por donde va.
    const [much, pace] = !roused || asleep || loose ? [0, 1] : FLOAT.by.get(face) || FLOAT.other;
    const kf = 1 - Math.exp(-dt * FLOAT.ease);
    hover.gain += (much * (1 - FLOAT.strain * red) - hover.gain) * kf;
    hover.rate += (pace - hover.rate) * kf;
    if (much > 0 || hover.gain > 0.003) {
      hover.phase += ((dt * 2 * Math.PI) / FLOAT.time) * hover.rate;
      moving = true;
    } else hover.gain = 0;
    const afloat = Math.sin(hover.phase) * hover.gain;
    const tipped = Math.cos(hover.phase) * hover.gain * FLOAT.nod;
    const leant = Math.sin(hover.phase * 0.5 + 1) * hover.gain * FLOAT.roll;
    pose.position.y = afloat * FLOAT.rise - Math.sin(Math.PI * close) * (glancing.arc || 0);
    // Se aplasta al asentir y al girar deprisa, y se estira con la cara.
    want.squash = face.stretch + gulped * BREATH.swell + loomed * (glancing.stretch || 0) + afloat * FLOAT.swell + snored * SNORE.swell + pried * 0.03 - sunk * FIGHT.squash + perked * FIGHT.stretch - squeezed * SQUEEZE.squash + thrown * GESTURE.roll.stretch - wound * GESTURE.roll.squash + flicked * GESTURE.flick.stretch - wink * GESTURE.wink.squash - Math.max(0, nodded) * GESTURE.nod.squash - (loose ? clamp(Math.abs(spin.x) / SPIN.max, 0, 1) * MOTION.squash.spin : 0);
    const tall = 1 + clamp(now.squash, -MOTION.squash.max, MOTION.squash.max);
    const wide = 1 / Math.sqrt(tall);
    neck.scale.set(wide, tall, wide);
    const [kx, ky, kz] = key.userData.at;
    key.position.set(kx + now.lx * LAMP.x, ky - (now.ly + close * (glancing.lamp || 0)) * LAMP.y, kz);

    // El giro va en arco (ver MOTION.arc), según lo deprisa que se vuelve.
    // Llega frenando y al tope se acerca sin tocarlo: la velocidad cambia de
    // golpe con cada cambio de rumbo, y el arco no debe cambiar con ella.
    const turning = vel.yaw + vel.sway;
    const ka = 1 - Math.exp(-dt * MOTION.arc.ease);
    const soft = v => MOTION.arc.max * Math.tanh(v / MOTION.arc.max);
    arc.dip += (soft(Math.abs(turning) * MOTION.arc.dip) - arc.dip) * ka;
    arc.roll += (soft(turning * MOTION.arc.roll) - arc.roll) * ka;
    if (Math.abs(arc.dip) + Math.abs(arc.roll) > 0.0006) moving = true;
    else arc.dip = arc.roll = 0;
    const { dip, roll } = arc;
    const wobble = whirl * 0.5;
    // Con la mirada a cámara va la cabeza, lo que diga el gesto.
    const turned = headed * glancing.head;
    // Todo lo que se pinta pasa por su costura (ver `sew`): sin nada que
    // coser, no le suma nada.
    const rx = sew(stitch.rx, tipped - snored * SNORE.lift + now.pitch * (1 - turned) - waved * GESTURE.wave.chin + now.nod + bent + now.bow + nodded + now.tip + liftIn + dip + swung + sunk * FIGHT.dip - reared * FIGHT.lift + squeezed * SQUEEZE.dip + wound * GESTURE.roll.dip - thrown * GESTURE.roll.head - flicked * GESTURE.flick.lift + wink * GESTURE.wink.dip + Math.sin(wobble) * MOTION.daze.head[1] * daze, dt);
    const ry = sew(stitch.ry, now.yaw + (-REST_YAW * 0.85 - now.yaw) * turned + now.drag + now.sway + reads + shaken + turnIn - wink * GESTURE.wink.turn + swept * GESTURE.roll.sway + Math.cos(wobble) * MOTION.daze.head[0] * daze, dt);
    neck.rotation.set(rx, ry, sew(stitch.rz, leant + now.tilt + now.lean + roll + wink * GESTURE.wink.tilt + swept * GESTURE.roll.tilt, dt));
    // Lo que la trama necesita saber de este fotograma (ver `tide`). El giro,
    // por su seno: dando vueltas enteras, el fondo se mece y no se escapa.
    tide.pace = face.pace;
    tide.lift = afloat;
    tide.turn[0] = Math.sin(ry);
    tide.turn[1] = rx;
    tide.calm = (1 - 0.6 * red) * (1 - close * (glancing.hush || 0)) * (1 - BREATH.hush * breath);
    tide.reel = Math.sin(wobble) * daze;
    tide.near = now.push;
    tide.dusk = close * (glancing.dusk || 0);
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
      if (p.part === specs) p.part.outer.rotation.set(qx + now.slip, qy, 0);
      else p.part.outer.rotation.set(qx, 0, -qy);
    }
    // Los ojos irritados tiemblan, más cuanto más rojos.
    const tremor = STARE.shake * red * red;
    const tx = Math.sin((t / 1000) * STARE.rate) * tremor;
    const ty = Math.sin((t / 1000) * STARE.rate * 1.37 + 1) * tremor;
    // Sin aire tiembla la cabeza entera, no los ojos: cada vez más.
    if (heldAt >= 0 && breath > 0.01) {
      const shiver = BREATH.shake * breath;
      neck.rotation.z += Math.sin((t / 1000) * BREATH.rate) * shiver;
      neck.rotation.x += Math.sin((t / 1000) * BREATH.rate * 1.31 + 2) * shiver * 0.6;
    }
    for (const e of eyes) {
      const side = now.ex * (now.ex * e.out < 0 ? LIMIT.eye[2] : 1) + tx;
      e.outer.rotation.set(
        sew(e.seam[0], now.ey + ty + now.cross * CROSS.down - rolled * GESTURE.roll.up + Math.sin(whirl) * MOTION.daze.eyes[1] * daze, dt),
        sew(e.seam[1], side - e.out * now.cross * CROSS.turn + round * GESTURE.roll.side + e.out * Math.cos(whirl) * MOTION.daze.eyes[0] * daze, dt),
        0,
      );
    }
    for (const l of lids) l.outer.quaternion.setFromAxisAngle(l.axis, sew(l.seam, l.side === 'R' ? angle + (FACE.blink - angle) * winked : angle + GESTURE.wink.squint * winked, dt));
    // El de abajo sube con la expresión, un poco en cada parpadeo y más en el
    // ojo que guiña. Con la mirada baja se retira, para no tapar la pupila.
    for (const l of lows) {
      const up = Math.max(0, now.low - Math.max(0, now.ey) * 0.5) + LID.low.blink * shut + SQUEEZE.low * squeezed + (l.side === 'R' ? LID.low.wink * winked : 0);
      l.outer.quaternion.setFromAxisAngle(l.axis, -sew(l.seam, up, dt));
    }
    // Con el golpe de barbilla de pedir explicaciones saltan las cejas.
    const popped = glanced * (glancing.pop || 0) * clamp(-nodded / GESTURE.nod.size, 0, 1);
    for (const b of brows) {
      // La ceja del ojo que guiña baja con él.
      const lift = clamp(sew(b.seam, clamp(now.brow + (b.out > 0 ? flicked : late) + glanced * glancing.brow + popped + perked * FIGHT.brow - sunk * FIGHT.droop + risen - b.out * now.skew * dancing + arched * GESTURE.roll.brow + b.out * now.skew - squeezed * SQUEEZE.brow - (b.out < 0 ? winked * GESTURE.wink.brow : 0), -1, 1), dt), -1.15, 1.15);
      const up = lift * FACE.brow;
      b.outer.position.set(b.at[0], b.at[1] + up, b.at[2] - up * 0.3);
      b.outer.rotation.z = -b.out * lift * 0.16;
    }
    if (seam.busy) moving = true;
    seam.on = seam.busy = false;
    renderer.render(scene, camera);
    stalled = moving && !visible;
    // `!frame`: algo dentro del propio fotograma puede haber pedido ya el
    // siguiente (el bizqueo cambia la cara, y cambiarla despierta el bucle).
    // Pedirlo otra vez dejaba dos bucles a la vez y todo iba al doble.
    if (moving && visible && !frame) frame = requestAnimationFrame(draw);
  };
  const wake = () => {
    if (ready && !frame && visible) {
      if (stalled) rejoin();
      stalled = false;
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

  // `scale` achica el gesto: los microgestos son los mismos, en pequeño.
  const act = (kind, scale = 1) => {
    // Si pisa a otro que iba a medias, con costura.
    if (gesture) mend();
    gesture = { kind, at: performance.now(), scale };
    // El gesto se nota en la trama, en proporción.
    tide.ring(0.45 * Math.min(1, Math.abs(scale)));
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
  // Lo último que dijo, mientras siga en pantalla: un botón solo calla lo suyo.
  let told = null;
  let talk = [];
  const say = (kind, hold = 3600) => {
    const list = lines[kind];
    told = kind;
    // En orden y sin repetir hasta agotarlas: a la segunda visita no sale lo mismo dos veces seguidas.
    said[kind] = ((said[kind] ?? -1) + 1) % list.length;
    bubble.textContent = list[said[kind]];
    // La trama lleva el compás de la frase: un anillo por palabra, fuerte y
    // flojo (ver TRAME.ring). Dormida no habla: ronca (ver `snore`).
    for (const id of talk) clearTimeout(id);
    talk = [];
    if (kind !== 'asleep') {
      const { talk: power, words, beat } = TRAME.ring;
      const n = Math.min(words, list[said[kind]].split(/\s+/).length);
      for (let i = 0; i < n; i++) talk.push(setTimeout(() => tide.ring(power[i % 2]), i * beat));
    }
    bubble.dataset.on = '';
    clearTimeout(hush);
    if (hold)
      hush = setTimeout(() => {
        told = null;
        delete bubble.dataset.on;
      }, hold);
  };
  // El ronquido (ver SNORE): un ciclo cada vez, hasta `count`; después el
  // «Zzz» se queda fijo y ya no se mueve nada.
  let snores = [];
  const snore = (n = 0) => {
    for (const id of snores) clearTimeout(id);
    snores = [];
    if (!asleep) return;
    const zs = lines.asleep[0];
    bubble.dataset.on = '';
    if (n >= SNORE.count) {
      bubble.textContent = zs;
      return;
    }
    const later = (ms, run) => snores.push(setTimeout(run, ms));
    const { rasp, sigh } = SNORE;
    bubble.textContent = zs.slice(0, 1);
    for (let i = 1; i < zs.length; i++) later(i * SNORE.letter, () => (bubble.textContent = zs.slice(0, i + 1)));
    snoreAt = performance.now();
    wake();
    for (let i = 0; i < rasp.count; i++) later(i * rasp.beat, () => tide.ring(rasp.power, rasp));
    later(SNORE.out * 1000, () => tide.ring(sigh.power, sigh));
    later(SNORE.hush * 1000, () => delete bubble.dataset.on);
    later(SNORE.time * 1000, () => snore(n + 1));
  };
  const quiet = () => {
    for (const id of talk) clearTimeout(id);
    talk = [];
    for (const id of snores) clearTimeout(id);
    snores = [];
    told = null;
    clearTimeout(hush);
    delete bubble.dataset.on;
  };

  let calm = 0;
  const feel = (name, hold) => {
    // El susto es un respingo: se echa atrás y se estira antes de asentarse.
    if (name === 'startled' && mood !== MOOD.startled) {
      kick('push', -MOTION.jolt.back);
      kick('squash', MOTION.jolt.up);
      // Y la trama da el respingo con ella: el anillo más fuerte.
      tide.ring(1.2);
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
      // Mirando algo fijamente, nada: ni pestañea (ver STARE).
      const fixedly = roused && !away && !relieved;
      const list = fixedly ? [] : mood === MOOD.drowsy || reading || aim ? fidgets.slice(0, 2) : mood === MOOD.neutral ? fidgets : [];
      if (list.length) {
        still();
        list[Math.floor(Math.random() * list.length)]();
        wake();
      }
    }
    fidget = setTimeout(twitch, between(FIDGET.every));
  };

  // El alivio de la mirada fija (ver SQUEEZE).
  let strain = 0;
  let relief = 0;
  const relieve = () => {
    if (asleep || dragging || away || red < 0.5) return;
    relieved = true;
    squeezeAt = performance.now();
    wake();
    const after = SQUEEZE.time * 1000;
    relief = setTimeout(() => {
      act('shake', SQUEEZE.shake);
      blinked = 0;
      blink();
      relief = setTimeout(() => {
        blinked = 0;
        blink();
        relief = setTimeout(demand, GESTURE.demand.after);
      }, 300);
    }, after);
  };
  // Y pide explicaciones a quien tiene el ratón (ver GESTURE.demand).
  const demand = () => {
    if (asleep || dragging || away) return;
    const { time, hold, wind, chin, beat } = GESTURE.demand;
    if (glanceAt >= 0) mend();
    glancing = GESTURE.demand;
    glanceAt = performance.now();
    kick('push', -wind[0]);
    kick('squash', -wind[1]);
    feel('indignant', time * hold * 1000);
    relief = setTimeout(() => {
      act('nod', -chin);
      // Un parpadeo tapa la vuelta de la mirada.
      relief = setTimeout(() => {
        blinked = 0;
        blink();
      }, time * hold * 1000 - beat);
    }, beat);
  };
  const stir = () => {
    // Se mueve algo: deja de mirar fijamente. Con los ojos ya irritados,
    // pestañea, que es lo que se los quita.
    if (red > 0.2 && !relieved && !asleep) {
      blinked = 0;
      blink();
    }
    stillAt = performance.now();
    relieved = false;
    // La cabezada, si estaba en ella, se deshace.
    dropped = true;
    clearTimeout(strain);
    clearTimeout(relief);
    clearTimeout(doze);
    clearTimeout(nap);
    clearTimeout(fidget);
    if (idle.gx || idle.gy || idle.sway || idle.lean || idle.brow) still();
    tide.awake = true;
    tide.nudge();
    if (asleep) {
      asleep = false;
      // Si la pillan a medio ronquido, lo que llevaba se deshace sin corte.
      if (snoreAt >= 0) {
        snoreAt = -1;
        mend();
      }
      wokeAt = performance.now();
      quiet();
      feel('startled', 700);
      blinked = 0;
    } else if (mood === MOOD.drowsy) feel('neutral');
    if (!visible) return;
    fidget = setTimeout(twitch, between(FIDGET.every));
    // La mirada fija: despierta el bucle cuando empieza el rojo y, al final,
    // el alivio.
    strain = setTimeout(wake, STARE.after * 1000);
    relief = setTimeout(relieve, STARE.relief * 1000);
    // Mientras la tienen cogida no se duerme; al soltarla se vuelve a contar.
    doze = setTimeout(() => dragging || feel('drowsy'), IDLE.drowsy * 1000);
    // Antes de dormirse del todo se resiste (ver FIGHT), y pierde.
    nap = setTimeout(() => {
      if (dragging) return;
      fightAt = performance.now();
      fighting = 1;
      dropped = false;
      wake();
      nap = setTimeout(() => {
        if (dragging) return;
        asleep = true;
        tide.awake = false;
        feel('asleep');
        say('asleep', 0);
        snore();
      }, FIGHT.time * FIGHT.out * 1000);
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
    // Con una cara a cámara (las de los botones de la portada) no sigue al
    // puntero.
    if (dragging || (!own && ((aim && aim.stare) || performance.now() < fixed))) return;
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

  // Juzgar a quien la marea (ver FUSS y GESTURE.judge). Deja de seguir al
  // puntero lo que dura la mirada; al acabar lo vuelve a buscar donde esté.
  const judging = () => glanceAt >= 0 && glancing === GESTURE.judge;
  let judged = [];
  const judge = () => {
    const { time, mood: lasts, hold, back, wind, lean, stop } = GESTURE.judge;
    const t = performance.now();
    if (glanceAt >= 0 || gesture) mend();
    gesture = null;
    winkAt = flickAt = rollAt = waveAt = -1;
    glancing = GESTURE.judge;
    glanceAt = t;
    fixed = t + time * back * 1000;
    quiet();
    still();
    kick('push', -wind[0]);
    kick('squash', -wind[1]);
    tide.ring(0.9);
    feel('judging', time * lasts * 1000);
    blinked = 0;
    blink();
    for (const id of judged) clearTimeout(id);
    const later = (part, run) => setTimeout(() => judging() && !asleep && run(), time * part * 1000);
    judged = [
      // El último tramo frena en seco: se encoge, y la trama lo acusa.
      later(lean[1], () => {
        kick('squash', -stop);
        tide.ring(1.1);
      }),
      // Un parpadeo tapa la vuelta de la mirada, y sigue al puntero otra vez.
      later(hold, () => {
        blinked = 0;
        blink();
      }),
      later(back, () => !dragging && !aim && !away && look({ clientX: fuss.x, clientY: fuss.y }, true)),
    ];
  };
  const fuss = { level: 0, need: 1, at: 0, x: 0, y: 0, free: 0 };
  const fret = e => {
    const t = performance.now();
    const gap = (t - fuss.at) / 1000;
    const far = Math.hypot(e.clientX - fuss.x, e.clientY - fuss.y) / Math.max(1, window.innerWidth);
    const click = e.type === 'pointerdown';
    fuss.x = e.clientX;
    fuss.y = e.clientY;
    if (!click && gap < 0.012) return;
    fuss.at = t;
    // Descansando, dormida, cogida o fuera de pantalla no cuenta nada.
    if (t < fuss.free || !roused || asleep || dragging || !visible) {
      fuss.level = 0;
      return;
    }
    // Tras una pausa el primer movimiento no tiene velocidad que medir.
    if (!click && gap < 0.2 && far / gap > FUSS.fast) fuss.level += gap / FUSS.fill;
    else fuss.level -= Math.min(gap, FUSS.drain) / FUSS.drain;
    if (click && e.button === 0 && !(e.target instanceof Element && e.target.closest('a, button, input, textarea, select, summary, label, canvas, [role="button"], [tabindex]'))) fuss.level += FUSS.click;
    fuss.level = clamp(fuss.level, 0, fuss.need);
    // Llena, juzga, salvo que esté en otra cosa: entonces espera a que acabe.
    if (fuss.level < fuss.need || mood !== MOOD.neutral || glanceAt >= 0 || t < fixed || squeezeAt >= 0) return;
    fuss.level = 0;
    fuss.need *= FUSS.harder;
    fuss.free = t + (GESTURE.judge.time + FUSS.again) * 1000;
    judge();
  };
  window.addEventListener('pointermove', fret, { passive: true });
  window.addEventListener('pointerdown', fret, { passive: true });

  // Los botones de la portada: cada uno tiene su cara, que dura mientras el
  // puntero o el foco están en él, y un gesto que se hace una vez al llegar y
  // no se repite hasta pasados unos segundos. Las dos son a cámara: deja de
  // seguir al puntero y mira a quien va a pulsar. `turn` es cuánto se vuelve
  // hacia la cámara (1 es de frente; con menos, los ojos ponen el resto y
  // mira de reojo). «Selected work», irónica: de medio lado, pone los ojos en
  // blanco y, al volver, parpadea despacio.
  // «About me», que va de ella, picantona, en cuatro tiempos: coge
  // impulso hacia atrás, se vuelve de frente y se arrima, dos golpes de ceja
  // —uno corto, otro alto— y, tras una pausa, el guiño.
  const AIM = [
    {
      el: '.atom-cta',
      say: 'cta',
      face: MOOD.wry,
      turn: 0.45,
      once: () => {
        const { time, lag } = GESTURE.roll;
        const at = (rollAt = performance.now());
        // Llega parpadeando, de volverse a cámara. Abrir para apretar acto
        // seguido eran dos parpadeos en un tercio de segundo, un tic: el
        // parpadeo se queda en el impulso.
        pressed = blinkAt >= 0 ? shutting : 0;
        blinkAt = -1;
        wake();
        // El suspiro remata la vuelta, cuando acaba de caer la cabeza, que
        // llega antes que las cejas: si la cortaron, no hay suspiro.
        setTimeout(() => {
          if (asleep || rollAt !== at) return;
          kick('nod', GESTURE.roll.sigh[0]);
          kick('squash', -GESTURE.roll.sigh[1]);
          tide.ring(0.6);
          blinked = 0;
          blink();
        }, (1 - lag[2] + lag[1]) * time * 960);
      },
      // Al irse el puntero, la vuelta se queda donde iba y se deshace.
      drop: () => {
        if (rollAt < 0) return;
        rollAt = -1;
        mend();
      },
    },
    {
      el: '.atom-text-link',
      say: 'me',
      face: MOOD.coy,
      turn: 0.9,
      once: () => {
        const { after, time, wind } = GESTURE.flick;
        kick('yaw', wind[0]);
        kick('push', -wind[1]);
        kick('squash', -wind[2]);
        // Si aún iban las cejas de otro enlace, con costura.
        if (flickAt >= 0) mend();
        flickSize = 1;
        flickAt = performance.now() + after;
        wake();
        const mine = visit;
        setTimeout(() => {
          if (visit !== mine || asleep) return;
          if (winkAt >= 0) mend();
          winkAt = performance.now();
          wake();
        }, after + time * 1000 + GESTURE.wink.after);
      },
      drop: () => {
        if (flickAt < 0 && winkAt < 0) return;
        flickAt = winkAt = -1;
        mend();
      },
    },
  ];
  // Los enlaces de la cabecera: una microexpresión cada uno (ver MICRO) y un
  // gesto mínimo, una vez. No mira a cámara: sigue mirando al puntero, que
  // está en el enlace.
  //
  // Cada gesto es de una familia distinta, para que no se confundan: cejas,
  // asentir, leer, mecerse, arrimarse, las gafas, negar. Y cada uno lleva lo suyo
  // de la animación clásica: se anuncia yendo antes hacia el lado contrario
  // (los empujones a `vel`, que el muelle devuelve con rebote), arrastra algo
  // detrás (las gafas, el tupé) y lleva una acción secundaria, un parpadeo o
  // las cejas, que no le quita el sitio a la principal.
  const later = (ms, run) => {
    const mine = visit;
    setTimeout(() => visit === mine && !asleep && run(), ms);
  };
  const NAV = [
    // Su nombre: se reconoce. Se encoge un instante y sale hacia arriba con
    // las cejas, una vez corta y otra alta.
    {
      el: '.atom-wordmark',
      say: 'name',
      face: MICRO.name,
      once: () => {
        if (flickAt >= 0) mend();
        kick('squash', -0.7);
        kick('nod', 0.5);
        flickSize = 0.8;
        flickAt = performance.now() + 90;
        wake();
      },
    },
    // El trabajo: asiente con ganas, entero, y remata con otro más corto.
    {
      el: '.mol-nav > a[href$="#work"]',
      say: 'work',
      face: MICRO.work,
      once: () => {
        act('nod', 0.95);
        later(GESTURE.nod.time * 1000 + 60, () => act('nod', 0.45));
      },
    },
    // Las notas: las lee. Se le bajan las gafas de un toque, repasa dos
    // renglones y, al acabar, un asentimiento corto: vale.
    {
      el: '.mol-nav > a[href$="writing/"]',
      say: 'writing',
      face: MICRO.writing,
      once: () => {
        trail[0].vx += 2.2;
        kick('nod', -0.5);
        readAt = performance.now();
        wake();
        later(GESTURE.read.time * 1000 + 80, () => {
          act('nod', 0.45);
          blinked = 0;
          blink();
        });
      },
      drop: () => {
        if (readAt < 0) return;
        readAt = -1;
        mend();
      },
    },
    // Sobre ella: pudor. Se mece —sale hacia el otro lado antes de ladearse—,
    // aparta la barbilla y parpadea despacio dos veces.
    {
      el: '.mol-nav > a[href$="#about"]',
      say: 'about',
      face: MICRO.about,
      once: () => {
        kick('tilt', -1.1);
        kick('nod', 0.6);
        blinked = 0;
        blink();
        later(420, () => {
          blinked = 0;
          blink();
        });
      },
    },
    // Contacto: se echa atrás un instante y se planta delante, con un golpe
    // de cejas y un parpadeo al llegar.
    {
      el: '.mol-nav > a[href$="#contact"]',
      say: 'contact',
      face: MICRO.contact,
      once: () => {
        kick('push', -2.4);
        kick('squash', -0.5);
        later(170, () => {
          if (flickAt >= 0) mend();
          flickSize = 0.5;
          flickAt = performance.now();
          blinked = 0;
          blink();
        });
      },
    },
    // El CV: se recoloca las gafas, dos toques sobre la nariz, se yergue de un
    // tirón y cierra con un parpadeo lento, de trámite.
    {
      el: '.mol-nav > a[type="application/pdf"]',
      say: 'cv',
      face: MICRO.cv,
      once: () => {
        trail[0].vx -= 3;
        kick('squash', 0.6);
        wake();
        later(240, () => {
          trail[0].vx -= 2;
          wake();
        });
        later(520, () => {
          blinked = 0;
          blink();
        });
      },
    },
    // El idioma: de «¿cuál prefieres?». Niega, amplio, y se mece al otro lado
    // antes de quedarse ladeada.
    {
      el: '.atom-lang-switch',
      say: 'lang',
      face: MICRO.lang,
      once: () => {
        kick('tilt', 1.6);
        act('shake', 0.6);
      },
    },
  ];
  const cover = stage.closest('.org-cover');
  const bind = (button, { face, turn, once, drop, say: line }) => {
    let done = -1e9;
    let due = 0;
    const enter = () => {
      if (dragging) return;
      visit++;
      if (face.stare) {
        if (aim !== face) blink();
        // A cámara: la mirada al frente y la cabeza, lo que diga `turn`.
        away = false;
        over = false;
        gaze.x = gaze.y = 0;
        want.yaw = -REST_YAW * turn;
        want.pitch = base.brow = want.lx = want.ly = 0;
      }
      aim = face;
      const t = performance.now();
      // Dormida, primero el respingo de despertarse; la cara llega después.
      // El gesto espera a que el puntero se quede (ver MOTION.dwell): de paso
      // por el botón solo cambia la cara.
      // Lo que dice va con el gesto, y lo dice cada vez, aunque el gesto no
      // toque repetirse: es lo que pasará al pulsar.
      clearTimeout(due);
      if (!asleep) {
        const fresh = t - done > 4000;
        due = setTimeout(() => {
          // Juzgando no hace gracias: ni habla ni gesticula.
          if (aim !== face || asleep || dragging || judging()) return;
          if (line) say(line, HINT);
          if (!fresh) return;
          done = performance.now();
          once();
        }, MOTION.dwell);
      }
      wake();
    };
    // Al irse de una cara a cámara vuelve a seguir al puntero, allí donde
    // esté, o al frente si se fue el foco. El gesto que no había empezado no
    // empieza, y el que iba a medias se corta (`drop`): es de este botón.
    const leave = e => {
      visit++;
      clearTimeout(due);
      if (line && told === line) quiet();
      if (drop) drop();
      if (aim !== face) return;
      aim = null;
      if (e && e.type === 'pointerleave') {
        if (face.stare) look(e);
      } else rest();
      wake();
    };
    button.addEventListener('pointerenter', enter, { passive: true });
    button.addEventListener('pointerleave', leave, { passive: true });
    button.addEventListener('focusin', () => {
      const at = button.matches('a') ? button : button.querySelector(':focus-visible');
      if (!at || !at.matches(':focus-visible')) return;
      stir();
      if (!face.stare) {
        const r = at.getBoundingClientRect();
        look({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }, true);
      }
      enter();
    });
    button.addEventListener('focusout', leave);
  };
  for (const [root, list] of [
    [cover?.querySelector('.org-cover__actions'), AIM],
    [document.querySelector('.org-site-header'), NAV],
  ]) {
    for (const item of list) {
      const button = root?.querySelector(item.el);
      if (button) bind(button, item);
    }
  }

  // El botón que abre LAIYA: recelosa mientras el puntero o el foco están en
  // él (ver MOOD.wary). No mira a cámara: mira al botón, y una vez, de reojo,
  // a quien va a pulsarlo. LAIYA monta su botón cuando quiere, así que se
  // escucha en el documento y no en el botón.
  const LAUNCH = '.org-laiya-dock__launch';
  let suspected = -1e9;
  let teasing = [0, 0];
  let hinting = 0;
  const suspect = () => {
    if (dragging || aim === MOOD.wary) return;
    aim = MOOD.wary;
    const t = performance.now();
    clearTimeout(hinting);
    if (!asleep) hinting = setTimeout(() => aim === MOOD.wary && !asleep && !judging() && say('laiya', HINT), MOTION.dwell);
    if (!asleep && !judging() && t - suspected > 4000) {
      suspected = t;
      // Mira a cámara y, con la cabeza ya llegando, le baila las cejas. Un
      // parpadeo al ir y otro al volver.
      const { after, time, hold, wave } = GESTURE.tease;
      // Si estaba pidiendo explicaciones, esa mirada se deja con costura.
      if (glanceAt >= 0) mend();
      glancing = GESTURE.tease;
      glanceAt = t + after;
      waveAt = glanceAt + time * wave * 1000;
      clearTimeout(teasing[0]);
      clearTimeout(teasing[1]);
      teasing = [after, after + time * hold * 1000].map(ms =>
        setTimeout(() => {
          if (aim !== MOOD.wary || asleep) return;
          blinked = 0;
          blink();
        }, ms),
      );
    }
    wake();
  };
  const trust = () => {
    clearTimeout(hinting);
    if (told === 'laiya') quiet();
    if (aim !== MOOD.wary) return;
    aim = null;
    // Lo que esté a medias no se corta en seco. Si aún no había empezado, no
    // empieza; si ya miraba a cámara, pasa directamente a la vuelta, que es
    // suave; y las cejas terminan lo suyo.
    const { time, hold, headIn } = GESTURE.tease;
    const t = performance.now();
    if (glancing === GESTURE.tease && glanceAt >= 0) {
      const p = (t - glanceAt) / 1000 / time;
      if (p < 0) glanceAt = waveAt = -1;
      else if (p > headIn[1] && p < hold) glanceAt = t - hold * time * 1000;
    }
    clearTimeout(teasing[0]);
    clearTimeout(teasing[1]);
    wake();
  };
  const launcher = e => (e.target instanceof Element ? e.target.closest(LAUNCH) : null);
  document.addEventListener('pointerover', e => launcher(e) && suspect(), { passive: true });
  document.addEventListener(
    'pointerout',
    e => {
      const button = launcher(e);
      if (button && !(e.relatedTarget instanceof Node && button.contains(e.relatedTarget))) trust();
    },
    { passive: true },
  );
  document.addEventListener('focusin', e => {
    const button = launcher(e);
    if (!button || !button.matches(':focus-visible')) return;
    stir();
    const r = button.getBoundingClientRect();
    look({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }, true);
    suspect();
  });
  document.addEventListener('focusout', e => {
    if (!launcher(e) || aim !== MOOD.wary) return;
    trust();
    rest();
  });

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
  // Los jadeos de después de soltar el aire (ver BREATH).
  let panting = [];
  const settle2 = () => {
    for (const id of panting) clearTimeout(id);
    panting = [];
  };
  // Sale a la superficie (ver BREATH): la bocanada, sostenida; el jadeo,
  // cada vez menos; y, al final, el alivio. `choked` es lo que llevaba sin
  // aire, de 0 a 1: con menos, todo va más flojo.
  const surface = choked => {
    const { gasp, pant, puff, draw, again, sigh, relief } = BREATH;
    const much = 0.6 + 0.4 * choked;
    const after = (ms, run) => panting.push(setTimeout(run, ms));
    const inhale = power => {
      kick('squash', gasp.kick[0] * power);
      kick('nod', -gasp.kick[1] * power);
    };
    const exhale = power => {
      kick('squash', -gasp.kick[0] * power);
      kick('nod', gasp.kick[1] * power);
      tide.ring(sigh.power * power, sigh);
    };
    settle2();
    quiet();
    feel('gasping');
    inhale(much);
    kick('push', -gasp.kick[2] * much);
    tide.ring(gasp.ring * much);
    pant.forEach(([at, power], i) => {
      after(at, () => {
        exhale(power * puff * much);
        if (i === 0) wan = 1;
        else feel(i === 1 ? 'keen' : 'winded');
      });
      after(at + draw, () => inhale(power * puff * again * much));
    });
    // Los dos parpadeos van más juntos de lo que `blink` deja: a mano.
    for (const at of BREATH.blinks)
      after(at, () => {
        if (blinkAt >= 0) return;
        blinkAt = blinked = performance.now();
        wake();
      });
    after(BREATH.ease, () => {
      feel('eased', relief);
      exhale(BREATH.out * much);
      say('breath');
    });
  };
  canvas.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    settle2();
    spent = false;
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
    const choked = heldAt >= 0 ? breath : 0;
    const done = spent;
    spent = false;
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
    // Quien sale a coger aire no pestañea: abre los ojos de golpe.
    if (!(choked > BREATH.enough && turned <= 0.12) && !done) blink();
    // Si ya cogió aire ella sola, soltarla no añade nada: sigue a lo suyo.
    if (done && turned <= 0.12) return;

    if (turned > 9) {
      feel('dizzy', 2600);
      say('dizzy');
    } else if (turned > 2.4) {
      feel('dizzy', 1600);
      say('spin');
    } else if (turned > 0.12) {
      feel('sceptical', 2200);
      say('turn');
    } else if (choked > BREATH.enough) {
      surface(choked);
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
        if (winkAt >= 0) mend();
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
