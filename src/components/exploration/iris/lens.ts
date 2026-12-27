/**
 * The loupe over the wall of posters. The wall is larger than its frame and gives way under
 * the hand, so that every poster can be reached: with the hand at the frame's left edge the
 * wall stands at its own, and the same on the right. `Pair` is across and down, px.
 */
export type Pair = readonly [x: number, y: number];

/** How much larger things are under the loupe. */
export const LARGER = 1.32;

/** Where the wall stands for a hand at `hand`. */
export function wallAt(hand: Pair, frame: Pair, wall: Pair): Pair {
  const one = (i: 0 | 1) => -(wall[i] - frame[i]) * (hand[i] / frame[i]);
  return [one(0), one(1)];
}

/** Where the hand has to be for this point of the wall to be under it. */
export function handFor(point: Pair, frame: Pair, wall: Pair): Pair {
  return [(point[0] / wall[0]) * frame[0], (point[1] / wall[1]) * frame[1]];
}

/** Where the larger wall inside the loupe stands, for the same point to stay in its middle. */
export function insideAt(hand: Pair, frame: Pair, wall: Pair, r: number): Pair {
  const [x, y] = wallAt(hand, frame, wall);
  return [r - (hand[0] - x) * LARGER, r - (hand[1] - y) * LARGER];
}

/** Which of these points is nearest. */
export function nearest([x, y]: Pair, points: readonly Pair[]): number {
  const far = points.map(([a, b]) => (a - x) ** 2 + (b - y) ** 2);
  return far.indexOf(Math.min(...far));
}
