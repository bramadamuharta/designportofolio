/**
 * The planets behind Exploration coming and going with the view (Brama,
 * 2026-12-18): out of the List into the Grid they fly off the screen, and back
 * in they come from outside it. Pure numbers, drawn by drift.ts.
 */

/** Seconds to go out, or to come in. */
export const LEAVE = 1.4;
/** How much farther from the middle a planet stands when it is gone. */
const FAR = 0.8;

/**
 * Where a planet stands, `at` on the screen (−1 to 1 across and up from the
 * middle) when in place, pushed straight outward as `gone` goes from 0 to 1.
 */
export function outward(at: readonly [number, number], gone: number): [number, number] {
  const k = 1 + FAR * gone;
  return [at[0] * k, at[1] * k];
}

/** How far gone it is a moment later, on its way to `to` (0 in, 1 out), at an even pace. */
export function stepGone(gone: number, to: number, seconds: number): number {
  const step = seconds / LEAVE;
  return to > gone ? Math.min(to, gone + step) : Math.max(to, gone - step);
}
