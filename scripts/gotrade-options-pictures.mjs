/*
 * Makes the pictures of the Gotrade Options Trading case study from Brama's own
 * screens, exported from Figma at 3x into `source`:
 *
 *   node scripts/gotrade-options-pictures.mjs
 *
 * As in Account Approval, the app is set in a typeface the site may not serve,
 * so its phone shows pictures. Then the Works card's glass, from its artwork:
 *
 *   node scripts/work-pictures.mjs cover src/assets/images/work-gotrade-options.png src/assets/works/gotrade-options
 */
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';
import { brandArt, coverOf, HEIGHT, inPhone, SCALE, WIDTH } from './gotrade-parts.mjs';

const folder = 'src/assets/case-studies/gotrade-options-trading';
const webp = { quality: 86, smartSubsample: true };
await mkdir(`${folder}/app`, { recursive: true });

/** A part of a screen, in the app's own points. */
async function part(name, [left, top, width, height]) {
  const picture = sharp(`${folder}/source/${name}.png`).flatten({ background: 'white' });
  const { width: across } = await picture.metadata();
  if (across !== WIDTH * SCALE)
    throw new Error(`${name}.png is ${across} wide, not ${WIDTH * SCALE}`);
  const box = { left, top, width, height };
  for (const side in box) box[side] *= SCALE;
  return picture.extract(box).png().toBuffer();
}
const top = (name) => part(name, [0, 0, WIDTH, HEIGHT]);
const save = async (picture, file) => {
  const { width, height, size } = await picture.toFile(file);
  console.log(file, width, height, `${Math.round(size / 1024)} kB`);
};

// Whole at 3x: the pieces being read come forward, larger than they stand on the screen.
for (const name of ['basic', 'advanced'])
  await save(sharp(await top(name)).webp(webp), `${folder}/app/${name}.webp`);
// The two ways through an order: `list` and `multi` are longer than the screen, to be scrolled.
const tall = { list: 1000, multi: 1171 };
// The list ends in blank paper and the bar of the phone, which stood in the middle of it.
const ending = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH * SCALE}" height="${82 * SCALE}"><rect width="100%" height="100%" fill="#fff"/><rect x="${120 * SCALE}" y="${69 * SCALE}" width="${135 * SCALE}" height="${5 * SCALE}" rx="${2.5 * SCALE}"/></svg>`,
);
const drawn = async (name) => {
  const picture = await part(name, [0, 0, WIDTH, tall[name] ?? HEIGHT]);
  if (name !== 'list') return picture;
  return sharp(picture)
    .composite([{ input: ending, left: 0, top: 918 * SCALE }])
    .png()
    .toBuffer();
};
for (const name of [
  ...['stock', 'list', 'order', 'buy', 'bought'],
  ...['chosen', 'multi', 'type', 'review', 'sent'],
])
  await save(
    sharp(await drawn(name))
      .resize(900)
      .webp(webp),
    `${folder}/app/${name}.webp`,
  );
// The two contracts already held, with the label on each.
await save(sharp(await part('basic', [8, 396, 359, 364])).webp(webp), `${folder}/app/held.webp`);

const green = ['#00c580', '#04392c'];
await coverOf(
  [await inPhone(await top('basic'), 1060), await inPhone(await top('advanced'), 1060)],
  green,
  `${folder}/screens.png`,
  false, // Into the dark, a palette shows as stripes.
);
const { picture } = await inPhone(await top('advanced'), 777);
await save(sharp(picture).webp({ quality: 88 }), 'src/assets/works/gotrade-options-phone.webp');
await brandArt(...green, 'src/assets/images/work-gotrade-options.png');
