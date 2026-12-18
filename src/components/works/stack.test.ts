import { describe, expect, it } from 'vitest';
import {
  copiesFor,
  entranceAt,
  hiddenShare,
  nearestTo,
  offsetOf,
  poseAt,
  readFilters,
  settleOn,
  writeFilters,
} from './stack';

describe('offsetOf', () => {
  it('is 0 in front, below zero for the ones passed, over it for the ones to come', () => {
    expect(offsetOf(2, 2, 6)).toBe(0);
    expect(offsetOf(1, 2, 6)).toBe(-1);
    expect(offsetOf(3, 2, 6)).toBe(1);
    expect(offsetOf(3, 2.25, 6)).toBe(0.75);
  });

  it('goes round without an end, forwards and backwards', () => {
    expect(offsetOf(5, 0, 6)).toBe(-1);
    expect(offsetOf(0, 5.5, 6)).toBe(0.5);
    expect(offsetOf(2, 602, 6)).toBe(0);
    expect(offsetOf(0, -599, 6)).toBe(-1);
  });
});

describe('poseAt', () => {
  it('stands the front card full size, upright and undimmed', () => {
    expect(poseAt(0, 6)).toEqual({ lift: 0, peek: 0, scale: 1, tilt: 0, dim: 0, show: 1 });
  });

  it('keeps the same small edge of a neighbour in sight above and below', () => {
    // Lower by half of what it lost in height, then one peek further.
    const below = poseAt(1, 6);
    const above = poseAt(-1, 6);
    expect(below.scale).toBeCloseTo(0.94, 9);
    expect(below.lift).toBeCloseTo(0.03, 9);
    expect(below.peek).toBeCloseTo(1, 9);
    expect(above.lift).toBeCloseTo(-0.03, 9);
    expect(above.peek).toBeCloseTo(-1, 9);
    // The second one behind shows less again.
    expect(poseAt(2, 6).peek).toBeCloseTo(1.7, 9);
  });

  it('clears the two cards of each other half way, where they change places', () => {
    const rising = poseAt(0.5, 6);
    const leaving = poseAt(-0.5, 6);
    expect(rising.lift).toBeCloseTo(0.455, 9);
    expect(leaving.lift).toBeCloseTo(-0.455, 9);
    // Leaning away from the middle: the top of the one above, the foot of the one below.
    expect(leaving.tilt).toBeCloseTo(16, 9);
    expect(rising.tilt).toBeCloseTo(-16, 9);
  });

  it('fades a card out before it has to come round to the other side', () => {
    expect(poseAt(2, 6).show).toBe(1);
    expect(poseAt(3, 6).show).toBe(0);
    // One work laid out twice: nothing peeks out, but both show half way.
    expect(poseAt(1, 2).show).toBe(0);
    expect(poseAt(0.5, 2).show).toBe(1);
  });
});

describe('hiddenShare', () => {
  it('cuts away all of a neighbour at rest: what peeks out is added on top', () => {
    expect(hiddenShare(1, 0, 6)).toBeCloseTo(1, 9);
    expect(hiddenShare(-2, 0, 6)).toBeCloseTo(1, 9);
  });

  it('cuts nothing but a sliver once the two cards have cleared each other', () => {
    // Centres 0.91 of a height apart, each 0.97 high: 0.06 still overlaps.
    expect(hiddenShare(0.5, -0.5, 6)).toBeCloseTo(0.06 / 0.97, 9);
    expect(hiddenShare(0.6, -0.4, 6)).toBeLessThan(0.12);
  });
});

describe('entranceAt', () => {
  it('starts with nothing, the card in front first, the ones behind later', () => {
    expect(entranceAt(0)).toEqual({ front: 0, behind: 0 });
    expect(entranceAt(450)).toEqual({ front: 0.875, behind: 0 });
    expect(entranceAt(1400)).toEqual({ front: 1, behind: 0.875 });
  });

  it('rests once the ones behind are out', () => {
    expect(entranceAt(2100)).toEqual({ front: 1, behind: 1 });
    expect(entranceAt(5000)).toEqual({ front: 1, behind: 1 });
  });
});

describe('settleOn', () => {
  it('goes on to the next card after an eighth of the way, in either direction', () => {
    expect(settleOn(0.15, 0)).toBe(1);
    expect(settleOn(2.7, 3)).toBe(2);
  });

  it('falls back when hardly moved', () => {
    expect(settleOn(0.1, 0)).toBe(0);
    expect(settleOn(2.9, 3)).toBe(3);
  });

  it('has no first or last card to stop at', () => {
    expect(settleOn(5.6, 5)).toBe(6);
    expect(settleOn(-0.4, 0)).toBe(-1);
  });
});

describe('nearestTo', () => {
  it('finds the shorter way round to a card', () => {
    expect(nearestTo(5, 0, 6)).toBe(-1);
    expect(nearestTo(1, 5, 6)).toBe(7);
    expect(nearestTo(4, 124, 6)).toBe(124);
  });

  it('goes back when both ways are as long', () => {
    expect(nearestTo(3, 0, 6)).toBe(-3);
  });
});

describe('copiesFor', () => {
  it('repeats a list too short to go round by itself', () => {
    expect(copiesFor(1)).toBe(2);
    expect(copiesFor(2)).toBe(2);
    expect(copiesFor(3)).toBe(1);
    expect(copiesFor(6)).toBe(1);
  });

  it('has nothing to repeat in an empty list', () => {
    expect(copiesFor(0)).toBe(1);
  });
});

describe('the filters in the address', () => {
  it('reads what is there and falls back on anything unknown', () => {
    expect(readFilters(new URLSearchParams('view=grid&platform=web'))).toEqual({
      view: 'grid',
      platform: 'web',
    });
    expect(readFilters(new URLSearchParams('view=cube&platform=watch'))).toEqual({
      view: 'list',
      platform: 'all',
    });
  });

  it('writes only what differs from the plain page', () => {
    expect(writeFilters({ view: 'list', platform: 'all' })).toBe('');
    expect(writeFilters({ view: 'grid', platform: 'mobile' })).toBe('?view=grid&platform=mobile');
  });
});
