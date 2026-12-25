/** How far behind its place a star starts when the page opens, degrees. */
const BEHIND = 120;
/** How quickly it catches up, ms. */
const CATCH_UP = 1100;

/** Where a star is on its orbit, degrees, `ms` after the opening; `speed` in degrees a second. */
export const angleAt = (start: number, speed: number, ms: number) =>
  start + (speed * ms) / 1000 - BEHIND * Math.exp(-ms / CATCH_UP);

export function pointAt(radius: number, angle: number): [x: number, y: number] {
  const a = (angle * Math.PI) / 180;
  return [radius * Math.cos(a), radius * Math.sin(a)];
}
