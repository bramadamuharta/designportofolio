import { describe, expect, it } from 'vitest';
import { depthOf, ENTRY, GOAL, lineRange, money, price, riskAt } from './risk';

describe('riskAt', () => {
  it('turns the line into money: ten ounces, so ten dollars for every dollar', () => {
    expect(riskAt(2644.1)).toBe(-42);
    expect(riskAt(GOAL)).toBe(84);
    expect(riskAt(ENTRY)).toBe(0);
  });
  it('has no leftovers of a cent', () => {
    expect(riskAt(2640.7)).toBe(-76);
    expect(riskAt(2647.7)).toBe(-6);
  });
});

describe('depthOf', () => {
  it('puts the line and the goal where the design has them', () => {
    expect(depthOf(2644.1)).toBeCloseTo(70);
    expect(depthOf(GOAL)).toBeCloseTo(-140);
  });
  it('keeps the whole range between the price and the words under it', () => {
    expect(depthOf(lineRange.max)).toBeCloseTo(10);
    expect(depthOf(lineRange.min)).toBeCloseTo(130);
  });
});

describe('how it is written', () => {
  it('writes a price with its thousands and two decimals', () => {
    expect(price(2644.1)).toBe('2,644.10');
  });
  it('writes money with its sign in front of the dollar', () => {
    expect(money(-42)).toBe('–$42.00');
    expect(money(84)).toBe('+$84.00');
    expect(money(76, false)).toBe('$76.00');
  });
});
