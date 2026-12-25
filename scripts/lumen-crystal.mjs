/**
 * The crystal of Exploration's Lumen: its logo made thick, with ground edges. Worked out
 * here and kept as a small file, so that the page does not have to carry the code that
 * makes solids out of drawings (it would sit in the three.js chunk, which Home loads too).
 *
 *   node scripts/lumen-crystal.mjs
 *
 * crystal.bin: how many points it has (one uint32), then every point's place (three int16,
 * 1000 to one unit of the logo), every point's facing (three int16, 32767 to 1), and the
 * triangles between them (three uint16 each).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { ExtrudeGeometry } from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { mergeVertices, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const from = new URL('../src/components/exploration/lumen/mark.ts', import.meta.url);
const to = new URL('../src/assets/explorations/lumen/crystal.bin', import.meta.url);
const mark = readFileSync(from, 'utf8').match(/MARK =\s*'([^']+)'/)[1];

// The loader reads a document; Node has none, so it is given just the one path.
const node = (nodeName, attributes, childNodes = []) => ({
  nodeType: 1,
  nodeName,
  childNodes,
  style: {},
  hasAttribute: (name) => name in attributes,
  getAttribute: (name) => attributes[name] ?? '',
});
globalThis.DOMParser = class {
  parseFromString = () => ({
    documentElement: node('svg', {}, [node('path', { d: mark })]),
    querySelectorAll: () => [],
  });
};
const { paths } = new SVGLoader().parse('');

const solid = new ExtrudeGeometry(paths[0].toShapes(), {
  depth: 7,
  bevelEnabled: true,
  bevelThickness: 1.5,
  bevelSize: 0.8,
  bevelOffset: -0.8,
  bevelSegments: 5,
  curveSegments: 16,
});
solid.center();
// A picture's y goes down and the scene's goes up, which turns every face inside out.
solid.scale(1, -1, 1);
for (const { array, itemSize } of Object.values(solid.attributes))
  for (let face = 0; face < array.length; face += itemSize * 3)
    for (let i = face + itemSize; i < face + itemSize * 2; i++)
      [array[i], array[i + itemSize]] = [array[i + itemSize], array[i]];

solid.deleteAttribute('uv');
const { attributes, index } = mergeVertices(toCreasedNormals(solid, 0.35), 1e-3);
const { position, normal } = attributes;
const out = Buffer.concat(
  [
    Uint32Array.of(position.count),
    Int16Array.from(position.array, (at) => Math.round(at * 1000)),
    Int16Array.from(normal.array, (facing) => Math.round(facing * 32767)),
    Uint16Array.from(index.array),
  ].map(({ buffer }) => Buffer.from(buffer)),
);
writeFileSync(to, out);
console.log(`${position.count} points, ${index.count / 3} triangles, ${out.length >> 10} kB`);
