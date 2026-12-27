import type { PlanKey } from '@/content/explorations/iris';

/**
 * The eight blades of an aperture round an opening. Blade `i` hangs from a corner of the
 * opening and is what lies between two of its sides drawn on for ever, so that together they
 * cover everything but the hole. The opening turns as it grows, as real blades make it.
 */
export type Opening = { x: number; y: number; r: number };

const BLADES = 8;
const EIGHTH = Math.PI / 4;
const START = -Math.PI / 2 + 0.2;
/** The opening drawn in Figma: at this size it is not turned. */
const DRAWN = 412;

const round = (value: number) => Math.round(value * 10) / 10;

/** The corners of each blade as an SVG `points`; `far` is past every edge of the picture. */
export function blades({ x, y, r }: Opening, unit: number, far: number): string[] {
  const start = START + 0.5 * Math.log(Math.max(r / unit, 60) / DRAWN);
  const corner = (i: number) => {
    const at = start + i * EIGHTH;
    return [x + r * Math.cos(at), y + r * Math.sin(at)] as const;
  };
  const along = ([fromX, fromY]: readonly [number, number], side: number) => {
    const way = start + side * EIGHTH + (Math.PI * 5) / 8;
    return [fromX + far * Math.cos(way), fromY + far * Math.sin(way)] as const;
  };
  return Array.from({ length: BLADES }, (_, i) => {
    const tip = corner(i + 1);
    return [tip, along(tip, i), along(tip, i + 1)]
      .map((point) => point.map(round).join(','))
      .join(' ');
  });
}

/**
 * What each plan shows, in units of the Figma frame: where the opening is, how large, how
 * wide the picture behind it is, and which part of the picture (0 to 1 across) is in its
 * middle. On a wide page the picture stands still; on a tall one it comes to the opening.
 */
export type View = Opening & { wide: number; at: number };

export const views: Record<'wide' | 'tall', Record<PlanKey, View>> = {
  wide: {
    one: { x: 458, y: 776, r: 250, wide: 1440, at: 458 / 1440 },
    two: { x: 708, y: 776, r: 412, wide: 1440, at: 708 / 1440 },
    all: { x: 720, y: 776, r: 1500, wide: 1440, at: 0.5 },
  },
  tall: {
    one: { x: 195, y: 638, r: 132, wide: 760, at: 0.318 },
    two: { x: 195, y: 638, r: 176, wide: 600, at: 0.492 },
    all: { x: 195, y: 638, r: 900, wide: 400, at: 0.5 },
  },
};

/** How far down the picture its people's feet are: that line stays on the opening's middle. */
export const FEET = 776 / 1387.5;

export function between(a: View, b: View, t: number): View {
  const mix = (key: keyof View) => a[key] + (b[key] - a[key]) * t;
  return { x: mix('x'), y: mix('y'), r: mix('r'), wide: mix('wide'), at: mix('at') };
}

/** The last day of 30 free ones that start today. */
export function lastDay(today: Date): string {
  const last = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 30);
  return last.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
}
