import { describe, expect, it } from 'vitest';
import { byStart, monthOf, monthsAfter, period, stretch, yearsOn, type Stay } from './journey';

describe('period', () => {
  it('names the months in the reader’s language', () => {
    expect(period({ from: '2019-06', to: 'present' }, 'en')).toBe('Jun 2019 – Present');
    expect(period({ from: '2025-08', to: '2026-10' }, 'id')).toBe('Agu 2025 – Okt 2026');
  });

  it('says the year once when a stay began and ended in it', () => {
    expect(period({ from: '2021-03', to: '2021-06' }, 'en')).toBe('Mar – Jun 2021');
    expect(period({ from: '2025-05', to: '2025-05' }, 'id')).toBe('Mei 2025');
  });
});

describe('byStart', () => {
  it('puts the places in the order they began, oldest first', () => {
    const places: Array<{ name: string; roles: Stay[] }> = [
      { name: 'b', roles: [{ from: '2024-11', to: 'present' }] },
      {
        name: 'a',
        roles: [
          { from: '2022-10', to: '2023-06' },
          { from: '2022-05', to: '2022-09' },
        ],
      },
      { name: 'c', roles: [{ from: '2019-06', to: 'present' }] },
    ];
    expect(byStart(places).map((place) => place.name)).toEqual(['c', 'a', 'b']);
  });
});

describe('the map of the years', () => {
  // Two years, 24 months, so a year is half the map and a month 1/24 of it.
  const map = { from: '2020-01', to: '2021-12' } as const;

  it('puts a stay where it began, as long as it lasted, its last month included', () => {
    expect(stretch({ from: '2020-07', to: '2021-06' }, map, '2021-12')).toEqual({
      left: 25,
      width: 50,
    });
    expect(stretch({ from: '2021-12', to: '2021-12' }, map, '2021-12').width).toBeCloseTo(
      4.1667,
      3,
    );
  });

  it('draws a stay still going up to this month, not to the end of the map', () => {
    expect(stretch({ from: '2021-01', to: 'present' }, map, '2021-06')).toEqual({
      left: 50,
      width: 25,
    });
  });

  it('marks each year where its January stands', () => {
    expect(yearsOn(map)).toEqual([
      { year: 2020, at: 0 },
      { year: 2021, at: 50 },
    ]);
    // A year that began before the map does is left out.
    expect(yearsOn({ from: '2020-07', to: '2021-06' })).toEqual([{ year: 2021, at: 50 }]);
  });

  it('counts months on across the end of a year', () => {
    expect(monthsAfter('2026-12', 1)).toBe('2027-01');
    expect(monthsAfter('2026-03', 9)).toBe('2026-12');
    expect(monthsAfter('2026-12', 0)).toBe('2026-12');
  });

  it('reads the month from a date', () => {
    expect(monthOf(new Date(2026, 11, 23))).toBe('2026-12');
    expect(monthOf(new Date(2026, 0, 1))).toBe('2026-01');
  });
});
