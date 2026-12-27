import { describe, expect, it } from 'vitest';
import { exposed, from, lightsOut, stopAt, turned, within } from './dial';

describe('the ring of the lens', () => {
  it('has every stop a turn of 54 degrees from the next', () => {
    expect(from(2, 2)).toBe(0);
    expect(from(0, 2)).toBe(-108);
    expect(from(4, 1)).toBe(162);
  });
  it('gives only a little past its ends', () => {
    expect(within(1.7)).toBe(1.7);
    expect(within(4.3)).toBeCloseTo(4.1896, 3);
    expect(within(-50)).toBeCloseTo(-0.3, 3);
  });
  it('comes to a stop, a thrown one further on, never past the last', () => {
    expect(stopAt(1.4, 0)).toBe(1);
    expect(stopAt(1.4, 3)).toBe(2);
    expect(stopAt(3.8, 9)).toBe(4);
    expect(stopAt(-0.2, -5)).toBe(0);
  });
  it('knows which way a hand went round the back', () => {
    expect(turned(170, -170)).toBe(20);
    expect(turned(-170, 170)).toBe(-20);
    expect(turned(10, 40)).toBe(30);
  });
  it('shows one picture at a time at rest, and both dimly half way', () => {
    expect(exposed(0)).toBe(1);
    expect(exposed(0.5)).toBe(0.5);
    expect(exposed(-1)).toBe(0);
  });
  it('says when the lights go out, past midnight as well', () => {
    expect(lightsOut(new Date(2026, 11, 27, 21, 46), 94)).toBe('23.20');
    expect(lightsOut(new Date(2026, 11, 27, 23, 50), 22)).toBe('00.12');
  });
});
