import { expect, it } from 'vitest';
import { reach, shutter } from './porthole';

it('reaches past the corner that is furthest', () => {
  expect(reach([300, 400], [600, 500])).toBeCloseTo(505);
});

it('opens on the way in and closes on the way out', () => {
  expect(shutter(900, 1960, 900).opened).toBe(0.1);
  expect(shutter(300, 1360, 900)).toEqual({ opened: 1, left: 1, leaving: false });
  // Half way between its two marks, 0.36 and 0.82 of the screen: a half to the power of 1.6.
  expect(shutter(-600, 531, 900).left).toBeCloseTo(0.3299, 3);
  expect(shutter(-740, 320, 900)).toEqual({ opened: 1, left: 0, leaving: true });
});
