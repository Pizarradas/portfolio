---
name: writing
description: Artículos de «Writing» (en español, «Notas») — conversar el tema, escribir, ilustrar y publicar uno. Cubre la conversación de la que sale (tesis, objeciones, síntesis), el fichero de cada artículo en scripts/writing/, el formato de cinco píldoras, los gráficos y tableros tipo Figma, los estados borrador y publicado, y la barrera de publicación. Esta skill es la fuente del dominio. Úsala cuando la petición sea «quiero hablar de un tema», «rebáteme esto», «escribe un artículo», «dibuja esta idea», «pasa este tablero de Figma», «publica la nota» o al tocar la carpeta writing/.
---

# Writing

**Esta skill es la fuente.** La carpeta `writing/` y `i18n/writing.json`
son salida generada: se edita el fichero del artículo y se ejecuta
`npm run build:writing`. La voz la pone `brand`; `content` no entra, porque los dos
idiomas se escriben juntos en el artículo.

## Cuándo entra

Para cualquier artículo nuevo o existente, y para cualquier diagrama dentro de uno.

## El formato

Es para otros, no un diario. **La lección va delante y la experiencia propia es la
prueba.** Cinco píldoras, y cada una lleva:

| Pieza | Qué es |
|---|---|
| `kicker` | una palabra: el paso |
| `lines` | tres líneas, que se leen solas |
| `figure` + `caption` | la prueba, con su fecha y su fuente |
| `text` | dos o tres frases técnicas |
| `tryIt` | algo que el lector puede hacer mañana con su equipo |

Entre 300 y 400 palabras sin contar los pies. Lo que hizo la IA se dice en `credit`.

Desde el 28/12/2026, una nota nueva sale de una conversación (abajo). Las anteriores,
con forma de lección, se quedan como están.

## La conversación

José Luis plantea un tema, la IA le lleva la contraria y de ahí sale una síntesis. Se
hace **antes de escribir nada**. El ejemplo es `scripts/writing/room.mjs`.

1. **Del tema a la tesis.** Un tema no se puede rebatir. Si no trae postura, ofrécele dos
   o tres y di por dónde atacarías cada una. Devuélvele la suya en una frase.
2. **Objeciones de una en una,** dos o tres rondas. La más fuerte contra lo que ha dicho,
   con sus propios datos si los hay, y una pregunta al final. En cada ronda, reescribe la
   tesis como ha quedado y di qué sigue sin contestar.
3. **La síntesis la propones tú y la corrige él.** Tiene que decir algo que la tesis no
   decía; si es un punto medio, no hay nota.
4. **Un ejemplo vivido** que la pruebe. Si no lo da, `[FALTA: …]`.

| Píldora | Cuenta | Tablero |
|---|---|---|
| Tesis | lo que pensaba al empezar | la idea, con sus piezas |
| Antítesis | la mejor objeción | el mismo, con lo que falla en discontinuo |
| Respuesta | qué concede, qué defiende y con qué prueba | datos o un caso real |
| Síntesis | lo que piensa ahora, con el ejemplo | el primero, transformado, con su `key` |
| Abierto | lo que sigue sin resolver | una pregunta o una bifurcación |

- **No se publica la transcripción.** La conversación es el material.
- **Suena a él hablando, desde el primer borrador:** escenas y palabras corrientes
  («tiene la casa ordenada»), no sentencias ni definiciones.
- **Lo que no haya dicho se le consulta.** Si al redactar añades un motivo, una duda o una
  costumbre suya, enséñale la lista antes de publicar.
- **Algo personal necesita su permiso,** y antes del commit: el texto del borrador va en Git.
- **`credit` dice el reparto real:** quién puso la tesis, las objeciones y la síntesis.

## Procedimiento

1. **La conversación,** si la nota es nueva. Después, **la idea en una frase.** Es el título o el `closing`. Si no sale, no hay artículo.
2. **Los datos, de su fuente.** El historial de un repositorio manda sobre lo que
   dice un caso: en el primer artículo eran ocho reglas y no cuatro.
3. **Copia un fichero** de `scripts/writing/`, con `status: 'draft'` y `date: null`,
   y añade su línea en `scripts/writing/index.mjs`. Lo que falte se marca
   `[FALTA: …]`.
4. `npm run build:writing` y míralo en local a 360 px y en escritorio, en los dos
   idiomas.
5. **Para publicarlo:** `status: 'published'`, la fecha, `npm run build:writing`,
   `npm run build:og` (necesita Chrome) y `npm run check`. El índice, el sitemap y el
   enlace desde el caso salen solos.

**La portada (`cover`)** es obligatoria: la idea del artículo en un tablero de tres o
cuatro piezas, con textos de hasta cuatro palabras. En el índice, el último artículo la
enseña entera y los anteriores la llevan como firma, solo con los dibujos; por eso cada
pieza lleva `art`, salvo un `diamond`. También sale, en
vertical, en la banda azul del artículo desde 1002 px. El índice se ordena y se numera solo.
`writing/preview.html` (solo en local) lo enseña con los borradores dentro.

**Para que se encuentre.** `search` es el título de Google: lo que alguien teclearía, en
40 caracteres como mucho (con el nombre detrás, 60). `title` es el titular y sale al compartir. `description` dice qué
aprende el lector, en 160. `topic` es libre: la sección habla de diseño, IA, procesos, 3D, psicología aplicada al diseño o lo que
toque. Si corriges el contenido después, añade `updated: 'AAAA-MM-DD'`; no por una errata.
Las tarjetas de esta sección se rehacen con `node scripts/build-og.mjs writing`.

**El `slug` es la dirección pública** (`writing/<slug>.html`) **y no se cambia después de
publicar.** Si no queda otra, pon la antigua en `was: 'writing-….html'`: el generador deja
ahí una redirección, en los dos idiomas. Los `writing*.html` de la raíz son eso y no se borran.

**Los enlaces.** `related` es una lista de casos: el primero sale al final de la nota y
todos la enlazan de vuelta, si llevan los marcadores `writing:related`. «Sigue leyendo» sale
solo. Dentro del texto, enlaza la frase que habla de un caso o de otra nota
(`href="case-syx.html#correction-title"`, `href="writing/rules.html"`) en los dos idiomas; el
generador comprueba que la página y el ancla existen. Sin relación real, no se enlaza.

## Los gráficos

El juego es cerrado. Si una idea pide otro, se añade a `FIGURES` en
`scripts/build-writing.mjs`, nunca a mano en una página.

| `type` | Para |
|---|---|
| `dots` | lo que se nombra frente a lo que existe, con el total y, si hay, algunos `names` reales |
| `cells` | tareas por grupo: `on` superada, `bad` y `off` dos motivos de suspenso; `total` da la suma a escala |
| `shelf` | piezas con nombre apiladas por versión; entre corchetes, la que tiene página propia |
| `lanes` | cuánto dura cada cosa, mes a mes: `['on', 3, 12]`; `soft` es a medias y `ghost`, que falta |
| `code` | nombres o código literal; no se traduce |
| `board` | una idea con forma: un camino, una bifurcación, una comparación |

Desde 1280 px, el titular va a la izquierda, el texto en la columna 8 y **el gráfico
debajo, de lado a lado**. El código y los tableros que miden 640 o menos van a la
derecha del texto: estirarlos solo les pondría papel vacío. Lo decide el generador.

### El papel

Todos se dibujan sobre un **plano de SYX** (`scss/molecules/_blueprint.scss`): papel
claro, cuadrícula, escuadras y sombra dura. `paper: 'night'` lo pone en navy; es para un
gráfico suelto, no para los cinco. Dentro, el color significa siempre lo mismo:
**verde**, existe, pasa o tiene vía libre; **azul**, lo demás y la conclusión;
**discontinuo**, lo que falta. El verde no sale del plano (`BRAND.md` §4).

### La animación

`js/writing-figures.js` recorre cada gráfico una vez, al entrar en pantalla. Un tipo
nuevo necesita su entrada en `TELL`, con tres condiciones:

- **La página lleva el estado final.** Sin JS, con «reducir movimiento», con ahorro de
  datos o al imprimir, el gráfico ya está entero.
- **El movimiento cuenta lo mismo que el gráfico** —pasan los meses, se ejecuta una
  tarea—. Si solo adorna, no va.
- **Menos de cinco segundos y sin bucle** (WCAG 2.2.2).

### Tableros

Funcionan como en FigJam: composición, forma, tono y contorno se eligen por separado.
`npm run build:writing` deja en local **`writing/boards.html`, el muestrario**, con todo
dibujado; sus datos (`scripts/writing/samples.mjs`) sirven para copiar.

1. **Elige la composición** por cómo es el pensamiento:

   | El pensamiento es… | Se escribe |
   |---|---|
   | «primero esto, luego esto» | nada: es una fila |
   | «depende» | un `diamond` con dos flechas con etiqueta, mejor con `direction: 'down'` |
   | «esto frente a esto» | dos o tres `frames`: carriles, o columnas con `direction: 'down'` |
   | «vuelve a empezar» | `layout: 'cycle'`, de 3 a 6 piezas; las flechas salen solas |
   | «importan dos cosas a la vez» | `layout: 'matrix'`, con `axes: { x: [poco, mucho], y: [poco, mucho] }` y `at: [0 o 1, 0 o 1]` en cada pieza |
   | «esto contiene a esto» | `layout: 'nest'`, de fuera adentro, de 2 a 5 niveles |

2. **Elige la forma de cada pieza por lo que es**, nunca para variar:

   | `shape` | Es |
   |---|---|
   | `box` | un paso o una afirmación (por defecto) |
   | `pill` | quien actúa, o dónde empieza y acaba |
   | `diamond` | una pregunta |
   | `circle` | un estado; una o dos palabras |
   | `doc` | un fichero |
   | `data` | lo que se guarda y otros leen |
   | `stack` | varias cosas iguales |
   | `note` | un comentario al margen |

3. **Elige su valor.** `kind` es un atajo; `shape`, `tone` y `line` mandan sobre él.

   | `kind` | Para | Equivale a |
   |---|---|---|
   | `idea` | una afirmación o un paso | `tone: 'plain'` |
   | `code` | un nombre literal | `plain`, en mono |
   | `note` | un comentario propio | `shape: 'note'`, `tone: 'soft'` |
   | `ghost` | lo que falta, no existe o aún no está | `line: 'dashed'` |
   | `go` | lo que existe, pasa o tiene vía libre | `tone: 'go'`, verde |
   | `key` | la conclusión, **una por tablero** | `tone: 'key'`, azul de marca |

   `line` es `solid`, `dashed` (falta), `bold` (el límite) o `none`. Un `frame` también
   admite `line: 'solid'` o `'dashed'`.

4. **Dale un dibujo** con `art`: `person`, `agent`, `file`, `guide`, `components`,
   `layers`, `button`, `new`, `missing`, `lock`, `branch`, `merge`, `advice`, `search`,
   `scan`, `unseen`, `stop`, `gauge`, `clock` o `loop`. Dice de qué se habla; si hay que
   explicarlo, sobra. En un tablero lo llevan todas las piezas que pueden, o ninguna:
   ni `diamond` ni `circle` tienen sitio, y en una `pill` de menos de 160 no sale. Uno
   nuevo se añade en `scripts/writing/art.mjs`, a línea y en 32 × 32.

5. **Une con flechas:** `['de', 'a', 'etiqueta', { line: 'weak', ends: 'both' }]`. `weak`
   es discontinua: la relación debería estar y no se cumple. `ends` es `end`, `both` o
   `none`. `'weak'` a secas también vale.

Cada pieza, de 2 a 7 palabras, y dos o tres formas distintas por tablero como mucho.
Desde Figma o FigJam se copian las piezas y las flechas, no las posiciones: el trazado
lo calcula `scripts/writing/board.mjs`, para el ancho y para el móvil.

## Trampas

- **Un borrador no entra en Git.** Se genera para verlo, pero `.gitignore` lo deja
  fuera, porque GitHub Pages publica todo lo versionado. Su texto en
  `scripts/writing/` sí se versiona: si el repositorio es público, se puede leer allí.
- **La misma frase inglesa no puede tener dos traducciones** en todo el sitio. El
  generador falla y dice cuál.
- **Los topes de un tablero son a propósito.** Si no cabe, hay que partir la idea, no
  subir el tope.
- **La cabecera y el pie se toman de `case-syx.html`** en cada build. Si allí cambia su
  forma, el generador lo dice.
- **El verde no basta.** La primera vez, la página salió sin estilos con todas las
  comprobaciones pasadas. Hay que abrirla.
- **LAIYA no entra en los artículos.** Su motor trata como un caso todo lo que no es la
  home. Sí sabe cuáles hay: título, tema y resumen salen de `PUBLISHED` al ejecutar
  `npm run build:laiya`, que hay que pasar al publicar uno.

## Antes de terminar

- [ ] `npm run check` en verde
- [ ] Visto en el navegador, a 360 px y en escritorio, en los dos idiomas
- [ ] La síntesis dice algo que la tesis no decía, y él ha confirmado lo que añadiste
- [ ] Cada cifra tiene fecha y fuente (`BRAND.md` §7)
- [ ] Sigue la skill `verify`
