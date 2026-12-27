import { describe, expect, it } from 'vitest';
import { casts, coin, hole, letter, near, tick, words } from './turn';

describe('the hole into the next world', () => {
  it('stays behind the coin until the coin has turned a little', () => {
    expect(hole(0, 360, 1200)).toBeCloseTo(354.6);
    expect(hole(0.28, 360, 1200)).toBeCloseTo(354.6);
  });
  it('is a quarter open half way through its growth, and past every corner at the end', () => {
    // 354.6 + (1200 - 354.6) / 4
    expect(hole(0.64, 360, 1200)).toBeCloseTo(565.95);
    expect(hole(1, 360, 1200)).toBe(1200);
  });
});

describe('the coin', () => {
  it('shows its front up to the edge, then its back coming round', () => {
    expect(coin(0)).toMatchObject({ back: false, angle: 0, dark: 0 });
    expect(coin(0.25)).toMatchObject({ back: false, angle: -45 });
    expect(coin(0.5)).toMatchObject({ back: true, angle: 90, dark: 1 });
    expect(coin(0.75)).toMatchObject({ back: true, angle: 45 });
    expect(coin(1)).toMatchObject({ back: true, angle: 0 });
  });
});

describe('what stands in front of it', () => {
  it('leaves to the left while the next comes in from the right', () => {
    expect(casts(0)).toEqual({ leaving: -0, coming: 1.12 });
    expect(casts(1)).toEqual({ leaving: -1.45, coming: 0 });
  });
  it('is at its own size when a world stands still', () => {
    expect(near(0).leaving).toBe(1);
    expect(near(1).coming).toBe(1);
  });
});

describe('the title', () => {
  it('turns its letters over in line, and has all of them facing us at either end', () => {
    for (const i of [0, 3, 6]) {
      expect(letter(0, i, 7, false)).toBe(1);
      expect(letter(1, i, 7, false)).toBe(0);
      expect(letter(0, i, 7, true)).toBe(0);
      expect(letter(1, i, 7, true)).toBe(1);
    }
    expect(letter(0.12, 0, 7, false)).toBeCloseTo(0.5);
    expect(letter(0.12, 6, 7, false)).toBe(1);
  });
  it('is never read with the next one', () => {
    expect(letter(0.5, 6, 7, false)).toBe(0);
    expect(letter(0.5, 0, 7, true)).toBe(0);
    expect(words(0.5, false)).toBe(0);
    expect(words(0.5, true)).toBe(0);
    expect(words(1, true)).toBe(1);
  });
  it('copes with a title of one letter', () => {
    expect(letter(1, 0, 1, true)).toBe(1);
  });
});

describe('the clock that never gets on', () => {
  it('goes a step ahead and falls back, every two seconds', () => {
    expect(tick(0)).toBe(0);
    expect(tick(0.4)).toBe(5);
    expect(tick(0.8)).toBeCloseTo(2.5);
    expect(tick(1.5)).toBe(0);
    expect(tick(2.4)).toBe(5);
  });
});
