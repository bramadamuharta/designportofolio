/**
 * The free lesson, "Draw your first icon": eight minutes of it are played in some
 * fifteen seconds. Everything on the sheet follows from one number, the lesson's second,
 * so playing, dragging the bar and drawing by hand are all the same thing.
 */

/** The lesson's length, s. */
export const LENGTH = 480;
/** Here the lesson stops, and the visitor draws the handle. */
export const TURN = { from: 252, to: 300 } as const;
/** How many of its seconds go by in one of ours. */
export const PACE = 32;
/** What it looks like after one minute, after five and after eight. */
export const stages = [60, 300, 480] as const;

const strokes = {
  box: [0, 20],
  circle: [22, 42],
  dashes: [44, 60],
  body: [72, 156],
  saucer: [162, 186],
  steam: [192, 236],
  handle: [TURN.from, TURN.to],
  yellow: [324, 396],
  pink: [408, 456],
} as const satisfies Record<string, readonly [from: number, to: number]>;
export type Stroke = keyof typeof strokes;

const within = (s: number, from: number, to: number) =>
  Math.min(1, Math.max(0, (s - from) / (to - from)));

export type Drawn = Record<Stroke, number> & {
  /** How much of the sketch still shows under the ink. */
  sketch: number;
  /** The stroke the pencil is on, or on its way to. */
  pen: Stroke;
  /** The one it comes from, and how far it has got through the air (1: on the paper). */
  last: Stroke | null;
  air: number;
};

export function drawnAt(s: number): Drawn {
  const names = Object.keys(strokes) as Stroke[];
  const drawn = Object.fromEntries(
    names.map((name) => [name, within(s, strokes[name][0], strokes[name][1])]),
  ) as Record<Stroke, number>;
  const pen = names.find((name) => s < strokes[name][1]) ?? 'pink';
  const last = names[names.indexOf(pen) - 1] ?? null;
  return {
    ...drawn,
    sketch: 1 - within(s, 72, 240),
    pen,
    last,
    air: last ? within(s, strokes[last][1], strokes[pen][0]) : 1,
  };
}

export const clock = (s: number) =>
  `${Math.floor(s / 60)}.${String(Math.floor(s % 60)).padStart(2, '0')}`;

export const nextStop = (s: number) => (s < TURN.from ? TURN.from : LENGTH);

/** The last stage reached, or -1. */
export const stageOf = (s: number) => stages.filter((at) => s >= at).length - 1;

/** How far off the line a hand may be, and how far ahead of the pencil. */
const REACH = 70;
const AHEAD = 0.34;

/**
 * How much of a line is drawn once the hand is at (x, y): it goes along with a hand near
 * the line, forwards only and without jumping. `points` lie evenly along the line.
 */
export function follow(
  points: readonly (readonly [x: number, y: number])[],
  done: number,
  x: number,
  y: number,
): number {
  let [best, nearest] = [done, REACH];
  points.forEach(([px, py], i) => {
    const at = i / (points.length - 1);
    const off = Math.hypot(px - x, py - y);
    if (at < done || off >= nearest) return;
    [best, nearest] = [at, off];
  });
  return best > done + AHEAD ? done : best;
}
