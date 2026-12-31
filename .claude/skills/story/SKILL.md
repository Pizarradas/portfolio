---
name: story
description: Auditar y completar la estructura narrativa de un caso — encargo, objetivo, restricciones, proceso, evidencia, solución, impacto y aprendizaje. Diagnostica qué huecos están vacíos, decide qué profundidad merece cada caso y convierte los huecos en preguntas concretas para él, de una en una. Esta skill es la fuente del dominio. Úsala cuando la petición sea «falta estructura», «este caso no cuenta nada», «completa el caso», «pregúntame para rellenar X» o al escribir un caso nuevo desde cero.
---

# Estructura narrativa de un caso

**Esta skill es la fuente.** `BRAND.md` §1 «Cómo se cuenta un caso» decide **qué
preguntas** responde un caso; esto decide **en qué huecos** van las respuestas,
cómo se ve que un hueco está vacío y **qué preguntarle a él** para llenarlo.

Reparto con las skills vecinas, para no duplicar:

| Skill | Qué decide |
|---|---|
| `brand` | qué se dice y cómo suena |
| **`story`** | **qué falta por decir y en qué orden** |
| `case` | dónde vive ese contenido en el marcado |
| `recruiter` | si lo que se dice se cree |

La regla que manda sobre todas las de este fichero: **ningún hueco se rellena
inventando.** La salida de un hueco vacío no es un párrafo: es una pregunta.

## Cuándo entra

Al escribir un caso nuevo, y al revisar uno existente que «no cuenta nada».
Antes de `case` —primero se sabe qué secciones hacen falta, después dónde van— y
antes de `recruiter`, que audita un texto ya escrito.

## Estado (22/08/2026)

El diagnóstico que abrió esto: cuatro de las seis páginas no eran casos, eran
tarjetas con URL —entre 508 y 560 palabras—. Enseñaban el resultado y saltaban
todo lo demás. **Esas cuatro están cerradas.**

| Caso | Antes | Ahora | Auditado con esta skill |
|---|---|---|---|
| 42DS | 1.655 | **1.900** | sí |
| SPORT Cards | 1.216 | **1.361** | sí |
| ATLAS | 547 | **1.421** | sí |
| Mapa | 560 | **1.138** | sí |
| Mundial 2026 | 508 | **1.124** | sí |
| Ilustraciones | 513 | **868** | sí |

**Las seis han pasado por la rejilla.** Lo que queda son datos suyos, no
estructura: los permisos del equipo y un puñado de alcances y fechas, todo
anotado en `BRAND.md` §7.

**Lo que enseñó SPORT Cards: audita antes de acusar.** Di por vacío el hueco 3
—«el caso no reconoce el límite de las muestras»— y estaba publicado, en un
`atom-data-note` pegado al gráfico comparativo. Mi búsqueda miraba `figcaption`
y `<small>` y esa clase no entraba. **Antes de declarar un hueco vacío, busca por
contenido y no por las clases que esperas encontrar.** Un hallazgo falso en una
auditoría cuesta más que el hueco que pretendía arreglar.

**Lo que enseñó 42DS: la longitud engaña.** Era el más largo del sitio y aun así
le faltaban el objetivo y el impacto, y tenía los dos problemas peor colocados
del portfolio — **el encargo al 35 % y la atribución al 95 %**. Quien lee 1.600
palabras dando por hecho que todo es de una persona y se entera en la penúltima
frase de que hay equipo, se siente engañado aunque el dato estuviera. Ahora el
reparto está en la ficha y el acto «Quién lo construyó» va al 2 %. **En un caso
de sistema compartido, el hueco 0b va arriba, no al final.**

SPORT Cards sigue siendo el modelo a imitar antes que 42DS: con 1.216 palabras
recorre el arco entero —pregunta de producto, montaje, hallazgo, alternativa,
compromiso, qué cambió, qué se lleva— y ninguna sección repite a otra.

### Lo que enseñaron las cuatro reescrituras

- **El dato suele estar en el repositorio, no en su memoria.** En Mundial 2026,
  `project-docs/` tenía el objetivo y las restricciones escritos y fechados
  antes del build; en ATLAS, los tokens compartidos eran contables. Mira el
  artefacto **antes** de gastar preguntas.
- **Comprueba la evidencia que el caso enlaza.** En ATLAS, dos bloques de vídeo
  servían 403; en el Mapa, el dataset del iframe no cuadraba con las cifras
  publicadas. Las dos cosas las encuentra en dos minutos quien contrata.
- **«No fijé criterio» y «no volví a abrir el checklist» son buenas respuestas.**
  Un listón que se cumple al 100 % hace sospechar que se escribió al final.
- **La longitud no es la meta.** Ilustraciones cerró en 868 palabras porque su
  argumento es visual: ahí la prosa de más resta.

## La ficha y los ocho huecos

El orden es el del lector, no el cronológico del proyecto. Cada hueco existe
porque contesta una pregunta que el lector ya se está haciendo; si se contesta
tarde, deja de importar.

| # | Hueco | Pregunta del lector | `BRAND.md` §1 | Dónde vive |
|---|---|---|---|---|
| **0** | **Ficha** | ¿de quién es esto, cuándo y con qué? | — | `.mol-case-facts`, portada |
| **0b** | **El equipo** | ¿y con quién? | — | acto propio, cerca del proceso |
| **1** | **El encargo** | ¿qué estaba roto o en duda? | Q1 | primer acto |
| **2** | **El objetivo** | ¿cómo se sabía si salía bien? | — | mismo acto que 1 |
| **3** | **Las restricciones** | ¿con qué había que vivir? | Q4 | acto propio o banda |
| **4** | **El proceso** | ¿qué decidió él, y por qué eso? | Q2 | actos centrales |
| **5** | **La evidencia** | ¿qué cambió la conversación? | Q3 | acto con figura y dato |
| **6** | **La solución** | ¿qué se construyó, exactamente? | — | acto de mayor registro |
| **7** | **El impacto** | ¿y después qué pasó? | — | acto de cierre |
| **8** | **Lo que se lleva** | ¿qué haría distinto? | Q5 | `Takeaway` |

Los huecos **2, 3 y 7** son los que faltan en las seis páginas. El 3 es además
el que más credibilidad da (`BRAND.md` §1: «un caso sin compromiso explícito
parece un anuncio») y el que nadie escribe solo.

### Cómo se nombra cada bloque en la página

Desde el 31/12/2026 los ocho casos comparten rótulos, a partir del esquema editorial
que aportó José Luis. El rótulo (`.atom-eyebrow`) dice el bloque y el titular dice la
idea. Se lee también en el índice de los casos sin capítulos.

| Rótulo | Huecos |
|---|---|
| The challenge · The goal · The constraints | 1 · 2 · 3 |
| My contribution | 0b |
| The approach · The finding | 4 |
| Decision · [de qué] | 3 · 4: una sección por decisión |
| The solution · [qué parte] · The role of AI | 6 |
| Validation · Iteration | 5 |
| Impact · Learnings | 7 · 8 |

- **El orden es el de la tabla**, con tres excepciones: 42DS abre con la contribución, y
  POETICA e Ilustraciones enseñan la obra en segundo lugar, porque la obra es el
  argumento.
- **La ficha** dice rol, equipo, con qué está hecho y estado.
- **Una decisión se dibuja si tuvo alternativas o cambió un camino.** Tablero con la
  opción descartada en discontinuo y la conclusión en azul. Solo con hechos que el caso
  ya cuenta: una alternativa que no se consideró no se dibuja.

### Qué forma tiene cada hueco

La plantilla de caso tenía vocabulario para cinco huecos. Los otros se servían
como un párrafo más, y **un objetivo indistinguible de una descripción es un
objetivo que nadie lee como objetivo**. Estas son las piezas; las dos últimas
viven en `scss/molecules/_case-story.scss` y son de la plantilla, no de una
página.

| Hueco | Pieza | Marcado |
|---|---|---|
| 0 Ficha | `.mol-case-facts` | `dl`, **cuatro columnas exactas** |
| **0b Equipo** | **`.mol-case-roster--people`** | `ul`: `b` nombre + `span` papel + `a` opcional |
| 1 Encargo · 8 Aprendizaje | prosa del acto | narración; no fuerces un diagrama |
| **2 Objetivo · 3 Restricciones** | **`.mol-case-ledger`** | `dl` con **dos** `div`: rótulo + lado |
| **4 Proceso · 6 Solución** | **`.mol-case-roster`** | `ul` de `li` con `b` (identificador) + `span` |
| 5 Evidencia | `.mol-case-figure` + `.mol-case-metrics` | figura con pie; el pie lleva el método |
| 7 Impacto | `.mol-case-metrics` o prosa | según haya número o no |

Tres reglas al usarlas:

1. **El ledger sustituye a la prosa que hacía ese trabajo, no se suma a ella.**
   Si el párrafo del acto ya decía los dos lados, se recorta a una línea de
   entrada. Añadir el ledger encima es alargar por alargar.
2. **El roster nombra el conjunto entero.** Un caso que dice «diez patrones» y no
   los nombra pide un acto de fe; nombrarlos deja al lector ir a comprobarlos.
   Si no caben todos, el conjunto no es un roster.
3. **No todo acto lleva objeto visual.** La apertura y el cierre son narración.
   El síntoma de que faltan es el vacío en pantalla ancha: la plantilla apila
   banda y figura, y una banda sola deja dos tercios de alto en blanco a 3440px.
4. **El equipo no se escribe sin permiso.** `BRAND.md` §7.6 manda: los nombres
   los aporta él, se piden uno a uno antes de publicar, el enlace al perfil es
   opcional aunque el nombre esté, y **jamás se sacan del historial de commits
   ni de ninguna herramienta interna**. En los casos propios el hueco 0b se
   contesta diciendo que no hubo equipo, que refuerza la etiqueta
   `Self-directed` en vez de dejarla en letra pequeña.

### Qué se toma de la referencia y qué no

La referencia que abrió esto —`jonnyczar.com/project/worldpackers-app`— ordena
nueve secciones: Getting Started · The Challenge · My Role · Design Tool-kit ·
Project Schedule · Research · The Solution · The Impact · Thanks.

Se toma **el orden y la obligación de declarar objetivos e impacto antes de
enseñar pantallas**. No se toma la lista literal:

- **Tool-kit** ya está en la ficha (`System`). Una sección con logos de
  herramientas es relleno.
- **Project Schedule** solo entra si las fases explican una decisión. Un
  cronograma que solo dice cuánto duró no aporta.
- **Research con personas** exige haber hecho research con personas. SPORT lo
  tiene —279 tarjetas medidas—; ATLAS o Mundial 2026 no. Una persona inventada
  para llenar la sección es peor que no tener la sección.
- **Thanks / formulario de mentoría** no son de este sitio.

## Los tres niveles

No todos los casos merecen 1.600 palabras. El nivel lo fija el registro que
sostiene en `BRAND.md` §1, no el cariño que se le tenga al proyecto.

| Nivel | Huecos obligatorios | Palabras | Quién |
|---|---|---|---|
| **Completo** | los nueve | 1.100–1.700 | el registro más fuerte de su fila |
| **Corto** | 0 · 1 · 2 · 4 · 5 · 6 · 8 | 700–950 | los cuatro de hoy, como mínimo |
| **Tarjeta** | 0 · 6 | — | **no tiene página propia** |

**Un caso con página propia y sin encargo declarado es una tarjeta con URL.** O
sube a corto, o baja a tarjeta en el índice. Quedarse en medio es la situación
actual y es la que produce el «falta estructura».

## Procedimiento

**Un caso por sesión. Nunca dos.** Las respuestas de un caso contaminan la
lectura del siguiente, y el objetivo es que él conteste desde el proyecto, no
desde el patrón que acaba de ver.

1. **Lee la página entera** y rellena la rejilla de nueve huecos con lo que **ya
   dice**: cita literal y `fichero:línea`. Sin interpretar.
2. **Marca cada hueco** con uno de tres estados. Esta clasificación es el
   entregable del diagnóstico:
   - **Dicho** — hay una frase que lo contesta sin que el lector deduzca nada.
   - **Insinuado** — se puede deducir leyendo entero. Cuenta como vacío: nadie
     lee entero.
   - **Vacío** — no está.
3. **Decide el nivel** del caso y di cuál, con el porqué, antes de preguntar
   nada. Fija cuántos huecos hay que cerrar.
4. **Pregunta solo por los vacíos e insinuados, en el orden de los huecos, y
   como mucho cinco por tanda.** El orden no es cosmético: el objetivo depende
   de cuál fue el encargo, y el impacto depende del objetivo. Preguntarlos a la
   vez produce respuestas que luego no encajan entre sí.
5. **Cada pregunta pide un hecho, no un párrafo.** «¿Cuántas marcas había antes
   del sistema?» se contesta; «cuéntame el contexto» devuelve un texto que hay
   que volver a auditar. Ofrece opciones cuando puedas: es más rápido corregir
   una opción que redactar desde cero.
6. **Convierte la respuesta a la voz de `BRAND.md` §3** —afirmación + número, sin
   adjetivos— y **enséñasela antes de tocar el HTML**. Un dato mal transcrito
   dentro de un caso publicado es un fallo de credibilidad, no de redacción.
7. **Lo que él no sepa, no recuerde o no pueda probar va a `BRAND.md` §7
   «Pendiente de él»**, escrito en el fichero, y se dice al contarlo.
8. **El marcado nuevo pasa por `case`**, el español por `content`, y el
   resultado por `verify`.

### El banco de preguntas

Plantillas por hueco. Se adaptan al proyecto; lo que no se cambia es que
**terminen en un dato**.

| Hueco | Preguntas |
|---|---|
| **1 Encargo** | ¿Quién pidió esto y con qué frase? ¿Qué pasaba si no se hacía? ¿Cuál era la creencia que había en la sala antes de empezar? |
| **2 Objetivo** | ¿Cómo ibais a saber que había salido bien? ¿Había número, plazo o alguien a quien convencer? ¿Estaba escrito en algún sitio o lo fijaste tú? |
| **3 Restricciones** | ¿Qué no se podía tocar? ¿Qué te dijeron que no y aceptaste? ¿Qué renunciaste a hacer y por qué? |
| **4 Proceso** | ¿Cuál fue la primera decisión que cambió el rumbo? ¿Qué descartaste, y qué te hizo descartarlo? ¿Qué habrías hecho si no hubiera existido esa restricción? |
| **5 Evidencia** | ¿Qué mediste, sobre qué muestra y con qué método? ¿Quién cambió de opinión al verlo? ¿Qué te sorprendió del resultado? |
| **6 Solución** | Si solo pudieras enseñar una pantalla o un diagrama, ¿cuál? ¿Qué parte es tuya y qué parte es del equipo? |
| **7 Impacto** | ¿Qué se usa hoy de esto? ¿Cuánto tiempo lleva en producción? ¿Quién más lo usa? ¿Hay algún número, aunque sea aproximado, y de dónde sale? |
| **8 Aprendizaje** | ¿Qué harías distinto? ¿Qué te llevaste que ya has aplicado en otro sitio? |

Para los propios (ATLAS, Mundial 2026), el hueco 1 no tiene cliente pero **sí
tiene encargo**: la pregunta es «¿qué te hizo empezarlo un martes por la
noche?». Un proyecto propio sin tensión inicial se lee como un experimento, y
eso es exactamente lo que `recruiter` marca como riesgo.

## Trampas

- **El proceso genérico.** «Investigué, iteré y validé con usuarios» vale para
  cualquier proyecto de cualquier persona, así que no dice nada de este. Prueba:
  si la frase sobrevive a cambiarle el nombre al proyecto, sobra.
- **Confundir solución con impacto.** «Construí un sistema de tokens» es el hueco
  6. El 7 es qué pasó cuando otros lo usaron. Casi todos los portfolios cierran
  en el 6 creyendo que han cerrado en el 7.
- **El objetivo escrito después de saber el resultado.** Un objetivo que coincide
  exactamente con lo conseguido se huele. Se pregunta por el objetivo **tal como
  estaba entonces**, y si se falló en parte, decirlo suma (`BRAND.md` §3:
  «reconocer el límite»).
- **Alargar por alargar.** Pasar de 500 a 900 palabras con relleno baja la señal
  del conjunto: es el «añadir para tapar» de `recruiter`. Un hueco sin dato se
  queda vacío y se escala; no se disimula con un párrafo.
- **Copiar la referencia entera.** Nueve secciones con iconos, cuatro personas y
  formulario de mentoría sobre un caso de 500 palabras produce una página con
  más andamio que obra.
- **Preguntar de golpe.** Más de cinco preguntas por tanda se contestan con
  frases cada vez más cortas, y las últimas son justo las de impacto.
- **Preguntar lo que ya está escrito.** Se pierde la confianza de la persona que
  contesta, y con razón. Por eso el paso 1 va con cita y línea.
- **Escribir el hueco directamente en `es/`.** Es salida generada: inglés y
  `npm run build:i18n`.

## Antes de terminar

- [ ] Rejilla de nueve huecos con estado —dicho / insinuado / vacío— y cita con
      `fichero:línea` para cada «dicho»
- [ ] Nivel del caso decidido y justificado antes de preguntar
- [ ] Ninguna pregunta sobre algo que la página ya contesta
- [ ] Cada respuesta suya convertida a afirmación + número y validada con él
      antes de tocar el HTML
- [ ] Huecos 2, 3 y 7 cerrados o escalados: son los tres que faltan siempre
- [ ] Ningún dato inventado; lo que falte, en `BRAND.md` §7 y dicho en la
      respuesta
- [ ] Marcado por `case`, español por `content`, cierre por `verify`
