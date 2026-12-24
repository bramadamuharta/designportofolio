/*
 * Makes the pictures of the Gotrade Account Approval case study from Brama's
 * own screens, exported from Figma at 3x into `source`:
 *
 *   node scripts/gotrade-pictures.mjs
 *
 * The app is set in a typeface the site may not serve, so its phone shows
 * pictures instead of a rebuild. Each screen is parted into what moves and the
 * bar at its foot, and cut down to what the phone ever shows of it.
 */
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';
import { brandArt, coverOf, HEIGHT, inPhone, SCALE, WIDTH } from './gotrade-parts.mjs';

const folder = 'src/assets/case-studies/gotrade-account-approval';
const NAV = 80;
const VIEW = HEIGHT - NAV;
/** How much of a screen the phone shows: all of the waiting one, which moves, the top of the others. */
const screens = {
  before: VIEW,
  waiting: 938,
  approved: VIEW,
  pending: VIEW,
  ready: VIEW,
  rejected: VIEW,
  refunding: VIEW,
  refunded: VIEW,
};
const CARDS = 6;

await mkdir(`${folder}/app`, { recursive: true });

/** An export, refused when it is not as wide as it was drawn. */
async function source(name, points) {
  const picture = sharp(`${folder}/source/${name}.png`).flatten({ background: 'white' });
  const { width, height } = await picture.metadata();
  if (width !== points * SCALE)
    throw new Error(`${name}.png is ${width} wide, not ${points * SCALE}`);
  return { picture, height };
}
/** A band of a screen, in its own points; `end` counts from its foot. */
async function band(name, height, end = false) {
  const { picture, height: all } = await source(name, WIDTH);
  const top = end ? all - height * SCALE : 0;
  return picture
    .extract({ left: 0, top, width: WIDTH * SCALE, height: height * SCALE })
    .png()
    .toBuffer();
}
const save = async (picture, name) => {
  const { width, height, size } = await picture.toFile(`${folder}/app/${name}.webp`);
  console.log(name, width, height, `${Math.round(size / 1024)} kB`);
};
const webp = { quality: 84, smartSubsample: true };

for (const [name, height] of Object.entries(screens)) {
  await save(
    sharp(await band(name, height))
      .resize(900)
      .webp(webp),
    name,
  );
}
await save(
  sharp(await band('before', NAV, true))
    .resize(900)
    .webp(webp),
  'nav-green',
);
await save(
  sharp(await band('waiting', NAV, true))
    .resize(900)
    .webp(webp),
  'nav-blue',
);
for (let n = 1; n <= CARDS; n++) {
  const { picture } = await source(`card-${n}`, 335);
  await save(
    sharp(await picture.png().toBuffer())
      .resize(804)
      .webp(webp),
    `card-${n}`,
  );
}

// The clock and signs of the status bar alone, for when the blue has scrolled
// away from under them: white on a blue with no red in it, so red is their shape.
{
  const height = 40 * SCALE;
  const red = await sharp(await band('waiting', 40))
    .extractChannel(0)
    .raw()
    .toBuffer();
  const pixels = Buffer.alloc(WIDTH * SCALE * height * 4);
  red.forEach((value, i) => {
    pixels.set([20, 20, 22, value], i * 4);
  });
  const raw = { width: WIDTH * SCALE, height, channels: 4 };
  await save(sharp(pixels, { raw }).resize(900).webp({ quality: 90 }), 'status');
}

/** A part of a screen in its own points, its corners rounded and the rest see-through. */
async function part(name, [left, top, width, height], radius) {
  const { picture } = await source(name, WIDTH);
  const box = [left, top, width, height].map((n) => Math.round(n * SCALE));
  const cut = Buffer.from(
    `<svg width="${box[2]}" height="${box[3]}"><rect width="${box[2]}" height="${box[3]}" rx="${radius * SCALE}"/></svg>`,
  );
  const flat = await picture
    .extract({ left: box[0], top: box[1], width: box[2], height: box[3] })
    .png()
    .toBuffer();
  return sharp(flat)
    .ensureAlpha()
    .composite([{ input: cut, blend: 'dest-in' }])
    .png()
    .toBuffer();
}

// What moves in the motion graphic (Journey.tsx): the message of each screen, which comes
// forward, and the rocket on its line, over a header that has neither.
for (const [name, screen, box] of [
  ['message-creating', 'waiting', [24, 204, 335, 100]],
  ['message-deposit', 'approved', [24, 204, 335, 100]],
  ['message-processing', 'pending', [24, 204, 335, 100]],
  ['message-rejected', 'rejected', [20, 204, 335, 100]],
  ['message-refunding', 'refunding', [20, 485, 335, 76]],
  ['message-refunded', 'refunded', [20, 508, 335, 92]],
]) {
  await save(sharp(await part(screen, box, 12)).webp(webp), name);
}
await save(sharp(await part('waiting', [181.9, 139.7, 28.6, 28.6], 14.3)).webp(webp), 'rocket');
await save(sharp(await part('rejected', [59.2, 141.7, 28.6, 28.6], 14.3)).webp(webp), 'cross');
{
  // The first screen after a missing document has its rocket furthest back, so the
  // sky is clean to the right of it; to the left the line always covers its own trace.
  const [top, height, seam] = [136 * SCALE, 40 * SCALE, 71 * SCALE];
  const { picture: far } = await source('document', WIDTH);
  const { picture: near } = await source('waiting', WIDTH);
  const left = await near.extract({ left: 0, top, width: seam, height }).png().toBuffer();
  const strip = await sharp(
    await far
      .extract({ left: 0, top, width: WIDTH * SCALE, height })
      .png()
      .toBuffer(),
  )
    .composite([{ input: left, left: 0, top: 0 }])
    .png()
    .toBuffer();
  await save(sharp(strip).resize(900).webp(webp), 'strip');
}

/** A home screen over the bar at its foot, in a phone. */
async function phone(name, nav, height) {
  const screen = await sharp({
    create: { width: WIDTH * SCALE, height: HEIGHT * SCALE, channels: 3, background: 'white' },
  })
    .composite([
      { input: await band(name, VIEW), left: 0, top: 0 },
      { input: await band(nav, NAV, true), left: 0, top: VIEW * SCALE },
    ])
    .png()
    .toBuffer();
  return inPhone(screen, height);
}

// The case study's cover: the old waiting home, the new one, and the account that can trade.
await coverOf(
  [
    await phone('before', 'before', 1060),
    await phone('waiting', 'waiting', 1060),
    await phone('ready', 'before', 1060),
  ],
  ['#0062ed', '#00c580'],
  `${folder}/screens.png`,
);

// The card on the Works page: the waiting phone, and Gotrade's name in white
// from its blue to its green, which is the way an account goes.
{
  const { picture } = await phone('waiting', 'waiting', 777);
  const cut = await sharp(picture)
    .webp({ quality: 88 })
    .toFile('src/assets/works/gotrade-phone.webp');
  console.log('gotrade-phone', cut.width, cut.height);
}
await brandArt('#0062ed', '#00c580', 'src/assets/images/work-gotrade.png');
