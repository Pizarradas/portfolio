# Plan: sección «Writing» en joseluispizarro.com

Versión 2 · 26 de diciembre de 2026

## Instrucciones para Claude

Trabaja en el repo `C:\GIT\portfolio`. Responde en español.

1. Lee primero `CLAUDE.md` y usa las skills del repo que indique para cada tarea.
2. La fase 0 está hecha. Empieza por la fase 1.
3. Avanza fase a fase. Para al final de cada una y espera mi visto bueno.
4. Trabaja en una rama nueva. No hagas commit, push ni merge sin que te lo pida.
5. No compiles el SCSS: lo hace Prepros en mi equipo.
6. No inventes datos, cifras, citas ni ejemplos. Si falta algo, escribe `[FALTA: ...]`.

## Objetivo

Añadir una sección pequeña de artículos, sin compromiso de frecuencia, que enseñe cómo pienso sobre sistemas de diseño e IA. Va dirigida sobre todo a recruiters y responsables de diseño que ya están mirando mi perfil.

LinkedIn sigue siendo el canal de difusión. La web guarda la versión ampliada y permanente.

## Decisiones tomadas

- Sin WordPress, CMS, comentarios, newsletter ni buscador.
- **Sin Eleventy.** Los scripts del repo ya generan el español, los metadatos, el sitemap y las tarjetas sociales.
- Los artículos se hacen en HTML, igual que los casos.
- **Cada artículo sale en inglés y en español a la vez.** El inglés es la fuente en el repo. La idea y el esquema se validan en español.
- El primer artículo se publica en cuanto esté aprobado, enlazado desde `case-syx.html`.
- El índice y la entrada del menú llegan cuando haya tres artículos.

## Restricciones

- Mantener el diseño actual: mejoras incrementales, no un rediseño.
- Respetar la arquitectura SCSS por parciales (átomos, moléculas, organismos). Las piezas nuevas van solo dentro de esa estructura.
- No editar a mano `css/` ni `es/`: los dos son salida generada.
- Reutilizar tokens y componentes existentes antes de crear otros.
- No cambiar ninguna URL publicada.
- En los enlaces a la web que se compartan fuera, usar `www.joseluispizarro.com`.
- No publicar información interna de mi empresa ni de clientes. Los ejemplos salen de SYX o de este portfolio, no de 42DS.
- No llevar borradores a `main`: GitHub Pages publica todo lo que hay en el repo.

---

## Fase 0. Revisar el repo (hecha)

| Pregunta | Hallazgo |
|---|---|
| Cabecera y pie | Están copiados en cada HTML. El menú es coherente en las ocho páginas en inglés; `404.html` tiene el suyo propio |
| SCSS | Lo compila Prepros en `css/portfolio.css` |
| Publicación | GitHub Pages con dominio propio. No hay workflow de GitHub Actions en el repo |
| Español | `build-i18n.mjs` genera `es/` desde el inglés con el diccionario `i18n/es.json`. Falla si falta una traducción |
| Cambio de idioma | El generador da por hecho que cada página registrada existe en los dos idiomas |
| Metadatos | Canonical, hreflang, Open Graph y datos estructurados se generan para las páginas de `scripts/site.config.mjs` |
| Sitemap y tarjetas | Los generan `build-seo.mjs` y `build-og.mjs` con esa misma lista |
| Piezas para un artículo | Existen el ancho de lectura (66 caracteres), los pies de imagen y una cita. Falta el bloque de código |
| GA4 | En el código solo aparece `contacto_email` |

**Decisión:** seguir en HTML y descartar la migración.

## Fase 1. Plantilla de artículo

Crear `writing-entropy.html` a partir de `case-syx.html`, con contenido provisional marcado como tal.

**Página**

- [ ] Título, entradilla, tema y tiempo de lectura. Fecha discreta, al final.
- [ ] Cuerpo de texto con el ancho de lectura que ya existe.
- [ ] Imagen con pie y cita destacada, con las piezas actuales si sirven.
- [ ] Bloque de código: pieza nueva, dentro de la estructura SCSS.
- [ ] Cierre con enlace al caso relacionado y a contacto.
- [ ] Quitar lo que solo sirve a los casos: ficha, resumen de 30 segundos y paginador.

**Generadores**

- [ ] Registrar la página en `scripts/site.config.mjs`.
- [ ] Añadir el tipo `Article` a los datos estructurados, con fecha de publicación. Ahora todo lo que no es la home sale como `CreativeWork`.
- [ ] Comprobar que la versión en español, el sitemap y la tarjeta social se generan bien.
- [ ] Comprobar que las páginas actuales no cambian.

**Hecho cuando:** se ve bien a 360, 768 y 1440 px en los dos idiomas, se puede recorrer con teclado, cumple contraste AA, respeta `prefers-reduced-motion` y pasan `check:css`, `check:contrast`, `check:i18n` y `check:seo`.

## Fase 2. Primer artículo: agentes, documentación y entropía

**Enfoque:** los agentes inventaban nombres de clase de SYX, y parte de la causa era mi propia documentación. Una comprobación nueva encontró en ella 99 nombres que el CSS compilado no tenía.

El caso de SYX ya lo resume en un párrafo. El artículo tiene que aportar lo que el caso no cuenta: cómo se descubrió, qué cambió y qué dice eso sobre la entropía de un sistema.

**Material que aporto yo:** texto del post de LinkedIn sobre entropía, comentarios interesantes, 2-4 capturas o diagramas y un ejemplo real de nombre inventado con su corrección.

- [ ] Resumir la idea en una sola frase, en español, y validarla conmigo.
- [ ] Proponer el esquema en español antes de redactar.
- [ ] Redactar 600-1.000 palabras en inglés, con al menos una prueba real.
- [ ] Preparar a la vez la versión en español.
- [ ] Marcar los huecos con `[FALTA: ...]`.
- [ ] Revisar conmigo los dos textos, maquetar y comprobar los enlaces.
- [ ] Enlazar el artículo desde `case-syx.html`, junto a la sección que cuenta la corrección.
- [ ] Preparar el post de LinkedIn, con enlace a `www`.

**Hecho cuando:** no queda ningún `[FALTA]`, he aprobado los dos textos y el artículo está publicado y enlazado desde el caso.

## Fase 3. Dos artículos más

| Archivo | Tema | Material que aporto |
|---|---|---|
| `writing-rules.html` | Un error real que evitó una regla de SYX, contado de principio a fin. No repite la lista de las once reglas ni el fallo del primer artículo | El error, la regla que lo detectó y el código antes y después |
| `writing-tokens.html` | De Figma a código con design tokens: qué se rompe y cómo evitarlo | Un token de SYX o del portfolio seguido de principio a fin y un caso en que se rompió |

Mismo proceso que en la fase 2, incluido el enlace desde un caso relacionado.

## Fase 4. Abrir la sección

- [ ] Crear `writing.html`: lista de artículos por tema, con título y una frase cada uno.
- [ ] Añadir «Writing» al menú de todas las páginas en inglés y generar el español. Proponer el nombre en español.
- [ ] Añadirlo también a `404.html`, que lleva los dos idiomas escritos a mano.
- [ ] Comprobar que el menú cabe a 360 px con una entrada más.
- [ ] Valorar si el menú debe salir de un bloque generado, como el selector de idioma.
- [ ] Comprobar en GA4 si existen `clic_linkedin`, `demo_en_vivo` y `descarga_cv`, que no están en el código.
- [ ] Medir si quien lee un artículo pasa a un caso, al CV o a contacto. Proponer un evento nuevo solo si hace falta.

**Hecho cuando:** los enlaces funcionan en ambos idiomas y los eventos aparecen en DebugView de GA4.

## Fase 5. Revisar si ha funcionado

Ocho semanas después de abrir la sección.

- **Señal principal:** alguien menciona un artículo en una entrevista, un mensaje o un comentario.
- **Señal de apoyo:** en GA4, sin mis visitas, hay lectores que pasan de un artículo a un caso, al CV o a contacto.

| Si... | Entonces... |
|---|---|
| Hay señal principal | Escribir otro artículo sobre el tema que la provocó |
| Solo hay señal de apoyo | Mantener la sección y mejorar los enlaces hacia los casos |
| No hay ninguna | Dejar de escribir. Los artículos se quedan enlazados desde los casos y se valora quitar «Writing» del menú |

---

## Tiempo estimado (peor escenario, horas mías)

| Fase | Tiempo |
|---|---|
| 0. Revisar el repo | Hecha |
| 1. Plantilla y generadores | 20 horas |
| 2. Primer artículo, en dos idiomas | 10 horas |
| 3. Dos artículos más, en dos idiomas | 20 horas |
| 4. Abrir la sección | 8 horas |
| 5. Revisión | 2 horas |
| **Total** | **60 horas** |

Las fases 1 a 4 suman 58 horas: unas 6 semanas a 10 horas semanales, o unas 12 a 5 horas. El primer artículo estaría publicado tras 30 horas: 3 o 6 semanas.

## Pendiente de decidir

- **LAIYA:** si debe conocer los artículos. Propuesta: no de momento, y revisarlo en la fase 5.

## Fuera de alcance

Rediseñar la home o los casos, migrar a otro generador, cambiar de hosting y añadir un CMS.

## Primer mensaje

> Lee este plan completo y `CLAUDE.md`. Haz solo la fase 1 en una rama nueva y para al terminar.
