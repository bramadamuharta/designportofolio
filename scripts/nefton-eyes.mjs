#!/usr/bin/env node
// Takes the pupils and the lights out of the tarsier's eyes, for the page where they follow
// the visitor (/exploration/nefton): the page draws them itself, over this picture. What was
// under them is made from the iris round about, folded inwards along its own rays.
//
//   node scripts/nefton-eyes.mjs
//
// Reads src/assets/explorations/nefton/tarsier.webp, writes eyes.webp beside it: the part
// of the face from (39, 402), 946 by 356 of its 1024 by 1536, twice as large.
import sharp from 'sharp';

const folder = new URL('../src/assets/explorations/nefton/', import.meta.url).pathname;
const PART = { left: 39, top: 402, width: 946, height: 356 };
/** The pupil, and the round lights in and above it. */
const eyes = [
  {
    x: 338,
    y: 573.5,
    lights: [
      [364.5, 522, 22],
      [350, 545.5, 11],
    ],
  },
  {
    x: 687,
    y: 573.5,
    lights: [
      [700.5, 519.5, 22],
      [692, 545.5, 11],
    ],
  },
];
const PUPIL = [46, 55];
const REACH = 97;
const SOFT = 7;

const { data, info } = await sharp(`${folder}tarsier.webp`)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
const from = Buffer.from(data);
const at = (x, y, c) => {
  const [x0, y0] = [Math.floor(x), Math.floor(y)];
  const [fx, fy] = [x - x0, y - y0];
  const p = (i, j) => from[((y0 + j) * info.width + x0 + i) * 4 + c];
  return (p(0, 0) * (1 - fx) + p(1, 0) * fx) * (1 - fy) + (p(0, 1) * (1 - fx) + p(1, 1) * fx) * fy;
};

/** How far out, along one ray from the pupil's middle, there is something to take away. */
const edge = ({ x, y, lights }, cos, sin) => {
  let far = 1 / Math.hypot(cos / PUPIL[0], sin / PUPIL[1]);
  for (const [lx, ly, r] of lights) {
    const along = (lx - x) * cos + (ly - y) * sin;
    const beside = Math.abs((lx - x) * sin - (ly - y) * cos);
    if (along > 0 && beside < r) far = Math.max(far, along + Math.sqrt(r * r - beside * beside));
  }
  return far;
};

for (const eye of eyes) {
  // Smoothed round the circle, so that no ray ends beside a much longer one.
  const rays = 720;
  const raw = Array.from({ length: rays }, (_, i) => {
    const a = (i / rays) * 2 * Math.PI;
    return edge(eye, Math.cos(a), Math.sin(a));
  });
  const wide = 34;
  const far = raw.map((own, i) => {
    let sum = 0;
    for (let k = -wide; k <= wide; k++) sum += raw[(i + k + rays) % rays];
    return Math.max(own, sum / (2 * wide + 1));
  });
  for (let y = Math.floor(eye.y - REACH); y < eye.y + REACH; y++)
    for (let x = Math.floor(eye.x - REACH); x < eye.x + REACH; x++) {
      const [dx, dy] = [x - eye.x, y - eye.y];
      const r = Math.hypot(dx, dy) || 0.001;
      const turn = ((Math.atan2(dy, dx) / (2 * Math.PI) + 1) * rays) % rays;
      const i = Math.floor(turn);
      const end = far[i] + (far[(i + 1) % rays] - far[i]) * (turn - i);
      if (r > end + SOFT) continue;
      const take = end + SOFT + (REACH - end - SOFT) * (1 - r / (end + SOFT));
      const kept = Math.min(1, Math.max(0, (r - end) / SOFT));
      const deep = 0.72 + 0.28 * Math.min(1, r / 60);
      for (let c = 0; c < 3; c++) {
        const iris = at(eye.x + (dx / r) * take, eye.y + (dy / r) * take, c) * deep;
        const o = (y * info.width + x) * 4 + c;
        data[o] = from[o] * kept + iris * (1 - kept);
      }
    }
}

const { width, height } = PART;
await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
  .extract(PART)
  .resize(width * 2, height * 2, { kernel: 'lanczos3' })
  .sharpen({ sigma: 1.4, m1: 0.6, m2: 1.6 })
  .webp({ quality: 88, alphaQuality: 90, effort: 6 })
  .toFile(`${folder}eyes.webp`);
