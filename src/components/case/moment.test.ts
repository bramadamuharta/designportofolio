import { describe, expect, it } from 'vitest';
import { momentAt } from './moment';

describe('momentAt', () => {
  // Three moments of a day, 600px apart, their middles measured from the top of the screen.
  it('is the moment standing nearest the middle of the phone', () => {
    expect(momentAt([300, 900, 1500], 400)).toBe(0);
    expect(momentAt([-300, 300, 900], 400)).toBe(1);
  });

  it('changes half way between two moments', () => {
    expect(momentAt([99, 699], 400)).toBe(1);
    expect(momentAt([101, 701], 400)).toBe(0);
  });

  it('holds the first before the day begins and the last once it is over', () => {
    expect(momentAt([2000, 2600, 3200], 400)).toBe(0);
    expect(momentAt([-3200, -2600, -2000], 400)).toBe(2);
  });

  it('is the first when there is nothing to measure yet', () => {
    expect(momentAt([], 400)).toBe(0);
  });
});
