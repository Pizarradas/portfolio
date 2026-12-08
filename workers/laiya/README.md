# LAIYA — cerebro remoto (opcional)

LAIYA funciona sin esto. El motor local (`js/laiya-engine.js`) entiende las
preguntas habituales y, para el resto, cita la sección del portfolio que
contesta. Este Worker añade una cosa: que las respuestas abiertas las redacte
Claude, **a partir solo de secciones publicadas del portfolio**.

## Cómo encaja

```
pregunta ─► motor local ─► ¿intención fija? (saludo, contacto, CV…) ─► responde local
                │
                └─► top-6 secciones BM25 (página + id) ─► Worker ─► Claude ─► {text, refs}
                                               │
                         lee su texto de assets/laiya/knowledge-*.json del sitio
                                               │
                         timeout / error ──────┴──► respuesta local, sin aviso
```

La parte visual (tarjetas, timeline, «enséñamelo en la página») la decide
siempre el motor local. El Worker solo cambia las palabras.

## Desplegar

```bash
cd workers/laiya
npx wrangler login
npx wrangler secret put ANTHROPIC_API_KEY
npx wrangler deploy
```

Después, en `scripts/laiya.config.mjs`:

```js
export const REMOTE = { endpoint: 'https://laiya.<tu-subdominio>.workers.dev', timeoutMs: 12000 };
```

y `npm run build:laiya`.

## Antes de activarlo

- **Modelo.** `MODEL` en `wrangler.toml` (`claude-haiku-5-5`). Comprueba el
  identificador vigente en docs.claude.com: cambian con cada generación. La
  petición usa la versión de API `2026-10-21` (sin `temperature`: daría 400),
  salida con esquema JSON fijo y `effort: low`.
- **Por qué el navegador no manda texto.** La cabecera `Origin` la falsifica
  cualquier cliente que no sea un navegador. Si el Worker aceptara contexto
  libre, sería un proxy gratuito de Claude con tu clave. Por eso el navegador
  solo dice qué secciones (página + id) ha encontrado, y el Worker descarta
  las que no existan en el conocimiento publicado.
- **Coste.** Cada pregunta abierta es una llamada. El binding `LIMITER` de
  `wrangler.toml` limita a 10 preguntas por minuto y por IP; pon además un
  límite de gasto en la consola de Anthropic.
- **Orígenes.** Solo el dominio. Para probar contra `localhost:8080`, añade
  `DEV = "true"` a las variables del Worker de pruebas, nunca al de producción.
- **Fallos.** Tiempo agotado (10 s), negativa del modelo, respuesta cortada o
  error de la API devuelven 502 y el navegador usa la respuesta local.
- **Privacidad.** El Worker no guarda nada. Lo que viaja a la API es la
  pregunta, las últimas seis líneas de conversación y el texto publicado de
  las secciones. Si se activa, conviene decirlo en una línea dentro de la capa
  (la nota `remoteNote` ya aparece bajo cada respuesta redactada así).
