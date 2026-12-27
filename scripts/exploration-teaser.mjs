#!/usr/bin/env node
// Films an Exploration design's own page for its popup: the settled first screen, a
// scroll through the best of it, a wipe, and the opening again, so that the last frame is
// the first and the film loops without a cut. Time is stepped by hand (clock, animation
// frames, CSS), so every frame is exact however slow the machine is.
//
//   npm run build && npx vite preview --port 4173 &
//   node scripts/exploration-teaser.mjs speed
//
// Writes src/assets/shots/<slug>.png (the first frame, the tile and the poster) and
// src/assets/explorations/<slug>/teaser.mp4 (encoded by exploration-teaser.swift, so on a
// Mac). CHROME_PATH names another browser than the usual Chrome.
import { spawn, spawnSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';

const FPS = 30;
const VIEW = { width: 1440, height: 960 };
/** The film's size: sharp in the popup, and still light. */
const FILM = { width: 1200, height: 800 };

/**
 * What is filmed: seconds, and where the page is scrolled to by then (its own px); `press`
 * is what is clicked on the way, `slide` a range input drawn from one value to another,
 * `point` where the mouse goes.
 */
const films = {
  speed: {
    wipe: '#ff4b1f',
    scroll: [
      [0, 0],
      [0.8, 0],
      [2.3, 860],
      [3.3, 860],
      [4.4, 1800],
      [5.2, 1800],
      [6.3, 2790],
      [7.1, 2790],
    ],
    opening: 2.9,
  },
  minggu: {
    wipe: '#b0413a',
    scroll: [
      [0, 0],
      [0.7, 0],
      [1.8, 1050],
      [3.6, 1050],
      [4.6, 2050],
      [5.4, 2050],
      [6.6, 3950],
      [9, 3950],
      [9.9, 4900],
      [11.4, 4900],
    ],
    press: [
      [2.2, '.minggu-tear'],
      [7.6, '.minggu-clock button:nth-child(4)'],
    ],
    opening: 3.2,
  },
  afterheat: {
    wipe: '#ff4f1f',
    scroll: [
      [0, 0],
      [0.7, 0],
      [1.7, 870],
      [5.2, 870],
      [6.2, 2800],
      [7.4, 2800],
      [8.6, 6810],
      [10.4, 6810],
      [11.6, 10420],
      [14.9, 10420],
    ],
    press: [
      [8.8, '.heat-services li:nth-child(3) button'],
      [11.7, '.heat-hold'],
    ],
    opening: 2.8,
  },
  clevero: {
    wipe: '#ffc72e',
    scroll: [
      [0, 0],
      [0.7, 0],
      [1.8, 1480],
      [3.6, 1480],
      [4.6, 2745],
      [8, 2745],
      [10.4, 4170],
      [10.8, 4170],
      [11.9, 6560],
      [14.2, 6560],
    ],
    press: [
      [2.5, '.clev-filters button:nth-child(3)'],
      [5.3, '.clev-stages li:nth-child(2) button'],
      [6.7, '.clev-stages li:nth-child(3) button'],
    ],
    opening: 3.4,
  },
  lumen: {
    wipe: '#ade6f6',
    scroll: [
      [0, 0],
      [0.8, 0],
      [1.9, 985],
      [2.7, 985],
      [3.8, 1985],
      [7.2, 1985],
      [8.8, 4950],
      [9.6, 4950],
      [11, 5075],
      [11.5, 5075],
      [12.7, 7500],
      [15.4, 7500],
    ],
    press: [[13, '.lumen-switch']],
    slide: [
      [5, 5.9, '.lumen-range', 2644.1, 2640.7],
      [6, 6.9, '.lumen-range', 2640.7, 2646.6],
    ],
    opening: 3.4,
  },
  redline: {
    wipe: '#d8170e',
    scroll: [
      [0, 0],
      [11.4, 0],
    ],
    press: [
      [0.6, '.red-arrow[data-way="1"]'],
      [3.3, '.red-arrow[data-way="1"]'],
      [6, '.red-arrow[data-way="1"]'],
      [8.7, '.red-arrow[data-way="1"]'],
    ],
    opening: 3.4,
  },
  iris: {
    wipe: '#ffd23c',
    scroll: [
      [0, 0],
      [2.4, 0],
      [3.3, 960],
      [6.1, 960],
      [7, 2160],
      [9.6, 2160],
      [10.5, 3260],
      [13.1, 3260],
      [14, 4300],
      [17.6, 4300],
      [18.5, 5380],
      [19, 5380],
      [20.6, 5890],
    ],
    press: [
      [0.4, '.iris-picks button:nth-child(2)'],
      [4.7, '.iris-stop:nth-of-type(4)'],
      [11.4, '.iris-moon:nth-of-type(6)'],
      [15.1, '.iris-plans label:nth-child(1)'],
      [16.4, '.iris-plans label:nth-child(3)'],
    ],
    point: [
      [7.8, 1120, 300],
      [8.5, 330, 560],
      [9, 1010, 700],
    ],
    opening: 2.6,
  },
  nefton: {
    wipe: '#ff9f0a',
    scroll: [
      [0, 0],
      [0.7, 0],
      [1.6, 920],
      [3.6, 920],
      [4.5, 1950],
      [7.9, 1950],
      [8.8, 3130],
      [10.7, 3130],
      [11.6, 4190],
      [13.4, 4190],
      [14.3, 5190],
      [16.1, 5190],
      [17.1, 6340],
      [18.8, 6340],
    ],
    press: [
      [1.9, '.nef-trending li:nth-child(5) button'],
      [2.7, '.nef-trending li:nth-child(2) button'],
      [7.1, '.nef-reel:nth-of-type(2) [data-way="1"]'],
      [9.3, '.nef-room form button'],
    ],
    point: [
      [14.6, 80, 800],
      [15.1, 1380, 160],
      [15.6, 720, 900],
    ],
    opening: 2.5,
  },
};

const slug = process.argv[2];
const film = films[slug];
if (!film) throw new Error(`usage: exploration-teaser.mjs <${Object.keys(films).join('|')}>`);
const root = new URL('..', import.meta.url).pathname;
const url = `${process.env.SITE ?? 'http://localhost:4173'}/exploration/${slug}`;
const chrome =
  process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const work = mkdtempSync(join(tmpdir(), 'teaser-'));

/* ── A browser, spoken to directly ─────────────────────────────────────── */

/** Opens a browser of its own on the page, runs `part` in it and returns its frames. */
async function record(part) {
  const browser = spawn(
    chrome,
    [
      '--headless=new',
      '--remote-debugging-port=0',
      '--no-first-run',
      '--hide-scrollbars',
      `--user-data-dir=${mkdtempSync(join(work, 'profile-'))}`,
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] },
  );
  const address = await new Promise((resolve, reject) => {
    let said = '';
    browser.stderr.on('data', (data) => {
      said += data;
      const found = said.match(/ws:\/\/\S+/);
      if (found) resolve(found[0]);
    });
    setTimeout(() => reject(new Error(`Chrome did not start:\n${said}`)), 15_000).unref();
  });
  const socket = new WebSocket(address);
  await new Promise((resolve) => (socket.onopen = resolve));
  let count = 0;
  const waiting = new Map();
  socket.onmessage = ({ data }) => {
    const { id, result, error } = JSON.parse(data);
    if (!id) return;
    const { resolve, reject } = waiting.get(id);
    waiting.delete(id);
    if (error) reject(new Error(error.message));
    else resolve(result);
  };
  let sessionId;
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      waiting.set(++count, { resolve, reject });
      socket.send(JSON.stringify({ id: count, method, params, sessionId }));
    });
  const run = async (expression) => {
    const { result, exceptionDetails } = await send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description);
    return result.value;
  };
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  ({ sessionId } = await send('Target.attachToTarget', { targetId, flatten: true }));
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    ...VIEW,
    deviceScaleFactor: 1,
    mobile: false,
  });

  /* ── Time by hand ──────────────────────────────────────────────────────── */

  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: `(() => {
    const real = window.requestAnimationFrame.bind(window);
    let now = 0, id = 0;
    let queue = new Map();
    performance.now = () => now;
    window.requestAnimationFrame = (f) => (queue.set(++id, f), id);
    window.cancelAnimationFrame = (n) => queue.delete(n);
    // Nothing of the page's own accord: it would come by the real clock.
    window.setInterval = () => 0;
    const settle = () => new Promise((done) => real(() => real(done)));
    const born = new Map();
    const css = () => {
      for (const a of document.getAnimations()) {
        // What follows the scroll keeps its own time.
        if (a.timeline !== document.timeline) continue;
        if (!born.has(a)) { born.set(a, now); a.pause(); }
        const at = now - born.get(a);
        if (at >= a.effect.getComputedTiming().endTime) a.finish(); else a.currentTime = at;
      }
    };
    window.__film = {
      settle,
      // Scrolls, lets what came into view be seen, then moves everything on.
      async step(ms, y) {
        if (y !== null) window.scrollTo({ top: y, behavior: 'instant' });
        await settle();
        now += ms;
        const run = queue; queue = new Map();
        run.forEach((f) => f(now));
        css();
        await settle();
      },
      async loaded() {
        // What the script presses is not outlined, as what a mouse presses is not.
        const plain = document.createElement('style');
        plain.textContent = ':focus-visible, :has(> :focus-visible) { outline: none !important }';
        document.head.append(plain);
        for (const img of document.images) img.loading = 'eager';
        await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
        await document.fonts.ready;
      },
      wipe(color, from, to) {
        let sheet = document.getElementById('film-wipe');
        if (!sheet) {
          sheet = document.createElement('div');
          sheet.id = 'film-wipe';
          document.body.append(sheet);
        }
        const [a, b] = [from * 130 - 15, to * 130 - 15];
        sheet.style.cssText = 'position:fixed;inset:0;z-index:99;background:' + color +
          ';clip-path:polygon(' + (a + 6) + '% 0,' + (b + 6) + '% 0,' + (b - 6) + '% 100%,' + (a - 6) + '% 100%)';
      },
    };
  })()`,
  });

  const frames = [];
  const shoot = async () => {
    const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 95 });
    frames.push(Buffer.from(data, 'base64'));
  };
  const step = (y = null) => run(`__film.step(${1000 / FPS}, ${y})`);
  const open = async () => {
    await send('Page.navigate', { url });
    for (let i = 0; i < 400; i++) {
      const ready = await run(`!!document.querySelector('[data-ready]')`).catch(() => false);
      if (ready) break;
      await new Promise((resolve) => setTimeout(resolve, 25));
    }
    await run('__film.loaded()');
  };
  const cover = (from, to) => run(`__film.wipe(${JSON.stringify(film.wipe)}, ${from}, ${to})`);
  const press = (selector) => run(`document.querySelector(${JSON.stringify(selector)}).click()`);
  // As React hears a hand on it: the value set past its own watch, then the event.
  const slide = (selector, value) =>
    run(`{
      const input = document.querySelector(${JSON.stringify(selector)});
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, ${value});
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }`);
  const point = (x, y) =>
    run(`window.dispatchEvent(new PointerEvent('pointermove', { clientX: ${x}, clientY: ${y} }))`);
  await open();
  await part({ step, shoot, cover, press, slide, point, send });
  browser.kill('SIGKILL');
  return frames;
}

/* ── The film: its two halves, filmed at the same time ─────────────────── */

const WIPE = 0.4;
const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10);
let poster;

const tour = async ({ step, shoot, cover, press, slide, point, send }) => {
  for (let i = 0; i < film.opening * FPS; i++) await step();
  await shoot();
  poster = await send('Page.captureScreenshot', { format: 'png' });
  const end = film.scroll.at(-1)[0];
  for (let i = 1; i <= end * FPS; i++) {
    const t = i / FPS;
    const next = film.scroll.findIndex(([at]) => at >= t);
    const pressed = film.press?.find(([at]) => at > t - 1 / FPS && at <= t);
    if (pressed) await press(pressed[1]);
    const pointed = film.point?.find(([at]) => at > t - 1 / FPS && at <= t);
    if (pointed) await point(pointed[1], pointed[2]);
    const slid = film.slide?.find(([from, to]) => t > from && t <= to + 1 / FPS);
    if (slid) {
      const [from, to, selector, a, b] = slid;
      await slide(selector, a + (b - a) * smooth(Math.min(1, (t - from) / (to - from))));
    }
    const [[t0, y0], [t1, y1]] = [film.scroll[next - 1], film.scroll[next]];
    await step(y0 + (y1 - y0) * smooth((t - t0) / (t1 - t0)));
    if (t > end - WIPE) await cover(0, smooth((t - end + WIPE) / WIPE));
    await shoot();
  }
};
const again = async ({ step, shoot, cover }) => {
  for (let i = 1; i < film.opening * FPS; i++) {
    await step();
    await cover(smooth(Math.min(1, i / FPS / WIPE)), 1);
    await shoot();
  }
};
const frames = (await Promise.all([record(tour), record(again)])).flat();

const names = frames.map((_, i) => join(work, `${String(i).padStart(4, '0')}.jpg`));
frames.forEach((frame, i) => writeFileSync(names[i], frame));
await sharp(Buffer.from(poster.data, 'base64'))
  .png({ compressionLevel: 9 })
  .toFile(`${root}src/assets/shots/${slug}.png`);
const encoded = spawnSync(
  'swift',
  [
    `${root}scripts/exploration-teaser.swift`,
    join(work, 'teaser.mp4'),
    ...[FILM.width, FILM.height, FPS].map(String),
    ...names,
  ],
  { stdio: 'inherit' },
);
// Encoded elsewhere and copied in: the encoder leaves half-made files beside its own.
if (encoded.status === 0)
  copyFileSync(join(work, 'teaser.mp4'), `${root}src/assets/explorations/${slug}/teaser.mp4`);
rmSync(work, { recursive: true, force: true, maxRetries: 5 });
console.log(`${frames.length} frames, ${(frames.length / FPS).toFixed(1)} s`);
process.exit(encoded.status ?? 1);
