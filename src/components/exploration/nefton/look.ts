/** Px at which a pupil has gone half of its way. */
const HALF = 200;

/** Which way a pupil goes for something `dx`, `dy` px away: 0 in the middle, 1 at the rim. */
export function lookAt(dx: number, dy: number): readonly [x: number, y: number] {
  const far = Math.hypot(dx, dy);
  return [dx / (far + HALF), dy / (far + HALF)];
}
