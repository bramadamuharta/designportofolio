import { describe, expect, it } from 'vitest';
import { LEAVE, outward, stepGone } from './arrive';

describe('outward', () => {
  it('leaves a planet in its place when it is in', () => {
    expect(outward([-0.97, -0.98], 0)).toEqual([-0.97, -0.98]);
  });

  it('pushes it straight away from the middle, well off the screen when gone', () => {
    const [x, y] = outward([-0.5, 0.5], 1);
    expect(x).toBeCloseTo(-0.9, 9);
    expect(y).toBeCloseTo(0.9, 9);
    // Earth, a little over half a screen high, is wholly off the bottom, and only just.
    expect(outward([-0.97, -0.98], 1)[1] + 0.62).toBeLessThan(-1);
    expect(outward([-0.97, -0.98], 1)[1] + 0.62).toBeGreaterThan(-1.2);
  });
});

describe('stepGone', () => {
  it('takes LEAVE seconds to go out or come in', () => {
    expect(LEAVE).toBe(1.4);
    expect(stepGone(0, 1, 0.7)).toBeCloseTo(0.5, 9);
    expect(stepGone(1, 0, 0.35)).toBeCloseTo(0.75, 9);
  });

  it('stops where it was going', () => {
    expect(stepGone(0.9, 1, 0.7)).toBe(1);
    expect(stepGone(0.1, 0, 0.7)).toBe(0);
  });
});
