#!/usr/bin/env node
// Draws the map under the School Bus Tracker prototype
// (src/components/case/tracker): a quiet, invented stretch of streets in the
// app's own greys, so no map provider's tiles or credit are involved. The
// routes in scenes.ts run over it in the same 1200 × 800 points. Run it again
// after changing it: node scripts/tracker-map.mjs
import sharp from 'sharp';

const W = 1200;
const H = 800;
let seed = 11;
const rand = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const wobble = (n) => (rand() - 0.5) * n;

/** A street that wanders a little: across, or down. */
const street = (at, down, step, drift) => {
  const end = down ? H : W;
  let d = '';
  let off = at;
  for (let p = -20; p <= end + step; p += step) {
    off += wobble(drift);
    d += `${d ? 'L' : 'M'}${(down ? off : p).toFixed(1)} ${(down ? p : off).toFixed(1)}`;
  }
  return d;
};
/** A short lane between two streets. */
const lane = () => {
  const x = rand() * W;
  const y = rand() * H;
  const long = 24 + rand() * 60;
  const down = rand() > 0.5;
  return `M${x.toFixed(1)} ${y.toFixed(1)}l${(down ? wobble(10) : long).toFixed(1)} ${(down ? long : wobble(10)).toFixed(1)}`;
};
const many = (n, make) => Array.from({ length: n }, (_, i) => make(i)).join('');

const lanes = many(1500, lane);
const minor =
  many(34, (i) => street(10 + i * 36, true, 46, 15)) +
  many(24, (i) => street(10 + i * 34, false, 52, 14));
const second =
  many(8, (i) => street(70 + i * 152, true, 90, 46)) +
  many(6, (i) => street(60 + i * 138, false, 110, 50));
/** Blocks a shade darker or lighter, so the ground is not one flat grey. */
const blocks = many(60, () => {
  const [x, y, w, h] = [rand() * W, rand() * H, 40 + rand() * 110, 30 + rand() * 80];
  return `M${x.toFixed(0)} ${y.toFixed(0)}l${w.toFixed(0)} ${wobble(24).toFixed(0)} ${wobble(20).toFixed(0)} ${h.toFixed(0)}-${w.toFixed(0)} ${wobble(20).toFixed(0)}z`;
});
const major = [
  'M-20 150C180 190 330 120 520 170S900 130 1220 210',
  'M446 -20C430 160 452 300 448 412S420 640 470 820',
  'M846 -20C820 150 900 260 846 418S880 660 840 820',
  'M-20 560C200 520 420 600 640 560S1000 610 1220 560',
  'M636 398C720 300 900 240 1220 60',
].join('');
// The river turns this way and that all the way down.
const river = `M128 -20${many(34, () => `q${wobble(26).toFixed(1)} ${(8 + rand() * 6).toFixed(1)} ${wobble(24).toFixed(1)} 25`)}`;
const canal = 'M1010 -20c30 120-40 200 0 330s-30 260 20 520';
// The roads the bus takes, so its line always runs along a street.
const taken = [
  'M206 341L224 314L252 312L266 322L267 402L322 412L332 393L346 392',
  'M346 392L376 330L446 322L448 412L526 414L636 398L696 396L732 424L846 418',
].join('');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="#f3f3f2"/>
<g fill="#eeefec"><path d="M560 60h90l20 60-70 40-60-30zM930 470l80 10 10 80-90 10zM70 640l90-20 30 70-80 40z"/></g>
<path d="${blocks}" fill="#f0f0ee" opacity=".6"/>
<g fill="none" stroke-linecap="round" stroke-linejoin="round">
<path d="${lanes}" stroke="#fdfdfd" stroke-width="1.1"/>
<path d="${minor}" stroke="#fefefe" stroke-width="1.7"/>
<path d="${river}" stroke="#d3d5d4" stroke-width="2.6"/><path d="${canal}" stroke="#d9dbda" stroke-width="1.6"/>
<path d="${second}" stroke="#e8e8e6" stroke-width="4"/><path d="${second}" stroke="#ffffff" stroke-width="3"/>
<path d="${taken}" stroke="#e6e6e4" stroke-width="5"/><path d="${major}" stroke="#e6e6e4" stroke-width="6.4"/>
<path d="${major}" stroke="#ffffff" stroke-width="5.2"/><path d="${taken}" stroke="#ffffff" stroke-width="4"/>
</g></svg>`;

const out = new URL('../src/assets/case-studies/school-bus-tracker/app/map.webp', import.meta.url);
const info = await sharp(Buffer.from(svg), { density: 180 })
  .resize(W * 2.5)
  .webp({ quality: 80 })
  .toFile(out.pathname);
console.log(`map.webp ${info.width}×${info.height}, ${Math.round(info.size / 1024)} kB`);
