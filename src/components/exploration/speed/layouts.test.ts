import { describe, expect, it } from 'vitest';
import { layouts } from './layouts';
import { trace } from './ribbon';

describe.each(['wide', 'tall'] as const)('the %s layout', (name) => {
  const { flights, shots, height, width } = layouts[name];

  it('hits every shot from the place the hero ribbon arrives at', () => {
    const [x, y] = flights.hero.points.at(-1)!;
    for (const shot of Object.values(shots)) expect(shot.points[0]!.slice(0, 2)).toEqual([x, y]);
  });

  it('keeps the ribbons on the page, top to bottom', () => {
    for (const { points } of [...Object.values(flights), ...Object.values(shots)]) {
      for (const { x, y, w } of trace(points)) {
        expect(x + w / 2).toBeLessThanOrEqual(width);
        expect(y).toBeGreaterThan(0);
        expect(y).toBeLessThan(height);
      }
    }
  });

  it('covers a ribbon from one end to the other with its pieces', () => {
    for (const { points, pieces } of Object.values(flights)) {
      const ends = pieces.map(({ from, to }) => [from, to]).sort((a, b) => a[0]! - b[0]!);
      expect(ends[0]![0]).toBe(0);
      let covered = 0;
      for (const [from, to] of ends) {
        expect(from).toBeLessThanOrEqual(covered);
        covered = Math.max(covered, to!);
      }
      expect(covered).toBe(points.length - 1);
    }
  });
});
