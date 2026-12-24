import { describe, expect, it } from 'vitest';
import { matches, order, places, readAt, reading, saidAt, SCREEN, type PieceName } from './reading';

describe('reading one number as one sentence', () => {
  it('reads the five pieces one after the other, then the whole of it', () => {
    expect(order).toEqual(['right', 'strike', 'date', 'price', 'shares']);
    expect(reading.map((beat) => beat.read)).toEqual([0, 1, 2, 3, 4, 5, 5]);
  });

  it('knows what is being read, and what has been', () => {
    expect(readAt(reading[0]!)).toEqual({ now: null, read: [] });
    expect(readAt(reading[1]!)).toEqual({ now: 'right', read: ['right'] });
    expect(readAt(reading[3]!)).toEqual({ now: 'date', read: ['right', 'strike', 'date'] });
    expect(readAt(reading[6]!)).toEqual({
      now: null,
      read: ['right', 'strike', 'date', 'price', 'shares'],
    });
  });

  it('says nothing in a blank until its piece is read', () => {
    const strike = { at: 'strike', says: '$5,385' } as const;
    expect(saidAt(strike, ['right'])).toBeNull();
    expect(saidAt(strike, ['right', 'strike'])).toBe('$5,385');
  });

  it('turns the price of a share into that of the contract once it is known to cover 100', () => {
    const price = { at: 'price', says: '$95.90', then: '$9,590' } as const;
    const read = (n: number) => order.slice(0, n) as PieceName[];
    expect(saidAt(price, read(3))).toBeNull();
    expect(saidAt(price, read(4))).toBe('$95.90');
    expect(saidAt(price, read(5))).toBe('$9,590');
  });

  it('finds every piece that stands on a screen inside that screen', () => {
    for (const mode of ['basic', 'advanced'] as const) {
      expect(Object.keys(places[mode])).toEqual(['right', 'strike', 'date', 'price']);
      for (const { x, y, width, height } of Object.values(places[mode])) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x + width).toBeLessThanOrEqual(SCREEN.width);
        expect(y + height).toBeLessThanOrEqual(SCREEN.height);
      }
    }
  });

  it('finds the four pieces that stand on both screens, in the same order', () => {
    expect(matches.map((match) => match.now)).toEqual([null, 'right', 'strike', 'date', 'price']);
  });

  it('leaves time to read, and goes round in under forty seconds', () => {
    for (const beat of reading.slice(1)) expect(beat.for).toBeGreaterThanOrEqual(4000);
    expect(reading.reduce((sum, beat) => sum + beat.for, 0)).toBeLessThan(40000);
  });
});
