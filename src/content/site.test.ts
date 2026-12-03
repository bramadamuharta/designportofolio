import { describe, expect, it } from 'vitest';
import { journey, periodOf } from '@/content/site';

const stop = (from: string) => ({ ...journey.stops[0]!, from });

describe('periodOf', () => {
  it('shows one year for a job that began and ended in the same year', () => {
    expect(periodOf(stop('2025'), '2025')).toBe('2025');
  });

  it('shows the range otherwise', () => {
    expect(periodOf(stop('2019'), 'Present')).toBe('2019 – Present');
  });
});
