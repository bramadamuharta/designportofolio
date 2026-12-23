/*
 * Takes the sky out of Brama's photograph at Kawah Putih, for the first screen
 * of About: the universe behind the page shows in its place, and his name can
 * rise from behind the ridge. The ground, the trees and Brama are left as they
 * are, only dimmed toward the edges, where the picture melts into the dark.
 * Everything is worked out here so that the browser has no mask to draw.
 *
 *   node scripts/about-portrait.mjs
 */
import sharp from 'sharp';

const FROM = 'src/assets/images/brama-kawah-putih.webp';
const TO = 'src/assets/images/brama-crater.webp';

/** The ridge against the sky, left to right, in shares of the width and height. */
const RIDGE = [
  [0, 0.243],
  [0.055, 0.233],
  [0.164, 0.223],
  [0.227, 0.235],
  [0.309, 0.257],
  [0.427, 0.275],
  [0.527, 0.285],
  [0.636, 0.289],
  [0.691, 0.284],
  [0.755, 0.279],
  [0.818, 0.279],
  [0.909, 0.283],
  [1, 0.297],
];
/** Below the ridge by this share of the height, nothing is sky any more. */
const ROOM = 0.014;

const smooth = (from, to, x) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
const ridgeAt = (u) => {
  const i = Math.max(
    1,
    RIDGE.findIndex(([x]) => x >= u),
  );
  const [[x0, y0], [x1, y1]] = [RIDGE[i - 1], RIDGE[i]];
  return y0 + ((y1 - y0) * (u - x0)) / (x1 - x0);
};

const { data, info } = await sharp(FROM).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height } = info;

for (let y = 0; y < height; y++) {
  const v = y / height;
  for (let x = 0; x < width; x++) {
    const u = x / width;
    const at = (y * width + x) * 4;
    let [r, g, b] = [data[at], data[at + 1], data[at + 2]];
    const light = 0.3 * r + 0.59 * g + 0.11 * b;
    const ridge = ridgeAt(u);

    // Sky is blue, or bright: the bark of the bare trees is neither.
    const blue = smooth(16, 44, b - r);
    const bright = smooth(150, 176, light) * smooth(-14, 0, b - r);
    const above = 1 - smooth(ridge - 0.002, ridge + ROOM, v);
    const solid = 1 - Math.max(blue, bright) * above;

    // What is left of the sky's blue on the edges of the branches goes grey.
    if (v < ridge + ROOM) b = Math.min(b, (r + g) / 2 + 6);

    // The hills stand in the dark; the ground keeps its daylight, as on the Moon.
    // The bare branches reach up out of it and catch the light again.
    const hill = 0.5 + 0.5 * smooth(ridge, 0.52, v);
    const dusk = hill + (0.95 - hill) * above;
    const grey = 0.3 * r + 0.59 * g + 0.11 * b;
    const calm = 0.18 + 0.3 * (1 - smooth(ridge, 0.5, v));

    // The light falls off sideways like a lamp's, not like a frame: wider on
    // the ground than on the hills, and round at the foot. What it leaves dark
    // is still there, so the name behind the branches does not shine through.
    const reach = 0.24 + 0.12 * smooth(0.5, 0.95, v);
    const lit = smooth(0, reach, u) ** 1.4 * (1 - smooth(0.8, 1, u)) ** 1.2;
    const side = smooth(0, 0.1, u) * (1 - smooth(0.92, 1, u));
    const foot = 1 - smooth(0.76, 0.99, v + 0.32 * (u - 0.52) ** 2);
    const tone = (c) => Math.min(255, (c + (grey - c) * calm) * dusk * lit * 1.1);
    data[at] = tone(r);
    data[at + 1] = tone(g);
    data[at + 2] = tone(b);
    data[at + 3] = 255 * solid ** 1.5 * side * foot;
  }
}

console.log(
  await sharp(data, { raw: { width, height, channels: 4 } })
    .webp({ quality: 88, alphaQuality: 92 })
    .toFile(TO),
);
