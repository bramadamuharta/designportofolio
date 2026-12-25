import { describe, expect, it } from 'vitest';
import { drawnBy } from './scrolled';

describe('drawnBy', () => {
  it('starts when the line comes up from below', () => {
    expect(drawnBy(900, 500, 1000)).toBe(0);
    expect(drawnBy(850, 500, 1000)).toBe(0);
  });
  it('is half way when its middle is at the drawing height', () => {
    expect(drawnBy(475, 500, 1000)).toBeCloseTo(0.5);
  });
  it('is done while all of the line is still on screen', () => {
    expect(drawnBy(100, 500, 1000)).toBe(1);
    expect(drawnBy(-400, 500, 1000)).toBe(1);
  });
});
