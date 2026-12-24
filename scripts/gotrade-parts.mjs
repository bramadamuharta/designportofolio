/*
 * What the pictures of the Gotrade case studies have in common: a phone cut out
 * of nothing with one of the app's screens in it, and Gotrade's name in white.
 */
import sharp from 'sharp';

/** The app's own screen, in points; the exports from Figma are three times that. */
export const [WIDTH, HEIGHT, SCALE] = [375, 812, 3];

/** The site's own frame (tracker.css): the screen inside a black edge and a thin metal rim. */
export async function inPhone(screen, height) {
  const width = Math.round((height * (WIDTH * 1.1013)) / (HEIGHT + WIDTH * 0.1013));
  const edge = width * 0.046;
  const [w, h] = [Math.round(width - edge * 2), Math.round(height - edge * 2)];
  const cut = (r) =>
    Buffer.from(
      `<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="${r}"/></svg>`,
    );
  const inside = await sharp(await sharp(screen).resize(w, h, { fit: 'fill' }).png().toBuffer())
    .ensureAlpha()
    .composite([{ input: cut(w * 0.121), blend: 'dest-in' }])
    .png()
    .toBuffer();
  const rim = width * 0.012;
  const notch = w / 414;
  const body = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <rect width="${width}" height="${height}" rx="${width * 0.156}" fill="#a9aba4"/>
    <rect x="${rim * 0.35}" y="${rim * 0.35}" width="${width - rim * 0.7}" height="${height - rim * 0.7}" rx="${width * 0.152}" fill="#e2e3dd"/>
    <rect x="${rim}" y="${rim}" width="${width - rim * 2}" height="${height - rim * 2}" rx="${width * 0.146}" fill="#000"/></svg>`;
  const sensors = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${Math.ceil(34 * notch)}">
    <g transform="scale(${notch}) translate(84 0)"><path d="M0 0h246c-5 0-8 3-8 8v4c0 13-9 22-22 22H30C17 34 8 25 8 12V8c0-5-3-8-8-8z"/>
    <rect x="97" y="8" width="52" height="6" rx="3" fill="#26282b"/><circle cx="171" cy="11" r="5.5" fill="#15181d"/></g></svg>`;
  const at = Math.round(edge);
  const picture = await sharp(Buffer.from(body))
    .composite([
      { input: inside, left: at, top: at },
      { input: Buffer.from(sensors), left: at, top: at },
    ])
    .png()
    .toBuffer();
  return { picture, width, height };
}

/** The artwork of a card on the Works page: Gotrade's name in white, from one colour down to another. */
export async function brandArt(from, to, output) {
  const name = await sharp('src/assets/images/journey/journey-gotrade.png')
    .flatten({ background: 'white' })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height, channels } = name.info;
  const paper = name.data[0]; // The logo's green has little red, the mint behind it a lot.
  const mark = Buffer.alloc(width * height * 4, 255);
  let least = 255;
  for (let i = 0; i < width * height; i++) least = Math.min(least, name.data[i * channels]);
  for (let i = 0; i < width * height; i++) {
    const alpha = (paper - name.data[i * channels]) / (paper - least);
    mark[i * 4 + 3] = Math.round(255 * Math.min(1, Math.max(0, alpha)));
  }
  const logo = await sharp(mark, { raw: { width, height, channels: 4 } })
    .resize(760)
    .png()
    .toBuffer({ resolveWithObject: true });
  const ground = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="672"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="1024" height="672" fill="url(#g)"/></svg>`,
  );
  await sharp(ground)
    .composite([
      {
        input: logo.data,
        left: Math.round((1024 - logo.info.width) / 2),
        top: Math.round((672 - logo.info.height) / 2),
      },
    ])
    .removeAlpha()
    .png()
    .toFile(output);
}

/** A case study's cover: phones side by side on a field from one colour to another. */
export async function coverOf(phones, [from, to], output, palette = true) {
  const ground = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1200"><defs><linearGradient id="g"><stop offset="0.3" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="2400" height="1200" fill="url(#g)"/></svg>`,
  );
  const gap = 150;
  const left = (2400 - phones.length * phones[0].width - (phones.length - 1) * gap) / 2;
  const cover = await sharp(ground)
    .composite(
      phones.map((p, i) => ({
        input: p.picture,
        left: Math.round(left + i * (p.width + gap)),
        top: 70,
      })),
    )
    .png(palette ? { palette, quality: 92 } : {})
    .toFile(output);
  console.log(output, cover.width, cover.height, `${Math.round(cover.size / 1024)} kB`);
}
