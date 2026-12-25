#!/usr/bin/env node
// Takes the names of Redline's five cars apart, so that each letter can come up out of the
// floor by itself: source/name-<car>.webp (the whole word, as it was made) becomes a sheet of
// letters side by side, and a sheet of the same letters upside down, blurred and fading, as
// the floor shows them.
//
//   node scripts/redline-letters.mjs
//
// Writes letters-<car>.webp and floor-<car>.webp in src/assets/explorations/redline/, and
// src/components/exploration/redline/letters.ts, which says where each letter stands.
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';

const folder = new URL('../src/assets/explorations/redline/', import.meta.url).pathname;
/** Letters that touch, and between which columns the cut has to be found. */
const cuts = {
  mazda3: [
    [380, 500],
    [640, 800],
  ],
  rs5: [],
  urus: [],
  gt3rs: [[290, 430]],
  supra: [],
};
/** Clear room round each letter in its sheet, px: the blur needs it. */
const PAD = 12;
/** The floor's sheet is this much smaller, and this much blurred, px. */
const SMALL = 0.45;
const BLUR = 2.2;

/** The way from top to bottom through the least paint: the column of the cut in each row. */
function cut(alpha, W, H, [from, to]) {
  const wide = to - from;
  const cost = new Float32Array(wide * H);
  const came = new Int8Array(wide * H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < wide; x++) {
      const here = alpha[y * W + from + x] + 1;
      if (!y) cost[x] = here;
      else {
        let best = Infinity;
        for (let d = -2; d <= 2; d++) {
          if (x + d < 0 || x + d >= wide) continue;
          const before = cost[(y - 1) * wide + x + d] + Math.abs(d) * 0.2;
          if (before < best) [best, came[y * wide + x]] = [before, d];
        }
        cost[y * wide + x] = best + here;
      }
    }
  const path = new Int32Array(H);
  let x = 0;
  for (let i = 1; i < wide; i++) if (cost[(H - 1) * wide + i] < cost[(H - 1) * wide + x]) x = i;
  for (let y = H - 1; y >= 0; y--) {
    path[y] = from + x;
    x += came[y * wide + x];
  }
  return path;
}

const words = {};
for (const [car, between] of Object.entries(cuts)) {
  const { data, info } = await sharp(`${folder}source/name-${car}.webp`)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const alpha = Float32Array.from({ length: W * H }, (_, i) => data[i * 4 + 3]);
  const paths = between.map((range) => cut(alpha, W, H, range));
  const wall = (x, y) => paths.some((path) => path[y] === x || path[Math.max(0, y - 1)] === x);

  // Every letter one patch of paint; the soft edge goes to the patch beside it.
  const label = new Int32Array(W * H);
  const found = [];
  for (let start = 0; start < W * H; start++) {
    if (label[start] || alpha[start] < 70 || wall(start % W, (start / W) | 0)) continue;
    const id = found.length + 1;
    const stack = [start];
    label[start] = id;
    const patch = { id, area: 0, x0: W, x1: 0 };
    while (stack.length) {
      const at = stack.pop();
      const [x, y] = [at % W, (at / W) | 0];
      patch.area++;
      patch.x0 = Math.min(patch.x0, x);
      patch.x1 = Math.max(patch.x1, x);
      for (const [nx, ny] of [
        [x - 1, y],
        [x + 1, y],
        [x, y - 1],
        [x, y + 1],
      ]) {
        const next = ny * W + nx;
        if (nx < 0 || nx >= W || ny < 0 || ny >= H || label[next]) continue;
        if (alpha[next] < 70 || wall(nx, ny)) continue;
        label[next] = id;
        stack.push(next);
      }
    }
    found.push(patch);
  }
  let edge = [...label.keys()].filter((i) => label[i]);
  while (edge.length) {
    const next = [];
    for (const at of edge)
      for (const to of [at - 1, at + 1, at - W, at + W])
        if (to >= 0 && to < W * H && !label[to] && alpha[to]) {
          label[to] = label[at];
          next.push(to);
        }
    edge = next;
  }

  const letters = found.filter(({ area }) => area > 5000).sort((a, b) => a.x0 - b.x0);
  const cells = letters.map(({ x0, x1 }) => ({ x: x0 - PAD, wide: x1 - x0 + 1 + PAD * 2 }));
  const long = cells.reduce((sum, { wide }) => sum + wide, 0);
  const sheet = Buffer.alloc(long * H * 4);
  let left = 0;
  cells.forEach(({ x, wide }, i) => {
    for (let y = 0; y < H; y++)
      for (let c = 0; c < wide; c++) {
        const from = y * W + x + c;
        if (x + c < 0 || x + c >= W || label[from] !== letters[i].id) continue;
        data.copy(sheet, (y * long + left + c) * 4, from * 4, from * 4 + 4);
      }
    left += wide;
  });
  const raw = { width: long, height: H, channels: 4 };
  await sharp(sheet, { raw })
    .webp({ quality: 82, alphaQuality: 92 })
    .toFile(`${folder}letters-${car}.webp`);

  // On the floor: colour and alpha blurred apart, or the clear ground would darken the edge.
  const tall = Math.round(H * SMALL);
  const flipped = await sharp(sheet, { raw })
    .flip()
    .resize(Math.round(long * SMALL), tall, { fit: 'fill' })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w } = flipped.info;
  // The letters go on above the edge of the floor, so that the blur does not fade it.
  const up = 8;
  const h = tall + up;
  const paint = Buffer.alloc(w * h * 3);
  const clear = Buffer.alloc(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const from = (Math.abs(y - up) * w + x) * 4;
      const a = flipped.data[from + 3];
      for (let c = 0; c < 3; c++) paint[(y * w + x) * 3 + c] = (flipped.data[from + c] * a) / 255;
      clear[y * w + x] = a;
    }
  const soft = (input, channels) =>
    sharp(input, { raw: { width: w, height: h, channels } })
      .blur(BLUR)
      .toColourspace(channels === 1 ? 'b-w' : 'srgb')
      .raw()
      .toBuffer();
  const [colour, shape] = await Promise.all([soft(paint, 3), soft(clear, 1)]);
  const floor = Buffer.alloc(w * tall * 4);
  for (let y = 0; y < tall; y++)
    for (let x = 0; x < w; x++) {
      const [from, to] = [(y + up) * w + x, (y * w + x) * 4];
      const a = shape[from];
      if (!a) continue;
      for (let c = 0; c < 3; c++) floor[to + c] = Math.min(255, (colour[from * 3 + c] * 255) / a);
      floor[to + 3] = a * 0.55 * Math.max(0, 1 - y / (tall * 0.95));
    }
  await sharp(floor, { raw: { width: w, height: tall, channels: 4 } })
    .webp({ quality: 80, alphaQuality: 85 })
    .toFile(`${folder}floor-${car}.webp`);
  words[car] = { width: W, height: H, cells: cells.map(({ x, wide }) => [x, wide]) };
  console.log(car, cells.length);
}

writeFileSync(
  new URL('../src/components/exploration/redline/letters.ts', import.meta.url),
  `import type { CarKey } from './wheels';

/**
 * Written by scripts/redline-letters.mjs: how large the picture of each name was, and where
 * each of its letters stands in it and how wide it is, px. The sheets hold them side by side.
 */
export const words: Record<
  CarKey,
  { width: number; height: number; cells: readonly (readonly [x: number, wide: number])[] }
> = ${JSON.stringify(words)};
`,
);
