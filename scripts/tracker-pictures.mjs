#!/usr/bin/env node
// Puts together the illustrations of the School Bus Tracker prototype
// (src/components/case/tracker) as they stand in Brama's own screens: the same
// van, children, house and so on, on the same rounded sky. His exports were
// only 240 pixels wide, so each thing was made again with Figma's image
// generator (Brama, 2026-12-23; the originals of these cut-outs are on the page
// "School Bus Tracker app pictures" of the Figma file) and kept in app/source.
// Run it again after changing it: node scripts/tracker-pictures.mjs
import sharp from 'sharp';

const app = new URL('../src/assets/case-studies/school-bus-tracker/app/', import.meta.url);
const source = (name) => new URL(`source/${name}.webp`, app).pathname;
/** Drawn on 1200 × 610, saved at three pixels to the app's point. */
const W = 1200;
const H = 610;

const svg = (w, h, body) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`,
  );
/** A cut-out at a width, turned to face the other way if asked. */
const thing = async (name, width, { flip = false, tone } = {}) => {
  let image = sharp(source(name));
  if (flip) image = image.flop();
  if (tone) image = image.modulate(tone);
  return image.resize(Math.round(width)).png().toBuffer();
};
const van = { saturation: 0.86, brightness: 0.98, hue: -6 };

/** Lays things on a canvas, cutting off whatever runs over its edge. */
async function lay(w, h, things) {
  const layers = [];
  for (const [input, x, y] of things) {
    const { width, height } = await sharp(input).metadata();
    const left = Math.max(0, -x);
    const top = Math.max(0, -y);
    const seen = {
      left,
      top,
      width: Math.min(width - left, w - Math.max(0, x)),
      height: Math.min(height - top, h - Math.max(0, y)),
    };
    layers.push({
      input: await sharp(input).extract(seen).png().toBuffer(),
      left: Math.max(0, x),
      top: Math.max(0, y),
    });
  }
  return sharp({ create: { width: w, height: h, channels: 4, background: '#0000' } })
    .composite(layers)
    .png()
    .toBuffer();
}

const blob =
  'M100 17Q600 -14 1100 17C1160 21 1175 52 1184 112Q1216 305 1184 498C1175 558 1160 589 1100 593Q600 624 100 593C40 589 25 558 16 498Q-16 305 16 112C25 52 40 21 100 17Z';
/** Houses of a town far off: x, width and how high each stands over the ground. */
const town = (list, ground) =>
  list.map(([x, w, up]) => `<path d="M${x} ${ground - up}h${w}V${ground}h-${w}z"/>`).join('');
const far = [
  [0, 55, 330],
  [55, 45, 275],
  [470, 70, 320],
  [670, 130, 325],
  [800, 40, 250],
  [1090, 60, 345],
  [1150, 50, 300],
];
const nearer = [
  [0, 36, 240],
  [36, 60, 140],
  [740, 60, 90],
  [858, 36, 270],
  [894, 50, 130],
  [1130, 70, 120],
];
const sky = (body = '') =>
  svg(
    W,
    H,
    `<rect width="${W}" height="${H}" fill="#d3f2ff"/>
     <g fill="#c2ebfc">${town(far, 470)}</g><g fill="#9fcfdf">${town(nearer, 470)}</g>
     <rect y="458" width="${W}" height="160" fill="#aad3e3"/>${body}`,
  );
const under = (x, y, rx, ry = 20) =>
  `<defs><filter id="soft" x="-20%" y="-100%" width="140%" height="300%"><feGaussianBlur stdDeviation="12"/></filter></defs>
   <ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#2d6076" opacity=".5" filter="url(#soft)"/>`;

async function picture(name, things) {
  const flat = await lay(W, H, things);
  const cut = await sharp(flat)
    .composite([{ input: svg(W, H, `<path d="${blob}"/>`), blend: 'dest-in' }])
    .png()
    .toBuffer();
  const info = await sharp(cut)
    .resize(720)
    .webp({ quality: 86, alphaQuality: 100 })
    .toFile(new URL(`${name}.webp`, app).pathname);
  console.log(`${name}.webp ${info.width}×${info.height}, ${Math.round(info.size / 1024)} kB`);
}

await picture('arrived-school', [
  [sky(under(352, 503, 300, 26)), 0, 0],
  [await thing('school', 330), 872, 146],
  [await thing('van', 612, { tone: van }), 48, 150],
  [await thing('kids', 432), 572, 178],
]);
await picture('arrived-home', [
  [sky(under(352, 503, 300, 26) + under(1050, 480, 170, 14)), 0, 0],
  [await thing('house', 372), 872, 132],
  [await thing('van', 612, { tone: van }), 52, 150],
  [await thing('boy', 300), 640, 108],
]);
const right = await thing('van', 720, { flip: true, tone: van });
await picture('welcome', [
  [sky(under(340, 522, 330, 26)), 0, 0],
  [right, -36, 110],
  [await thing('hand', 505), 706, 52],
]);
await picture('attendance', [
  [sky(under(340, 522, 330, 26) + under(940, 500, 200, 14)), 0, 0],
  [right, -30, 110],
  [await thing('calendar', 392), 752, 78],
]);
await picture('no-trip', [
  [sky(under(424, 545, 300, 24)), 0, 0],
  [await thing('van', 690, { flip: true, tone: van }), 72, 150],
  [await thing('clipboard', 432), 742, 48],
]);
const city = [
  [0, 70, 100],
  [70, 50, 190],
  [120, 70, 230],
  [190, 60, 300],
  [250, 50, 150],
  [330, 60, 210],
  [400, 90, 290],
  [500, 60, 190],
  [820, 60, 230],
  [900, 70, 180],
  [980, 60, 250],
  [1040, 60, 170],
  [1100, 50, 220],
  [1150, 50, 110],
];
await picture('confirm', [
  [
    svg(
      W,
      H,
      `<rect width="${W}" height="${H}" fill="#cdf2ff"/><g fill="#94c8d8">${town(city, 545)}</g><rect y="540" width="${W}" height="80" fill="#a5d2e0"/>`,
    ),
    0,
    0,
  ],
  [await thing('man', 555), 340, 26],
]);
await picture('driver', [[await thing('driver', 1230), -16, -48]]);

/** The pale shape behind each service, leaning as in the app. */
const lean = (extra = '') =>
  svg(
    240,
    224,
    `<rect x="14" y="26" width="206" height="128" rx="60" transform="rotate(20 117 90)" fill="#dde6fb"/>${extra}`,
  );
const pin =
  '<path d="M104 4c14 0 23 10 23 23 0 15-15 23-23 34-8-11-23-19-23-34C81 14 90 4 104 4z" fill="#e8315b"/><circle cx="104" cy="27" r="8" fill="#fff"/>';
for (const [name, width, x, y, extra, flip] of [
  ['ride', 196, 40, 86, '', true],
  ['rent', 180, 52, 66],
  ['delivery', 144, 76, 72],
  ['shuttle', 184, 48, 62],
  ['tracker', 192, 36, 58, pin],
]) {
  const flat = await lay(240, 224, [
    [lean(extra), 0, 0],
    [await thing(name === 'ride' ? 'taxi' : name, width, { flip }), x, y],
  ]);
  await sharp(flat)
    .webp({ quality: 88, alphaQuality: 100 })
    .toFile(new URL(`${name}.webp`, app).pathname);
}
for (const [name, from, width, options] of [
  ['van', 'van', 272, { flip: true, tone: van }],
  ['taxi', 'taxi', 168, { flip: true }],
  ['cube', 'delivery', 150],
  ['help', 'woman', 248],
  ['promo-taxi', 'taxi', 420],
  ['promo-car', 'black-car', 420],
]) {
  await sharp(await thing(from, width, options))
    .webp({ quality: 88, alphaQuality: 100 })
    .toFile(new URL(`${name}.webp`, app).pathname);
}
