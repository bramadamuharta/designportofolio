import { describe, expect, it } from 'vitest';
import { lookAt } from './look';

describe('a pupil', () => {
  it('rests in the middle when looked straight at', () => expect(lookAt(0, 0)).toEqual([0, 0]));
  it('goes toward what it looks at, less and less the farther that is', () => {
    expect(lookAt(200, 0)[0]).toBeCloseTo(0.5);
    expect(lookAt(-600, 0)[0]).toBeCloseTo(-0.75);
    expect(lookAt(0, 200)[1]).toBeCloseTo(0.5);
  });
  it('never leaves the eye', () => {
    const [x, y] = lookAt(9000, 9000);
    expect(Math.hypot(x, y)).toBeLessThan(1);
  });
});
