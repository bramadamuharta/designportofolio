import { describe, expect, it } from 'vitest';
import { carsAt, stepAt, STOPS } from './steps';

describe('stepAt', () => {
  it('goes on one step each length, and stays on the first and the last', () => {
    expect(stepAt(-50, 800, 5)).toBe(0);
    expect(stepAt(799, 800, 5)).toBe(0);
    expect(stepAt(800, 800, 5)).toBe(1);
    expect(stepAt(9000, 800, 5)).toBe(4);
  });
});

describe('carsAt', () => {
  it('has six cars at every step, no two in one place', () => {
    for (const step of [0, 1, 2, 3, 4]) {
      const spots = carsAt(step).map((s) => `${s.along}/${s.row}`);
      expect(new Set(spots).size).toBe(6);
    }
  });
  it('parks them in two rows while the terminal asks', () => {
    expect(carsAt(2)).toEqual([
      { along: 8, row: 1 },
      { along: 12, row: 1 },
      { along: 16, row: 1 },
      { along: 8, row: 2 },
      { along: 12, row: 2 },
      { along: 16, row: 2 },
    ]);
  });
  it('takes them out onto the road, not yet at the terminal', () => {
    const [front] = carsAt(4);
    expect(front).toEqual({ along: 80, row: 0 });
    expect(front!.along).toBeLessThan(STOPS.terminal);
  });
});

describe('the road', () => {
  it('never holds a car past either end of it', () => {
    for (const step of [0, 1, 2, 3, 4])
      for (const { along } of carsAt(step)) {
        expect(along).toBeGreaterThanOrEqual(2);
        expect(along).toBeLessThanOrEqual(98);
      }
  });
});
