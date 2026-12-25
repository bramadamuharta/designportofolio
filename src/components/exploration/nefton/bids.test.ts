import { describe, expect, it } from 'vitest';
import { answered, clock, nextBid, placed, type Bid } from './bids';

const bids: Bid[] = [
  { who: 'Ivo', eth: 3.4 },
  { who: 'Sena', eth: 3.1 },
  { who: 'Theo', eth: 2.75 },
];

describe('the auction', () => {
  it('asks a tenth more than the highest', () => {
    expect(nextBid(bids)).toBe(3.5);
    expect(nextBid([{ who: 'Ivo', eth: 3.6 }])).toBe(3.7);
  });
  it('puts a good bid on top', () =>
    expect(placed(bids, 'You', 3.5).map(({ who }) => who)).toEqual(['You', 'Ivo', 'Sena', 'Theo']));
  it('keeps one bid for each', () => {
    const twice = placed(placed(bids, 'You', 3.5), 'You', 3.8);
    expect(twice.map(({ who, eth }) => [who, eth])).toEqual([
      ['You', 3.8],
      ['Ivo', 3.4],
      ['Sena', 3.1],
      ['Theo', 2.75],
    ]);
  });
  it('leaves things as they are for a bid too low, or none', () => {
    expect(placed(bids, 'You', 3.45)).toBe(bids);
    expect(placed(bids, 'You', Number.NaN)).toBe(bids);
  });
  it('is answered until it goes past what the other will pay', () => {
    expect(answered(placed(bids, 'You', 3.5), 'Ivo', 4.1)[0]).toEqual({ who: 'Ivo', eth: 3.6 });
    const high = placed(bids, 'You', 4.1);
    expect(answered(high, 'Ivo', 4.1)).toBe(high);
    expect(answered(bids, 'Ivo', 4.1)).toBe(bids);
  });
  it('tells the time that is left', () => {
    expect(clock(8076)).toBe('02:14:36');
    expect(clock(59)).toBe('00:00:59');
    expect(clock(-3)).toBe('00:00:00');
  });
});
