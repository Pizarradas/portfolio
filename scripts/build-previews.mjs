// Screenshots the three published projects that the home page used to embed.
//
//   node scripts/build-previews.mjs           capture into assets/previews/
//   node scripts/build-previews.mjs --check   capture nothing, exit 1 if one is missing
//   node scripts/build-previews.mjs poetica   only the files whose name starts with «poetica»
//
// Chrome's --screenshot flag only writes PNG, and a PNG of a photographic hero
// at 720×450 is several hundred KB — which would trade 2 MB of JavaScript for
// most of a megabyte of image and not be much of a win. So this drives Chrome
// over the DevTools Protocol instead and asks for WebP directly.
//
// No dependency for that: Node 22+ ships a global WebSocket, which is the whole
// of what talking to CDP requires. Same reason build-og.mjs shells out to
// Chrome rather than pulling in an image library — the browser is already on
// the machine and it is the thing that renders these pages for real.

import { writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { PREVIEWS, PREVIEW_SIZE, previewImage } from './site.config.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TMP = join(ROOT, '.tmp-previews');
const PORT = 9333;
const check = process.argv.includes('--check');
const only = process.argv.slice(2).filter(a => !a.startsWith('--'));
const wanted = PREVIEWS.filter(p => !p.penpot && (!only.length || only.some(o => p.file.startsWith(o))));

// These are motion-heavy pages: GSAP intros, scroll-driven reveals, webfonts.
// The load event fires long before any of that has settled, so the shot waits
// past it. Too short and the card ships a half-faded hero — or, on a page with
// a text scramble, a headline of garbage. Per-page override in site.config.mjs.
const SETTLE_MS = 4000;

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);

const sleep = ms => new Promise(r => setTimeout(r, ms));

if (check) {
  const missing = PREVIEWS.filter(p => !existsSync(join(ROOT, previewImage(p.file))));
  if (missing.length) {
    console.error(`build-previews: ${missing.length} preview(s) missing — run npm run build:previews`);
    for (const m of missing) console.error(`  · ${previewImage(m.file)}`);
    process.exit(1);
  }
  console.log('build-previews: every preview present.');
  process.exit(0);
}

// The rest are drawn in Penpot (see PREVIEWS): there is nothing to capture.
if (!wanted.length) {
  console.log('build-previews: nothing to capture; those previews are exported from Penpot.');
  process.exit(0);
}

const chrome = CHROME_CANDIDATES.find(p => existsSync(p));
if (!chrome) throw new Error('build-previews: no Chrome found. Set CHROME_PATH.');

rmSync(TMP, { recursive: true, force: true });
mkdirSync(TMP, { recursive: true });
mkdirSync(join(ROOT, 'assets', 'previews'), { recursive: true });

const proc = spawn(
  chrome,
  [
    '--headless',
    // Una escena 3D pide la tarjeta gráfica: sin ella sale con los bordes rotos.
    ...(wanted.length && wanted.every(p => p.gpu) ? ['--use-angle=d3d11', '--enable-gpu'] : ['--disable-gpu']),
    '--no-sandbox',
    '--hide-scrollbars',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${join(TMP, 'profile')}`,
    'about:blank',
  ],
  { stdio: 'ignore' },
);

/* ------------------------------------------------------------ CDP plumbing */

async function browserSocket() {
  for (let i = 0; i < 60; i++) {
    try {
      const info = await fetch(`http://127.0.0.1:${PORT}/json/version`).then(r => r.json());
      if (info.webSocketDebuggerUrl) return info.webSocketDebuggerUrl;
    } catch {
      /* not listening yet */
    }
    await sleep(250);
  }
  throw new Error('build-previews: Chrome never opened its debugging port');
}

function connect(url) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url);
    ws.addEventListener('open', () => resolve(ws), { once: true });
    ws.addEventListener('error', () => reject(new Error('build-previews: CDP socket failed')), { once: true });
  });
}

// One socket, many in-flight commands: every message carries an id, and with
// flatten:true a command aimed at a page also carries its sessionId. Both are
// echoed back on the reply, which is all the routing this needs.
function rpc(ws) {
  let nextId = 0;
  const pending = new Map();
  const waiters = [];

  ws.addEventListener('message', ev => {
    const msg = JSON.parse(ev.data);
    if (msg.id !== undefined && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
      return;
    }
    for (let i = waiters.length - 1; i >= 0; i--) {
      if (waiters[i].method === msg.method && (!waiters[i].sessionId || waiters[i].sessionId === msg.sessionId)) {
        waiters.splice(i, 1)[0].resolve(msg.params);
      }
    }
  });

  return {
    send(method, params = {}, sessionId) {
      const id = ++nextId;
      const payload = { id, method, params };
      if (sessionId) payload.sessionId = sessionId;
      ws.send(JSON.stringify(payload));
      return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
    },
    once(method, sessionId, timeoutMs = 30000) {
      return new Promise((resolve, reject) => {
        const waiter = { method, sessionId, resolve };
        waiters.push(waiter);
        setTimeout(() => {
          const i = waiters.indexOf(waiter);
          if (i !== -1) {
            waiters.splice(i, 1);
            reject(new Error(`build-previews: timed out waiting for ${method}`));
          }
        }, timeoutMs);
      });
    },
  };
}

/* ------------------------------------------------------------------- shoot */

let ws;
try {
  ws = await connect(await browserSocket());
  const cdp = rpc(ws);

  for (const preview of wanted) {
    const size = preview.size ?? PREVIEW_SIZE;
    const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });

    await cdp.send('Page.enable', {}, sessionId);
    // Half device scale: the page lays out at the 1440 it was designed for and
    // the bitmap comes back at 720, which is about the width the frame shows.
    await cdp.send(
      'Emulation.setDeviceMetricsOverride',
      { width: size.width, height: size.height, deviceScaleFactor: size.scale, mobile: false },
      sessionId,
    );
    const features = [];
    if (preview.scheme) features.push({ name: 'prefers-color-scheme', value: preview.scheme });
    if (preview.reduced) features.push({ name: 'prefers-reduced-motion', value: 'reduce' });
    if (features.length) await cdp.send('Emulation.setEmulatedMedia', { features }, sessionId);

    const loaded = cdp.once('Page.loadEventFired', sessionId);
    await cdp.send('Page.navigate', { url: preview.local ? new URL(preview.local, pathToFileURL(ROOT + '/')).href : preview.url }, sessionId);
    await loaded;
    if (preview.click) {
      await sleep(SETTLE_MS);
      await cdp.send('Runtime.evaluate', { expression: `document.querySelector(${JSON.stringify(preview.click)})?.click()` }, sessionId);
    }
    // `scroll` va de 0 a 1. Se llega a pasos, como con la rueda: una obra que lee
    // el scroll puede saltarse escenas si se le da de golpe.
    if (preview.scroll !== undefined) {
      await sleep(SETTLE_MS);
      const expression = `(async () => { const end = (document.documentElement.scrollHeight - innerHeight) * ${preview.scroll}; for (let i = 1; i <= 30; i++) { scrollTo(0, end * i / 30); await new Promise(r => setTimeout(r, 50)); } })()`;
      await cdp.send('Runtime.evaluate', { expression, awaitPromise: true }, sessionId);
    }
    await sleep(preview.settle ?? SETTLE_MS);

    const { data } = await cdp.send('Page.captureScreenshot', { format: 'webp', quality: 82 }, sessionId);
    const bytes = Buffer.from(data, 'base64');
    writeFileSync(join(ROOT, previewImage(preview.file)), bytes);
    console.log(`build-previews: ${previewImage(preview.file)}  ${(bytes.length / 1024).toFixed(1)} KB`);

    await cdp.send('Target.closeTarget', { targetId });
  }
} finally {
  // Asking Chrome to close ends its child processes too; a bare kill leaves them
  // holding the profile, and on Windows the folder then cannot be removed.
  if (ws) {
    const gone = new Promise(resolve => proc.once('exit', resolve));
    rpc(ws).send('Browser.close');
    await Promise.race([gone, sleep(5000)]);
    ws.close();
  }
  proc.kill();
  try {
    rmSync(TMP, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
  } catch (error) {
    // A leftover folder is a nuisance; throwing here would hide the real error.
    console.warn(`build-previews: could not remove ${TMP} (${error.code})`);
  }
}
