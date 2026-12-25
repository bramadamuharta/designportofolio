import { describe, expect, it } from 'vitest';
import { arc, outline, reach, reachKeys, sampleAt, trace, type Point } from './ribbon';

const down: Point[] = [
  [0, 0, 10],
  [0, 100, 10],
];
// Down 100, back up 50, then down to 200.
const loop: Point[] = [
  [0, 0, 10],
  [0, 100, 10],
  [40, 50, 10],
  [80, 200, 10],
];

describe('trace', () => {
  it('runs through its points and measures the way', () => {
    const line = trace(down);
    expect(line[0]).toMatchObject({ x: 0, y: 0, s: 0 });
    expect(line.at(-1)!.y).toBe(100);
    expect(line.at(-1)!.s).toBeCloseTo(100, 6);
  });
});

describe('sampleAt', () => {
  it('finds the place, the width and the heading', () => {
    const at = sampleAt(trace(down), 50);
    expect(at.x).toBeCloseTo(0, 6);
    expect(at.y).toBeCloseTo(50, 6);
    expect(at.w).toBe(10);
    // Down the page is 90 degrees.
    expect(at.angle).toBeCloseTo(90, 6);
  });

  it('stays on the line when asked for a place off its ends', () => {
    const line = trace(down);
    expect(sampleAt(line, -20).y).toBe(0);
    expect(sampleAt(line, 500).y).toBeCloseTo(100, 6);
  });
});

describe('outline', () => {
  it('is as wide as the ribbon and stops where it is told', () => {
    const numbers = outline(trace(down), 0, 40)
      .match(/-?[\d.]+/g)!
      .map(Number);
    const xs = numbers.filter((_, i) => i % 2 === 0);
    const ys = numbers.filter((_, i) => i % 2 === 1);
    expect([Math.min(...xs), Math.max(...xs)]).toEqual([-5, 5]);
    expect([Math.min(...ys), Math.max(...ys)]).toEqual([0, 40]);
  });

  it('draws nothing when there is nothing to draw', () => {
    expect(outline(trace(down), 40, 40)).toBe('');
    expect(outline(trace(down), 60, 40)).toBe('');
  });
});

describe('reach', () => {
  it('follows a straight fall exactly', () => {
    const line = trace(down);
    expect(reach(line, reachKeys(line), 25)).toBeCloseTo(25, 4);
  });

  it('is nothing before the ribbon starts and all of it past its end', () => {
    const line = trace(loop);
    const keys = reachKeys(line);
    expect(reach(line, keys, -1)).toBe(0);
    expect(reach(line, keys, 201)).toBeCloseTo(line.at(-1)!.s, 6);
  });

  it('only ever goes forward, also where the ribbon climbs', () => {
    const line = trace(loop);
    const keys = reachKeys(line);
    expect(keys).toEqual([...keys].sort((a, b) => a - b));
    let last = 0;
    for (let y = 1; y <= 200; y++) {
      const s = reach(line, keys, y);
      expect(s).toBeGreaterThan(last);
      last = s;
    }
  });
});

describe('arc', () => {
  it('starts and ends where the shot does', () => {
    const points = arc([0, 0], [0, 40], [100, 40], [100, 0], [4, 8, 6]);
    expect(points[0]).toEqual([0, 0, 4]);
    expect(points.at(-1)).toEqual([100, 0, 6]);
    // The top of a symmetrical arc is three quarters of its handles' height.
    expect(points[Math.floor(points.length / 2)]).toEqual([50, 30, 8]);
  });
});
