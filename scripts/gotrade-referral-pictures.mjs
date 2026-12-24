/*
 * Makes the pictures of the Gotrade Referral case study from Brama's own
 * screens, exported from Figma at 3x into `source`:
 *
 *   node scripts/gotrade-referral-pictures.mjs
 *
 * What moves on the page are layers of his pictures (`source/parts`, named by
 * their id in Figma), laid out as they stand on the screen, over the same
 * screen without them. Then the Works card's glass, from its artwork:
 *
 *   node scripts/work-pictures.mjs cover src/assets/images/work-gotrade-referral.png src/assets/works/gotrade-referral
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { format, resolveConfig } from 'prettier';
import sharp from 'sharp';
import { brandArt, HEIGHT, inPhone, SCALE, WIDTH } from './gotrade-parts.mjs';

const folder = 'src/assets/case-studies/gotrade-referral';
const webp = { quality: 88, smartSubsample: true };
await mkdir(`${folder}/app`, { recursive: true });
await mkdir('src/components/case/referral', { recursive: true });

const save = async (picture, file) => {
  const { width, height, size } = await picture.toFile(file);
  console.log(file, width, height, `${Math.round(size / 1024)} kB`);
};
const app = (name) => `${folder}/app/${name}.webp`;
const px = (points) => Math.round(points * SCALE);

/** A part of a screen, in the app's own points; `round` cuts its corners. */
async function part(name, [left, top, width, height], round = 0) {
  const box = { left: px(left), top: px(top), width: px(width), height: px(height) };
  const cut = await sharp(`${folder}/source/${name}.png`)
    .flatten({ background: 'white' })
    .extract(box)
    .png()
    .toBuffer();
  if (!round) return cut;
  const corners = `<svg width="${box.width}" height="${box.height}"><rect width="${box.width}" height="${box.height}" rx="${px(round)}"/></svg>`;
  return sharp(cut)
    .ensureAlpha()
    .composite([{ input: Buffer.from(corners), blend: 'dest-in' }])
    .png()
    .toBuffer();
}
const top = (name) => part(name, [0, 0, WIDTH, HEIGHT]);

/** The top of a screen with what will move painted out: the page there is white. */
async function without(name, [left, top_, width, height]) {
  const white = { width: px(width), height: px(height), channels: 3, background: 'white' };
  return sharp(await top(name))
    .composite([{ input: { create: white }, left: px(left), top: px(top_) }])
    .png()
    .toBuffer();
}

for (const name of ['invites', 'details', 'history'])
  await save(
    sharp(await top(name))
      .resize(900)
      .webp(webp),
    app(name),
  );
await save(sharp(await without('referral', [40, 90, 300, 172])).webp(webp), app('referral'));
await save(sharp(await without('influencer', [60, 104, 250, 208])).webp(webp), app('influencer'));
await save(sharp(await without('rewards', [193, 244, 162, 212])).webp(webp), app('rewards'));
await save(sharp(await part('reveal', [0, 446, WIDTH, 366])).webp(webp), app('congratulations'));
await save(sharp(`${folder}/source/count.png`).webp(webp), app('count'));
// Both cards are three to four, so that one can turn into the other.
await save(sharp(await part('rewards', [195, 246, 156, 208], 7.52)).webp(webp), app('closed'));
await save(sharp(await part('reveal', [60.25, 89, 255, 340], 9.8)).webp(webp), app('open'));
// The line of bonuses: still locked, one to claim, all claimed.
for (const name of ['referral', 'claim', 'claimed'])
  await save(sharp(await part(name, [0, 716, WIDTH, 164])).webp(webp), app(`bonus-${name}`));

/** Where each layer stands on the screen, in points. */
const at = {
  42494: [88.42, 133],
  42502: [249.64, 123],
  42510: [230.73, 210],
  42518: [245.57, 222.04],
  42519: [129.82, 182.02],
  42521: [116.88, 117.86],
  42530: [161.91, 116.57],
  42539: [168.1, 114],
  42548: [114.93, 168],
  42552: [214, 222.04],
  42553: [214.54, 224.88],
  42554: [218.75, 273.7],
  42565: [124.82, 238.48],
  42573: [204.85, 278.11],
  42584: [226.11, 252.25],
  42190: [52.13, 129.4],
  42191: [55.35, 132.71],
  42192: [205.61, 131.35],
  42193: [208.71, 134.66],
  42194: [237.66, 167.23],
  42197: [239.89, 167.68],
  42198: [175.72, 119.05],
  42199: [178.8, 122.11],
  42200: [71.82, 155.84],
  42201: [87.62, 116.7],
  42202: [103.04, 130.46],
  42203: [119.47, 151.75],
  42204: [207.32, 155.41],
  42209: [116.19, 92.46],
  42215: [136.32, 114.75],
  42259: [170.56, 156.75],
};
/** What moves as one: the five cards, then the wallet, its notes and its coins. */
const layers = {
  ...{ netflix: [42190, 42191, 42200], google: [42201, 42202, 42203] },
  ...{ amazon: [42198, 42199, 42204], apple: [42192, 42193, 42194, 42197] },
  ...{ question: [42209, 42215, 42259] },
  ...{ back: [42518, 42519], front: [42548, 42552, 42553] },
  ...{ note1: [42521], note2: [42530], note3: [42539] },
  ...{ coin1: [42494], coin2: [42502], coin3: [42510], coin4: [42565], coin5: [42584] },
  stack: [42554, 42573],
};
const clear = { width: px(WIDTH), height: px(330), channels: 4, background: '#0000' };
// Each is cut to what is drawn on it; where it stands goes with it, for films.ts.
const boxes = {};
for (const [name, ids] of Object.entries(layers)) {
  const whole = await sharp({ create: clear })
    .composite(
      ids.map((id) => ({
        input: `${folder}/source/parts/23-${id}@3x.png`,
        left: Math.floor(at[id][0] * SCALE),
        top: Math.floor(at[id][1] * SCALE),
      })),
    )
    .png()
    .toBuffer();
  const { data, info } = await sharp(whole)
    .trim({ background: '#0000', threshold: 1 })
    .png()
    .toBuffer({ resolveWithObject: true });
  const box = [-info.trimOffsetLeft, -info.trimOffsetTop, info.width, info.height];
  boxes[name] = box.map((side) => Number((side / SCALE).toFixed(2)));
  await save(sharp(data).webp({ quality: 90 }), app(name));
}
await writeFile(
  'src/components/case/referral/layers.json',
  await format(JSON.stringify(boxes), { ...(await resolveConfig('x.json')), parser: 'json' }),
);
await save(sharp(`${folder}/source/parts/23-42592@3x.png`).webp({ quality: 90 }), app('spark'));

// The cover: the closed card before the page for users and the one for influencers.
const [green, dark, purple] = ['#00ce85', '#04392c', '#7438cc'];
const ground = `<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1200"><defs><radialGradient id="g" gradientUnits="userSpaceOnUse" cx="1200" cy="600" r="1300"><stop stop-color="${green}"/><stop offset="1" stop-color="${dark}"/></radialGradient></defs><rect width="2400" height="1200" fill="url(#g)"/></svg>`;
const under = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1100"><defs><filter id="b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="34"/></filter></defs><rect x="150" y="150" width="600" height="800" rx="30" fill="${dark}" opacity="0.7" filter="url(#b)"/></svg>`;
const phones = [
  await inPhone(await top('referral'), 1060),
  await inPhone(await top('influencer'), 1060),
];
const card = await sharp(await part('rewards', [195, 246, 156, 208], 7.52))
  .resize(600)
  .toBuffer();
await save(
  sharp(Buffer.from(ground))
    .composite([
      { input: phones[0].picture, left: 1200 - 330 - phones[0].width, top: 70 },
      { input: phones[1].picture, left: 1200 + 330, top: 70 },
      { input: Buffer.from(under), left: 750, top: 70 },
      { input: card, left: 900, top: 200 },
    ])
    .removeAlpha()
    .png(),
  `${folder}/screens.png`,
);
const { picture } = await inPhone(await top('rewards'), 777);
await save(sharp(picture).webp({ quality: 88 }), 'src/assets/works/gotrade-referral-phone.webp');
await brandArt(green, purple, 'src/assets/images/work-gotrade-referral.png');
