/**
 * The footprints in the picture of the studio, from the table out through the door, as
 * parts of the picture's width and height. They show one after another.
 */
export const footprints: readonly { x: number; y: number; r: number }[] = (
  [
    [1146, 764, 58],
    [1247, 700, 48],
    [1233, 634, 42],
    [1290, 582, 38],
    [1259, 539, 34],
    [1298, 508, 28],
    [1280, 475, 24],
    [1272, 445, 22],
    [1308, 428, 20],
    [1311, 397, 18],
    [1326, 376, 16],
    [1302, 358, 18],
  ] as const
).map(([x, y, r]) => ({ x: x / 1440, y: y / 810, r: r / 1440 }));

const EVERY = 200;
const TAKES = 420;
export const lastStep = (footprints.length - 1) * EVERY + TAKES;

/** How much of each footprint is still hidden, 1 to 0, after `ms`. */
export const stepsAt = (ms: number) =>
  footprints.map((_, i) => 1 - Math.max(0, Math.min(1, (ms - i * EVERY) / TAKES)));
