/*
 * Makes the pictures of a card on the Works page ahead of time, so that the
 * browser only has to move them: no blur, mask or filter is left for it to
 * work out while the deck scrolls.
 *
 *   node scripts/work-pictures.mjs device <still.png> <output.webp> <corner, share of the width>
 *     The films in the case studies show a phone or a tablet on plain white:
 *     trims a still to the device and rounds its corners.
 *
 *   node scripts/work-pictures.mjs cover <cover> <output name> [foot, share of the height]
 *     From a brand's cover: its artwork melting out at the edges (-art, cut
 *     off at the foot when that is given), its colours alone (-glow), and the
 *     same colours thinning out to the left, for the glass beside it (-spill).
 */
import sharp from 'sharp';

const [what, ...args] = process.argv.slice(2);
if (what === 'device') await device(...args);
else await cover(...args);

async function cover(source, name, foot = '1') {
  const [width, height] = [1024, 672];
  const smooth = (from, to, x) => {
    const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
    return t * t * (3 - 2 * t);
  };
  const { data } = await sharp(source)
    .resize(width, height, { fit: 'cover' })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  // The ground of the cover, worked out from its corners, which hold no artwork.
  const corner = (x, y) => [0, 1, 2].map((c) => data[(y * width + x) * 4 + c]);
  const inset = 6;
  const corners = [
    corner(inset, inset),
    corner(width - inset, inset),
    corner(inset, height - inset),
    corner(width - inset, height - inset),
  ];
  const ground = (u, v, c) =>
    (corners[0][c] * (1 - u) + corners[1][c] * u) * (1 - v) +
    (corners[2][c] * (1 - u) + corners[3][c] * u) * v;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const away = Math.hypot((x / width) * 2 - 1, (y / height) * 2 - 1);
      const cut = 1 - smooth(Number(foot) - 0.03, Number(foot), y / height);
      data[(y * width + x) * 4 + 3] = 255 * (1 - smooth(0.62, 0.98, away)) * cut;
    }
  }
  const raw = { raw: { width, height, channels: 4 } };
  const art = sharp(data, raw).webp({ quality: 84, alphaQuality: 90 });
  console.log(await art.toFile(`${name}-art.webp`));

  const [w, h] = [320, 210];
  for (const spill of [false, true]) {
    const pixels = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        for (let c = 0; c < 3; c++) {
          // A pinch of noise keeps the slope from showing steps.
          pixels[(y * w + x) * 4 + c] = ground(x / w, y / h, c) + Math.random() - 0.5;
        }
        pixels[(y * w + x) * 4 + 3] = spill ? 255 * 0.5 * smooth(0.06, 0.8, x / w) : 255;
      }
    }
    const picture = sharp(pixels, { raw: { width: w, height: h, channels: 4 } });
    console.log(
      await picture.webp({ quality: 92 }).toFile(`${name}-${spill ? 'spill' : 'glow'}.webp`),
    );
  }
}

async function device(still, output, corner) {
  const { data, info } = await sharp(still)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  /** Whether a row or column holds enough of the device, not just a side button. */
  const dark = (x, y) => {
    const i = (y * info.width + x) * info.channels;
    return data[i] + data[i + 1] + data[i + 2] < 3 * 232;
  };
  const share = (length, at) => {
    let hits = 0;
    for (let i = 0; i < length; i++) if (at(i)) hits++;
    return hits / length;
  };
  const column = (x) => share(info.height, (y) => dark(x, y)) > 0.3;
  const row = (y) => share(info.width, (x) => dark(x, y)) > 0.2;
  const span = (length, holds) => {
    let from = 0;
    let to = length - 1;
    while (!holds(from)) from++;
    while (!holds(to)) to--;
    return [from, to - from + 1];
  };
  const [left, width] = span(info.width, column);
  const [top, height] = span(info.height, row);

  const radius = Number(corner) * width;
  const mask = Buffer.from(
    `<svg width="${width}" height="${height}"><rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="${radius}" /></svg>`,
  );
  const cut = await sharp(still)
    .extract({ left, top, width, height })
    .ensureAlpha()
    .composite([{ input: mask, blend: 'dest-in' }])
    .webp({ quality: 86, alphaQuality: 90 })
    .toFile(output);
  console.log(output, cut.width, cut.height, cut.size);
}
