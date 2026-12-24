import { describe, expect, it } from 'vitest';
import { createSwipe } from './swipe';

/** Feeds a swipe one event after another, `gap` ms apart, and tells what each was taken for. */
const feed = (swipe: ReturnType<typeof createSwipe>, sizes: number[], from = 0, gap = 16) =>
  sizes.map((size, i) => swipe.add(from + i * gap, -size, 0));

/** Two fingers speeding up, as wide a move each time as the last. */
const fingers = [4, 10, 18, 27, 34, 39, 41, 42];
/** What the system sends once they are lifted: a twentieth less each time. */
const momentum = [40, 38, 36, 34, 33, 31, 29, 28, 27, 25, 24, 23, 22, 21, 19, 18];
const tail = [
  17, 16, 15, 14, 13, 12, 11, 11, 10, 9, 9, 8, 7, 7, 6, 6, 5, 5, 5, 4, 4, 4, 3, 3, 3, 3, 2, 2, 2, 2,
  2, 1, 1, 1, 1,
];

describe('createSwipe', () => {
  it('follows the fingers while they speed up, move evenly or come to rest', () => {
    const swipe = createSwipe();
    const steps = feed(swipe, [...fingers, 42, 41, 42, 41, 42, 41, 42, 38, 30, 19, 9, 3, 1]);
    expect(new Set(steps)).toEqual(new Set(['follow']));
    expect(swipe.ended(5000)).toBe(null);
  });

  it('knows by the even dying away that they were lifted, once, and then glides', () => {
    const swipe = createSwipe();
    const steps = feed(swipe, [...fingers, ...momentum]);
    const at = steps.indexOf('let go');
    // Within a tenth of a second or so of the last finger's move.
    expect(at).toBeGreaterThan(8);
    expect(at).toBeLessThan(16);
    expect(new Set(steps.slice(at + 1))).toEqual(new Set(['glide']));
  });

  it('tells the same from twice as many events, half as far each', () => {
    const swipe = createSwipe();
    const twice = [...fingers, ...momentum].flatMap((size) => [size / 2, size / 2]);
    expect(feed(swipe, twice, 0, 8)).toContain('let go');
  });

  it('lets the globe glide on when the momentum runs out by itself', () => {
    const swipe = createSwipe();
    const all = [...fingers, ...momentum, ...tail];
    feed(swipe, all);
    const last = (all.length - 1) * 16;
    expect(swipe.ended(last + 50)).toBe(null);
    expect(swipe.ended(last + 120)).toBe('over');
    expect(swipe.ended(last + 140)).toBe(null);
  });

  it('stops the globe when fingers put down again cut the momentum short', () => {
    const swipe = createSwipe();
    feed(swipe, [...fingers, ...momentum]);
    expect(swipe.ended(23 * 16 + 120)).toBe('stopped');
  });

  it('follows a new swipe at once: after a rest, harder, or the other way', () => {
    const lifted = () => {
      const swipe = createSwipe();
      feed(swipe, [...fingers, ...momentum]);
      return swipe;
    };
    expect(lifted().add(23 * 16 + 300, -5, 0)).toBe('follow');
    expect(lifted().add(24 * 16, -60, 0)).toBe('follow');
    expect(lifted().add(24 * 16, 6, 0)).toBe('follow');
  });
});
