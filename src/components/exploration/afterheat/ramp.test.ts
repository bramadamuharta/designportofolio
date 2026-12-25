import { expect, test } from 'vitest';
import { rampAt } from './ramp';

test('cold is the ground of the page', () => {
  expect(rampAt(0)).toEqual([2, 4, 22]);
  expect(rampAt(-1)).toEqual([2, 4, 22]);
});

test('the hottest is pale, and nothing is hotter', () => {
  expect(rampAt(1)).toEqual([255, 210, 172]);
  expect(rampAt(1.7)).toEqual([255, 210, 172]);
});

test('a stop has its own colour, and halfway between two is their middle', () => {
  expect(rampAt(0.34)).toEqual([18, 115, 180]);
  // Between 0.16 (4, 21, 56) and 0.34 (18, 115, 180).
  expect(rampAt(0.25)).toEqual([11, 68, 118]);
});
