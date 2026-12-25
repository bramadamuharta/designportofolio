import { describe, expect, it } from 'vitest';
import { eth, share } from './eth';

describe('prices', () => {
  it('have two figures after the point, or three when they need them', () => {
    expect(eth(3.4)).toBe('3.40');
    expect(eth(0.095)).toBe('0.095');
    expect(eth(0.1 + 0.2)).toBe('0.30');
  });
  it('give the maker the whole first sale and a tenth of the others', () =>
    expect([0.4, 0.95, 1.6, 1.84].map((price, i) => eth(share(price, i)))).toEqual([
      '0.40',
      '0.095',
      '0.16',
      '0.184',
    ]));
});
