import type { CarKey } from './wheels';

/**
 * Written by scripts/redline-letters.mjs: how large the picture of each name was, and where
 * each of its letters stands in it and how wide it is, px. The sheets hold them side by side.
 */
export const words: Record<
  CarKey,
  { width: number; height: number; cells: readonly (readonly [x: number, wide: number])[] }
> = {
  mazda3: {
    width: 1909,
    height: 399,
    cells: [
      [-11, 437],
      [397, 354],
      [727, 293],
      [1006, 312],
      [1282, 362],
      [1607, 314],
    ],
  },
  rs5: {
    width: 1890,
    height: 504,
    cells: [
      [-11, 653],
      [614, 657],
      [1296, 606],
    ],
  },
  urus: {
    width: 1897,
    height: 448,
    cells: [
      [-12, 490],
      [465, 506],
      [940, 492],
      [1415, 494],
    ],
  },
  gt3rs: {
    width: 1895,
    height: 432,
    cells: [
      [-11, 411],
      [373, 376],
      [733, 373],
      [1148, 383],
      [1517, 389],
    ],
  },
  supra: {
    width: 1912,
    height: 436,
    cells: [
      [-11, 398],
      [375, 394],
      [763, 377],
      [1127, 383],
      [1489, 434],
    ],
  },
};
