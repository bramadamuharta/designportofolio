/**
 * The six cars on their way from the main parking to the terminal (Haul.tsx,
 * Road.tsx), step by step. Pure numbers: how far along the road each stands, in
 * percent of its width, and how far below it, in rows of the parking lot; and
 * what each part of the stage does as the page scrolls. A `progress` of 1.5 is
 * half way between the second step and the third.
 */
export const STOPS = { pdct: 12, sayap: 50, terminal: 92 } as const;

/** How far `value` is between two others, from 0 to 1. */
const ramp = (value: number, from: number, to: number) =>
  Math.min(1, Math.max(0, (value - from) / (to - from)));

/** How far the haul is, in steps, from how far the page has moved past its start. */
export const progressAt = (travelled: number, length: number, count: number) =>
  Math.min(count - 1, Math.max(0, travelled / length));

/** Which step is being read. */
export const stepAt = (progress: number) => Math.round(progress);

/** How full a step's own bar is. Nothing comes before the first or after the last, so those take half the way. */
export const filled = (progress: number, step: number, count: number) =>
  ramp(progress, step === 0 ? 0 : step - 0.5, step === count - 1 ? step : step + 0.5);

/** How clearly a step's words show with their top this far down the screen: gone where the steps end (`above`), and coming in over the navbar (`below`). */
export const legible = (top: number, above: number, below: number) =>
  Math.min(ramp(top, above, above + 64), ramp(below - top, 0, 120));

/** How far a device is in its place: one leaves before the other has come. `on` says at which steps it stands there. */
export function presence(progress: number, on: readonly boolean[]) {
  const step = Math.floor(progress);
  const here = on[step]!;
  const next = on[step + 1] ?? here;
  const way = progress - step;
  if (here === next) return here ? 1 : 0;
  return here ? 1 - ramp(way, 0.28, 0.46) : ramp(way, 0.46, 0.66);
}

export type Spot = { along: number; row: number };

/** Where a car stands at a step: arriving at the gate, parked (while the terminal looks and asks), leaving, on the way. They park in pairs, so that none has to pass another on its way in or out. */
function spotAt(step: number, i: number): Spot {
  const back = Math.floor(i / 2) * 4;
  const near = i % 2 === 0;
  if (step === 1 || step === 2) return { along: STOPS.pdct + 4 - back, row: near ? 1 : 2 };
  if (step <= 0)
    return near ? { along: 10 - back, row: 0 } : { along: STOPS.pdct + 4 - back, row: 1 };
  return { along: (step === 3 ? 38 : 80) - i * 4, row: 0 };
}

/** The six cars, the front one first. Between two steps they are on their way, each setting off a little after the last. */
export function carsAt(progress: number): Spot[] {
  const step = Math.floor(progress);
  return Array.from({ length: 6 }, (_, i) => {
    const from = spotAt(step, i);
    const way = ramp(progress - step, i * 0.06, i * 0.06 + 0.7);
    if (way === 0) return from;
    const to = spotAt(step + 1, i);
    return {
      along: from.along + (to.along - from.along) * way,
      row: from.row + (to.row - from.row) * way,
    };
  });
}
