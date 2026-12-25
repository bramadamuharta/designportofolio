import { describe, expect, it } from 'vitest';
import { sheetAt } from './sheets';

describe('the tear-off calendar', () => {
  it('opens on Monday 21 December 2026', () => {
    expect(sheetAt(0)).toEqual({ day: 0, date: 21, month: 11, year: 2026 });
  });

  it('has yesterday, a real Sunday, already torn off', () => {
    expect(sheetAt(-1)).toEqual({ day: 6, date: 20, month: 11, year: 2026 });
  });

  it('goes on into the new year', () => {
    expect(sheetAt(10)).toEqual({ day: 3, date: 31, month: 11, year: 2026 });
    expect(sheetAt(11)).toEqual({ day: 4, date: 1, month: 0, year: 2027 });
  });

  it('knows a leap year', () => {
    // 29 February 2028 is a Tuesday, 435 days on.
    expect(sheetAt(435)).toEqual({ day: 1, date: 29, month: 1, year: 2028 });
  });
});
