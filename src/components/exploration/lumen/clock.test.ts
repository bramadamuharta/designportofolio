import { describe, expect, it } from 'vitest';
import { cityAt, isOpen, NOW, written } from './clock';

describe('written', () => {
  it('writes minutes as hours', () => {
    expect(written(0)).toBe('00.00');
    expect(written(20 * 60 + 15)).toBe('20.15');
  });
  it('goes round midnight both ways', () => {
    expect(written(24 * 60 + 15)).toBe('00.15');
    expect(written(-60)).toBe('23.00');
  });
});

describe('the four cities at 20.15 in Jakarta', () => {
  it('has their own time', () => {
    expect(NOW).toBe(1215);
    expect(cityAt('sydney', NOW)).toBe('00.15');
    expect(cityAt('tokyo', NOW)).toBe('22.15');
    expect(cityAt('london', NOW)).toBe('13.15');
    expect(cityAt('newyork', NOW)).toBe('08.15');
  });
  it('is open in London and New York only', () => {
    expect(isOpen('sydney', NOW)).toBe(false);
    expect(isOpen('tokyo', NOW)).toBe(false);
    expect(isOpen('london', NOW)).toBe(true);
    expect(isOpen('newyork', NOW)).toBe(true);
  });
});

describe('isOpen', () => {
  it('opens on the minute and closes on the minute', () => {
    expect(isOpen('tokyo', 7 * 60 - 1)).toBe(false);
    expect(isOpen('tokyo', 7 * 60)).toBe(true);
    expect(isOpen('tokyo', 16 * 60)).toBe(false);
  });
  it('keeps New York open past midnight', () => {
    expect(isOpen('newyork', 2 * 60)).toBe(true);
    expect(isOpen('newyork', 5 * 60)).toBe(false);
  });
});
