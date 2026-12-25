import { describe, expect, it } from 'vitest';
import { follow, pixelsFor, priceWalk, settled, span } from './light';

describe('priceWalk', () => {
  const walk = priceWalk();
  it('comes in from outside the picture and ends in the glass', () => {
    expect(walk[0]![0]).toBeLessThan(0);
    expect(walk.at(-1)).toEqual([860, 516]);
  });
  it('is the same walk every time, and always goes to the right', () => {
    expect(priceWalk()).toEqual(walk);
    expect(walk.every(([x], i) => i === 0 || x > walk[i - 1]![0])).toBe(true);
  });
});

describe('span', () => {
  it('is how much of a part of the opening is done', () => {
    expect(span(500, 1000, 3000)).toBe(0);
    expect(span(2000, 1000, 3000)).toBe(0.5);
    expect(span(9000, 1000, 3000)).toBe(1);
  });
});

describe('follow', () => {
  it('gets there, without going past it', () => {
    let state = { at: 0, speed: 0 };
    let most = 0;
    for (let i = 0; i < 180; i++) {
      state = follow(state, 1, 1 / 60, 7);
      most = Math.max(most, state.at);
    }
    expect(state.at).toBeCloseTo(1, 3);
    expect(most).toBeLessThanOrEqual(1.0001);
    expect(settled(state, 1)).toBe(true);
  });
  it('starts gently', () => {
    expect(follow({ at: 0, speed: 0 }, 1, 1 / 60, 7).at).toBeLessThan(0.02);
  });
  it('stands a long wait between two frames', () => {
    const { at } = follow({ at: 0, speed: 0 }, 1, 5, 7);
    expect(at).toBeGreaterThanOrEqual(0);
    expect(at).toBeLessThanOrEqual(1);
  });
});

describe('pixelsFor', () => {
  it('is sharp where it fits, and never more than the most', () => {
    expect(pixelsFor(400, 400, 2, 1_000_000)).toEqual([800, 800]);
    const [w, h] = pixelsFor(1440, 900, 2, 1_600_000);
    expect(w * h).toBeLessThanOrEqual(1_600_000);
    expect(w / h).toBeCloseTo(1.6, 2);
  });
});
