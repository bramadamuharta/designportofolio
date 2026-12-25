import { describe, expect, it } from 'vitest';
import { edge, floorEdge, level, lights, line, raise, sign, spacing } from './show';

describe('the edge between two rooms', () => {
  it('sets off after the car does and is through before it stands', () => {
    expect(edge(0)).toBe(0);
    expect(edge(0.17)).toBeCloseTo(0);
    expect(edge(0.52)).toBeCloseTo(0.5);
    expect(edge(0.87)).toBeCloseTo(1);
    expect(edge(1)).toBe(1);
  });
  it('runs on over the floor away from the middle', () => {
    expect(floorEdge(0.5)).toBeCloseTo(0.5);
    expect(floorEdge(0.25)).toBeCloseTo(0);
    expect(floorEdge(1)).toBeCloseTo(1.5);
  });
  it('always lies between the car that goes and the one that comes', () => {
    for (const car of [0.5, 0.6, 0.96]) {
      const far = spacing(car);
      for (let p = 0.1; p < 1; p += 0.05) {
        const nose = 0.5 + car / 2 - (1 - p) * far;
        const tail = 0.5 - car / 2 + p * far;
        if (nose > 0) expect(edge(p)).toBeGreaterThan(nose);
        if (tail < 1) expect(edge(p)).toBeLessThan(tail);
      }
    }
  });
});

describe('a name in the floor', () => {
  it('waits until its car has nearly come to a stand', () => {
    expect(raise(0, 0.3, 0.1)).toBe(0);
    expect(raise(0, 0.1, 0.12)).toBeCloseTo(0.1);
  });
  it('goes on by itself once the car stands, and no further than up', () => {
    expect(raise(0.5, 0, 0.12)).toBeCloseTo(0.6);
    expect(raise(0.99, 0, 0.5)).toBe(1);
  });
  it('sinks as the car leaves, as far as the car has gone', () => {
    expect(raise(1, 0.21, 0.016)).toBeCloseTo(0.5);
    expect(raise(1, 0.42, 0.016)).toBe(0);
    expect(raise(1, 0.9, 0.016)).toBe(0);
  });
});

describe('its letters', () => {
  it('come up from the first to the last', () => {
    const half = [0, 1, 2, 3].map((i) => level(0.3, i, 4));
    expect(half[0]).toBeGreaterThan(half[1]!);
    expect(half[1]).toBeGreaterThan(half[3]!);
  });
  it('are all under the floor at first, and all stand before the sign does', () => {
    for (const i of [0, 1, 2]) {
      expect(level(0, i, 3)).toBe(0);
      expect(level(0.7, i, 3)).toBe(1);
    }
    expect(sign(0.35)).toBe(0);
    expect(sign(0.7)).toBeLessThan(1);
    expect(sign(1)).toBe(1);
  });
});

describe('what is said of the car', () => {
  it('comes in line by line and is gone at once', () => {
    expect(line(0.4, 0, 0)).toBeGreaterThan(line(0.4, 0, 3));
    expect(line(1, 0, 4)).toBe(1);
    expect(line(1, 0.1, 0)).toBe(0);
  });
});

describe('the lights of a room', () => {
  it('come on when its car is nearly there, and stay on while it is left', () => {
    expect(lights(0, 0.5, 0.1)).toBe(0);
    expect(lights(0, 0.1, 0.25)).toBeCloseTo(0.5);
    expect(lights(1, 0.6, 0.1)).toBe(1);
  });
  it('are off again in a room out of the picture', () => {
    expect(lights(1, 1, 0.1)).toBe(0);
  });
});
