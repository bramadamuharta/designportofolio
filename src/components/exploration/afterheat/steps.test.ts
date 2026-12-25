import { expect, test } from 'vitest';
import { footprints, lastStep, stepsAt } from './steps';

test('before the first step every footprint is hidden', () => {
  expect(stepsAt(0)).toEqual(footprints.map(() => 1));
});

test('they come one after another, from the table to the door', () => {
  // 200 ms from one step to the next, 420 ms for one to show.
  expect(stepsAt(210)[0]).toBeCloseTo(0.5);
  expect(stepsAt(200)[1]).toBe(1);
  expect(stepsAt(620)[1]).toBe(0);
  expect(stepsAt(619)[1]).toBeGreaterThan(0);
  expect(footprints[0]!.y).toBeGreaterThan(footprints.at(-1)!.y);
});

test('at the end all of them stand', () => {
  expect(stepsAt(lastStep)).toEqual(footprints.map(() => 0));
});
