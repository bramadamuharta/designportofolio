#!/usr/bin/env node
/**
 * Downloads the planet, ring and sky maps from Solar System Scope
 * (https://www.solarsystemscope.com/textures/, CC BY 4.0, based on NASA
 * imagery) and writes them as WebP into src/assets/space/, at 2k for desktop
 * and 1k for phones. Rerun it to refresh them:
 *
 *   node scripts/space-textures.mjs [folder of already downloaded originals]
 *
 * With a folder, it converts the originals found there instead of downloading
 * (Node's fetch ignores an HTTPS proxy, so behind one download them with curl).
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const source = 'https://www.solarsystemscope.com/textures/download/';
const out = path.resolve('src/assets/space');
const local = process.argv[2];

/** Served name → our name. Each is written at 2048 and 1024 wide. */
const maps = {
  '2k_sun.jpg': 'sun',
  '2k_mercury.jpg': 'mercury',
  '2k_venus_atmosphere.jpg': 'venus',
  '2k_earth_daymap.jpg': 'earth',
  '2k_earth_clouds.jpg': 'clouds',
  '2k_mars.jpg': 'mars',
  '2k_jupiter.jpg': 'jupiter',
  '2k_saturn.jpg': 'saturn',
  '2k_saturn_ring_alpha.png': 'ring',
  '2k_uranus.jpg': 'uranus',
  '2k_neptune.jpg': 'neptune',
};
/** Full of fine grain, which weighs a lot and hides the loss: compressed harder. */
const detailed = new Set(['clouds', 'mercury', 'mars', 'sun', 'earth', 'jupiter']);
/** The sky, once, at 4096 wide. */
const sky = '8k_stars_milky_way.jpg';

async function original(name) {
  if (local) return readFile(path.join(local, name));
  const response = await fetch(source + name);
  if (!response.ok) throw new Error(`${name}: ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

await mkdir(out, { recursive: true });

for (const [name, ours] of Object.entries(maps)) {
  const input = await original(name);
  // The clouds and the ring keep their transparency; the clouds map is grey
  // cloud on black, turned into alpha by the scene.
  const alpha = ours === 'ring';
  for (const [prefix, width] of [
    ['2k', 2048],
    ['1k', 1024],
  ]) {
    const file = path.join(out, `${prefix}-${ours}.webp`);
    await sharp(input)
      .resize({ width })
      .webp({ quality: detailed.has(ours) ? 62 : 82, alphaQuality: alpha ? 90 : 100, effort: 6 })
      .toFile(file);
  }
  console.log('wrote', ours);
}

{
  const input = await original(sky);
  await sharp(input)
    .resize({ width: 4096 })
    .webp({ quality: 78 })
    .toFile(path.join(out, 'sky.webp'));
  console.log('wrote sky');
}

await writeFile(
  path.join(out, 'CREDITS.md'),
  '# Credits\n\nPlanet, ring and sky maps: Solar System Scope (https://www.solarsystemscope.com/textures/), CC BY 4.0, based on NASA imagery. Converted to WebP by scripts/space-textures.mjs.\n',
);
