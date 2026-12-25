#!/usr/bin/env node
// Lays the rims of Redline's five cars flat, so that the page can turn them: each rim is an
// ellipse in the car's picture (src/components/exploration/redline/wheels.ts) and becomes a
// round disc. Beside it goes the same disc as it looks when it turns fast. A brake caliper
// does not turn with its wheel, so its colour is taken out of the discs.
//
//   node scripts/redline-wheels.mjs
//
// Writes src/assets/explorations/redline/wheels-<car>.webp: rear and front from left to
// right, the disc above, the turning one under it.
import sharp from 'sharp';
import { pictures } from '../src/components/exploration/redline/wheels.ts';

const folder = new URL('../src/assets/explorations/redline/', import.meta.url).pathname;
const SIZE = 280;
/** Turns averaged into the turning disc. */
const TURNS = 72;

/** A point of a raw RGBA picture between its pixels. */
function sample({ data, width, height }, x, y, into) {
  const [cx, cy] = [Math.min(width - 2, Math.max(0, x)), Math.min(height - 2, Math.max(0, y))];
  const [x0, y0] = [Math.floor(cx), Math.floor(cy)];
  const [fx, fy] = [cx - x0, cy - y0];
  for (let c = 0; c < 3; c++) {
    const at = (dx, dy) => data[((y0 + dy) * width + x0 + dx) * 4 + c];
    into[c] =
      (at(0, 0) * (1 - fx) + at(1, 0) * fx) * (1 - fy) + (at(0, 1) * (1 - fx) + at(1, 1) * fx) * fy;
  }
}

function lay(picture, [cx, cy, rx, ry, lean]) {
  const disc = Buffer.alloc(SIZE * SIZE * 4);
  const [cos, sin] = [Math.cos((lean * Math.PI) / 180), Math.sin((lean * Math.PI) / 180)];
  const rgb = [0, 0, 0];
  for (let j = 0; j < SIZE; j++)
    for (let i = 0; i < SIZE; i++) {
      const [u, v] = [((i + 0.5) / SIZE) * 2 - 1, ((j + 0.5) / SIZE) * 2 - 1];
      sample(picture, cx + u * rx * cos - v * ry * sin, cy + u * rx * sin + v * ry * cos, rgb);
      const [low, high] = [Math.min(...rgb), Math.max(...rgb)];
      if (high > 50 && high - low > high * 0.35) rgb.fill(low * 0.6 + 14);
      const edge = Math.min(1, Math.max(0, (1 - Math.hypot(u, v)) / 0.05));
      const at = (j * SIZE + i) * 4;
      for (let c = 0; c < 3; c++) disc[at + c] = rgb[c];
      disc[at + 3] = edge * 255;
    }
  return disc;
}

/** The disc as the eye has it while it turns: the mean of it all the way round. */
function spin(disc) {
  const flat = { data: disc, width: SIZE, height: SIZE };
  const out = Buffer.from(disc);
  const rgb = [0, 0, 0];
  const half = SIZE / 2;
  for (let j = 0; j < SIZE; j++)
    for (let i = 0; i < SIZE; i++) {
      const [x, y] = [i + 0.5 - half, j + 0.5 - half];
      const sum = [0, 0, 0];
      for (let n = 0; n < TURNS; n++) {
        const a = (n / TURNS) * Math.PI * 2;
        const [cos, sin] = [Math.cos(a), Math.sin(a)];
        sample(flat, x * cos - y * sin + half - 0.5, x * sin + y * cos + half - 0.5, rgb);
        for (let c = 0; c < 3; c++) sum[c] += rgb[c];
      }
      for (let c = 0; c < 3; c++) out[(j * SIZE + i) * 4 + c] = sum[c] / TURNS;
    }
  return out;
}

for (const [key, { rims }] of Object.entries(pictures)) {
  const { data, info } = await sharp(`${folder}car-${key}.webp`)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const raw = { width: SIZE, height: SIZE, channels: 4 };
  const parts = rims.flatMap((rim, i) => {
    const disc = lay({ data, ...info }, rim);
    return [
      { input: disc, raw, left: i * SIZE, top: 0 },
      { input: spin(disc), raw, left: i * SIZE, top: SIZE },
    ];
  });
  await sharp({ create: { ...raw, width: SIZE * 2, height: SIZE * 2, background: '#0000' } })
    .composite(parts)
    .webp({ quality: 86, alphaQuality: 90 })
    .toFile(`${folder}wheels-${key}.webp`);
}
