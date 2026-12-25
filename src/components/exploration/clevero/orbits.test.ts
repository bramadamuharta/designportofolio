import { describe, expect, it } from 'vitest';
import { angleAt, pointAt } from './orbits';

describe('angleAt', () => {
  it('starts a third of a turn behind its place', () => {
    expect(angleAt(90, 1.5, 0)).toBeCloseTo(-30);
  });
  it('has caught up after a while and goes on at its own pace', () => {
    expect(angleAt(90, 1.5, 10_000)).toBeCloseTo(105, 1);
    expect(angleAt(90, 1.5, 20_000)).toBeCloseTo(120, 2);
  });
});

describe('pointAt', () => {
  it('counts clockwise from the right, as the screen does', () => {
    expect(pointAt(500, 0)).toEqual([500, 0]);
    const [x, y] = pointAt(500, 90);
    expect(x).toBeCloseTo(0);
    expect(y).toBeCloseTo(500);
  });
});
