/** The numbers behind the crystal: the price that comes in, and how things move. */

/** Where the price meets in the glass, in units of the first screen. */
const MEETS = { x: 860, y: 516 };
const STEPS = 64;

/** A price is a walk with a trend: from the left edge into the glass, the same every time. */
export function priceWalk(): (readonly [x: number, y: number])[] {
  let seed = 91;
  const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const from = 752;
  let y = from;
  const walk: (readonly [number, number])[] = [];
  for (let i = 0; i <= STEPS; i++) {
    const t = i / STEPS;
    const trend = from - (from - MEETS.y) * t ** 1.5;
    y += (trend - y) * 0.35 + (chance() - 0.5) * 44 * (1 - t ** 6);
    walk.push([-30 + i * ((MEETS.x - 30) / STEPS), y]);
  }
  walk[STEPS] = [MEETS.x, MEETS.y];
  return walk;
}

/** How much of a part of the opening is done, 0 to 1. */
export const span = (now: number, from: number, to: number): number =>
  Math.min(1, Math.max(0, (now - from) / (to - from)));

export const smooth = (t: number): number => t * t * t * (t * (t * 6 - 15) + 10);

export type Moving = { at: number; speed: number };

/**
 * One frame of going to `to` like something heavy: gently off, gently in, never past it.
 * Exact for any length of frame, so a slow one does no harm.
 */
export function follow({ at, speed }: Moving, to: number, seconds: number, pull: number): Moving {
  const off = at - to;
  const push = (speed + pull * off) * seconds;
  const left = Math.exp(-pull * seconds);
  return { at: to + (off + push) * left, speed: (speed - pull * push) * left };
}

export const settled = ({ at, speed }: Moving, to: number): boolean =>
  Math.abs(at - to) < 4e-4 && Math.abs(speed) < 4e-3;

/** The size a picture is drawn at: as sharp as the screen, but never over `most` pixels. */
export function pixelsFor(width: number, height: number, ratio: number, most: number) {
  const scale = Math.min(ratio, Math.sqrt(most / (width * height)));
  return [Math.floor(width * scale), Math.floor(height * scale)] as const;
}
