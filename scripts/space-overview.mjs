#!/usr/bin/env node
/**
 * Photographs the home page's solar system into the stills shown when a
 * browser cannot draw it (no WebGL): src/assets/space/overview.webp and, for
 * screens held upright, overview-tall.webp. Rerun it whenever the arrival view
 * changes, with the dev server running and Playwright at hand. It also takes
 * what the Works page stands on: the bare sky (works/sky.webp) and the planets
 * that stand in for works still being written (works/<planet>.webp).
 *
 *
 *   PLAYWRIGHT=/path/to/node_modules/playwright-core node scripts/space-overview.mjs
 */
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT ?? 'playwright-core');
const url = process.env.URL ?? 'http://localhost:5173/';
const out = path.resolve('src/assets/space');

const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu'] });
for (const [name, width, height] of [
  ['overview', 1200, 750],
  ['overview-tall', 500, 1000],
]) {
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: 2,
    // Straight to the arrival, standing still.
    reducedMotion: 'reduce',
  });
  await page.goto(url);
  await page.getByRole('button', { name: 'Earth', exact: true }).waitFor();
  await page.addStyleTag({
    content: 'header, nav, .space-hello, [role="group"] { visibility: hidden !important }',
  });
  await page.waitForTimeout(4000);
  const shot = await page.screenshot();
  const info = await sharp(shot)
    .webp({ quality: 84 })
    .toFile(path.join(out, `${name}.webp`));
  console.log(name, info.width, info.height, info.size);
  await page.close();
}

const hidden = {
  content: 'header, nav, .space-hello, .space-intro, main > div { visibility: hidden !important }',
};
await mkdir(path.join(out, 'works'), { recursive: true });

// The bare sky: the same scene with everything but the stars taken out.
{
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1.5,
    reducedMotion: 'reduce',
  });
  await page.route(/universe\/scene\.ts/, async (route) => {
    const response = await route.fetch();
    const source = await response.text();
    const bare =
      'scene.children.forEach((o) => { if (!backdrop.includes(o) && o !== camera) o.visible = false; });';
    const body = source.replace('composer.render(delta)', `${bare} composer.render(delta)`);
    if (body === source) throw new Error('scene.ts no longer draws with composer.render(delta)');
    await route.fulfill({ response, body });
  });
  await page.goto(url);
  await page.getByRole('button', { name: 'Earth', exact: true }).waitFor();
  await page.addStyleTag(hidden);
  await page.waitForTimeout(4000);
  const info = await sharp(await page.screenshot())
    .webp({ quality: 84 })
    .toFile(path.join(out, 'works/sky.webp'));
  console.log('works/sky', info.width, info.height, info.size);
  await page.close();
}

{
  const page = await browser.newPage({
    viewport: { width: 1200, height: 800 },
    deviceScaleFactor: 1.5,
    reducedMotion: 'reduce',
  });
  await page.goto(url);
  await page.getByRole('button', { name: 'Earth', exact: true }).waitFor();
  await page.waitForFunction(() => window.__universe);
  await page.addStyleTag(hidden);
  for (const planet of ['mars', 'jupiter', 'saturn', 'neptune']) {
    await page.evaluate((id) => window.__universe.flyTo(id), planet);
    await page.waitForTimeout(3000);
    const shot = await page.screenshot({ clip: { x: 408, y: 144, width: 720, height: 480 } });
    const info = await sharp(shot)
      .webp({ quality: 80 })
      .toFile(path.join(out, `works/${planet}.webp`));
    console.log(`works/${planet}`, info.width, info.height, info.size);
  }
  await page.close();
}
await browser.close();
