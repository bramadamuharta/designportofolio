/**
 * The five pictures of the cars, all from the same side and all as wide on the page. `rims`
 * is where the two rims of each car are, in the picture's own px: the middle, half the
 * width, half the height, and the lean in degrees. scripts/redline-wheels.mjs lays
 * each one flat with these numbers, and the page puts it back with the same ones. `lights`
 * is the middle of the two headlights.
 */
export type Rim = readonly [x: number, y: number, rx: number, ry: number, lean: number];

export type Light = readonly [x: number, y: number];

export const pictures = {
  mazda3: {
    width: 1484,
    height: 639,
    rims: [
      [88, 436, 59, 103, 3],
      [727, 492, 82, 116, 3],
    ],
    lights: [
      [959, 348],
      [1449, 336],
    ],
  },
  rs5: {
    width: 1452,
    height: 600,
    rims: [
      [112, 390, 57, 106, 3],
      [718, 450, 80, 122, 3],
    ],
    lights: [
      [948, 301],
      [1400, 308],
    ],
  },
  urus: {
    width: 1472,
    height: 668,
    rims: [
      [84, 435, 62, 121, 3],
      [686, 505, 96, 137, 5],
    ],
    lights: [
      [924, 304],
      [1398, 297],
    ],
  },
  gt3rs: {
    width: 1483,
    height: 619,
    rims: [
      [106, 352, 61, 113, 3],
      [668, 450, 83, 137, 3],
    ],
    lights: [
      [890, 307],
      [1331, 278],
    ],
  },
  supra: {
    width: 1473,
    height: 598,
    rims: [
      [96, 370, 57, 106, 3],
      [688, 437, 82, 125, 3],
    ],
    lights: [
      [959, 317],
      [1385, 303],
    ],
  },
} as const satisfies Record<
  string,
  { width: number; height: number; rims: readonly [Rim, Rim]; lights: readonly [Light, Light] }
>;

export type CarKey = keyof typeof pictures;
