import { describe, expect, it } from 'vitest';
import { byStart, period, type Stay } from './journey';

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
