---
name: writing
description: Artículos de «Writing» (en español, «Notas») — escribir, ilustrar y publicar uno. Cubre el fichero de cada artículo en scripts/writing/, el formato de cinco píldoras, los gráficos y tableros tipo Figma, los estados borrador y publicado, y la barrera de publicación. Esta skill es la fuente del dominio. Úsala cuando la petición sea «escribe un artículo», «dibuja esta idea», «pasa este tablero de Figma», «publica la nota» o al tocar writing.html o writing-*.html.
---

# Writing

**Esta skill es la fuente.** `writing.html`, `writing-*.html` y `i18n/writing.json`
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

## Procedimiento

1. **La idea en una frase.** Es el título o el `closing`. Si no sale, no hay artículo.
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

**El `slug` es la dirección pública y no se cambia después de publicar.**

## Los gráficos

El juego es cerrado. Si una idea pide otro, se añade a `FIGURES` en
`scripts/build-writing.mjs`, nunca a mano en una página.

| `type` | Para |
|---|---|
| `dots` | un recuento de cosas que faltan |
| `cells` | casillas por grupo; `shape`: `modes`, `rules` o `versions` |
| `code` | nombres o código literal; no se traduce |
| `board` | una idea con forma: un camino, una bifurcación, una comparación |

### Tableros

1. **Elige la forma:**

   | El pensamiento es… | Forma |
   |---|---|
   | «primero esto, luego esto» | una fila de piezas |
   | «depende» | una pieza con dos flechas con etiqueta |
   | «esto frente a esto» | dos `frames` sin flechas entre ellos: se apilan |
   | «esto vive dentro de esto» | un `frame` con flechas que entran o salen |

2. **Escribe las piezas**, de 2 a 7 palabras cada una:

   | `kind` | Para | Se ve |
   |---|---|---|
   | `idea` | una afirmación o un paso | caja blanca |
   | `code` | un nombre literal | mono |
   | `note` | un comentario propio al margen | papel azul, sin borde |
   | `ghost` | lo que falta, no existe o aún no está | discontinuo |
   | `key` | la conclusión, **una por tablero** | azul de marca |

3. **Une con flechas:** `['de', 'a', 'etiqueta']`. Con `'weak'` como cuarto valor la
   línea es discontinua: la relación debería estar y no se cumple.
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
- **LAIYA no conoce los artículos.** Su motor trata como un caso todo lo que no es la
  home.

## Antes de terminar

- [ ] `npm run check` en verde
- [ ] Visto en el navegador, a 360 px y en escritorio, en los dos idiomas
- [ ] Cada cifra tiene fecha y fuente (`BRAND.md` §7)
- [ ] Sigue la skill `verify`
