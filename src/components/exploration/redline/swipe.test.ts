import { expect, it } from 'vitest';
import { feel, STILL, type Swipe } from './swipe';

/** What a row of wheel events, [delta, ms], turns into. */
function ways(events: [number, number][]) {
  let swipe: Swipe = STILL;
  return events.map(([delta, time]) => {
    swipe = feel(swipe, delta, time);
    return swipe.way;
  });
}

it('waits until the fingers have gone far enough, then changes once', () => {
  expect(
    ways([
      [20, 0],
      [30, 16],
      [30, 32],
      [40, 48],
      [30, 64],
    ]),
  ).toEqual([0, 0, 1, 0, 0]);
});

it('goes the other way for the other direction', () => {
  expect(
    ways([
      [-50, 0],
      [-50, 16],
    ]),
  ).toEqual([0, -1]);
});

it('takes a new swipe after a pause', () => {
  expect(
    ways([
      [100, 0],
      [10, 100],
      [100, 400],
    ]),
  ).toEqual([1, 0, 1]);
});

it('takes a new swipe put on top of the last one running out', () => {
  expect(
    ways([
      [100, 0],
      [12, 100],
      [10, 116],
      [60, 132],
      [70, 148],
    ]),
  ).toEqual([1, 0, 0, 0, 1]);
});

it('forgets a small nudge after a pause', () => {
  expect(
    ways([
      [50, 0],
      [50, 500],
    ]),
  ).toEqual([0, 0]);
});
