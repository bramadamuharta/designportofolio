import { describe, expect, it } from 'vitest';
import { carsAt, filled, legible, presence, progressAt, stepAt, STOPS } from './steps';

describe('progressAt', () => {
  it('counts in steps from the start, and never leaves the first or the last', () => {
    expect(progressAt(-50, 800, 5)).toBe(0);
    expect(progressAt(600, 800, 5)).toBe(0.75);
    expect(progressAt(9000, 800, 5)).toBe(4);
  });
});

describe('stepAt', () => {
  it('is the step nearest the middle of the screen', () => {
    expect(stepAt(0.49)).toBe(0);
    expect(stepAt(0.5)).toBe(1);
    expect(stepAt(4)).toBe(4);
  });
});

describe('filled', () => {
  it('fills one step after another, the first and last in half the way', () => {
    expect(filled(0, 0, 5)).toBe(0);
    expect(filled(0.25, 0, 5)).toBe(0.5);
    expect(filled(0.25, 1, 5)).toBe(0);
    expect(filled(1, 0, 5)).toBe(1);
    expect(filled(1, 1, 5)).toBe(0.5);
    expect(filled(3.75, 4, 5)).toBe(0.5);
    expect(filled(4, 4, 5)).toBe(1);
  });
});

describe('legible', () => {
  it('fades words out before they reach the steps above, and in as they rise from the foot', () => {
    // The steps end 200px down, the navbar begins at 800.
    expect(legible(400, 200, 800)).toBe(1);
    expect(legible(232, 200, 800)).toBe(0.5);
    expect(legible(200, 200, 800)).toBe(0);
    expect(legible(740, 200, 800)).toBe(0.5);
    expect(legible(800, 200, 800)).toBe(0);
  });
});

describe('presence', () => {
  const phone = [false, true, true, false];
  const tablet = phone.map((p) => !p);
  it('stays while the next step is on the same device', () => {
    expect(presence(1.5, phone)).toBe(1);
    expect(presence(1.5, tablet)).toBe(0);
  });
  it('lets one leave before the other is there', () => {
    expect(presence(0.28, tablet)).toBe(1);
    expect(presence(0.37, tablet)).toBeCloseTo(0.5);
    expect(presence(0.44, phone)).toBe(0);
    expect(presence(0.56, tablet)).toBe(0);
    expect(presence(0.56, phone)).toBeCloseTo(0.5);
    expect(presence(0.7, phone)).toBe(1);
  });
  it('rests on the last step', () => {
    expect(presence(3, tablet)).toBe(1);
    expect(presence(3, phone)).toBe(0);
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
      { along: 16, row: 1 },
      { along: 16, row: 2 },
      { along: 12, row: 1 },
      { along: 12, row: 2 },
      { along: 8, row: 1 },
      { along: 8, row: 2 },
    ]);
  });
  it('moves them with the scroll between two steps, the front car first', () => {
    const cars = carsAt(3.35);
    expect(cars[0]!.along).toBeCloseTo(59);
    expect(cars[5]!.along).toBeCloseTo(21);
  });
  it('never drives one car over another', () => {
    for (let at = 0; at <= 4; at += 0.02) {
      const cars = carsAt(at);
      cars.forEach((a, i) =>
        cars.slice(i + 1).forEach((b) => {
          const apart = Math.abs(a.along - b.along) >= 2.6 || Math.abs(a.row - b.row) >= 0.7;
          expect(apart, `at ${at.toFixed(2)}`).toBe(true);
        }),
      );
    }
  });
  it('takes them out onto the road, not yet at the terminal', () => {
    const [front] = carsAt(4);
    expect(front).toEqual({ along: 80, row: 0 });
    expect(front!.along).toBeLessThan(STOPS.terminal);
  });
});

describe('the road', () => {
  it('never holds a car past either end of it', () => {
    for (let step = 0; step <= 4; step += 0.1)
      for (const { along } of carsAt(step)) {
        expect(along).toBeGreaterThanOrEqual(2);
        expect(along).toBeLessThanOrEqual(98);
      }
  });
});
