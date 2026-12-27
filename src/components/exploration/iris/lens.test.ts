import { expect, it } from 'vitest';
import { handFor, insideAt, nearest, wallAt } from './lens';

const frame = [1000, 800] as const;
const wall = [1600, 1200] as const;

it('gives way under the hand until both ends can be reached', () => {
  expect(wallAt([0, 0], frame, wall)).toEqual([-0, -0]);
  expect(wallAt([1000, 800], frame, wall)).toEqual([-600, -400]);
  expect(wallAt([500, 200], frame, wall)).toEqual([-300, -100]);
});

it('finds the hand for a poster', () => {
  expect(handFor([800, 300], frame, wall)).toEqual([500, 200]);
});

it('keeps what is under the hand in the middle of the loupe', () => {
  // The point is 800 across and 300 down the wall: 1056 and 396 of the larger one.
  const [x, y] = insideAt([500, 200], frame, wall, 100);
  expect(x).toBeCloseTo(-956);
  expect(y).toBeCloseTo(-296);
});

it('knows the nearest poster', () => {
  expect(nearest([90, 20], [[0, 0], [100, 0], [100, 100]])).toBe(1); // prettier-ignore
});
