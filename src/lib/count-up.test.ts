import { describe, expect, it } from 'vitest';
import { countUpAt } from '@/lib/count-up';

describe('countUpAt', () => {
  it('starts at zero', () => {
    expect(countUpAt(80, 0, 1000)).toBe(0);
  });

  it('is most of the way there halfway through (eases out)', () => {
    // 1 − (1 − 0.5)³ = 0.875
    expect(countUpAt(80, 500, 1000)).toBe(70);
  });

  it('lands exactly on the target and stays there', () => {
    expect(countUpAt(80, 1000, 1000)).toBe(80);
    expect(countUpAt(80, 4000, 1000)).toBe(80);
  });
});
