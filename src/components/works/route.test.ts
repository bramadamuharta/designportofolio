import { describe, expect, it } from 'vitest';
import { routePlace } from './route';

describe('routePlace', () => {
  // Six planets over the first four-fifths of fifteen screens: one every two, the first at one.
  const at = (i: number, travelled: number, wide = true) =>
    routePlace({ i, count: 6, travelled, total: 15, size: 0.3, wide });

  it('stands a planet halfway up the screen, out past the words, when its stop is reached', () => {
    const place = at(0, 1);
    expect(place.x).toBe(1.02);
    expect(place.y).toBe(0);
    expect(place.size).toBeCloseTo(0.3, 9);
    expect(place.shown).toBe(true);
  });

  it('stops a planet where the page asks, beside its own chapter', () => {
    // Planet 2 would stop at screen 5; its chapter starts at screen 8.4.
    const place = routePlace({
      i: 2,
      count: 6,
      travelled: 8.4,
      total: 15,
      size: 0.3,
      wide: true,
      stop: 8.4,
    });
    expect(place.y).toBe(0);
    expect(
      routePlace({ i: 2, count: 6, travelled: 5, total: 15, size: 0.3, wide: true, stop: 8.4 })
        .shown,
    ).toBe(false);
  });

  it('leaves out a planet the page has no chapter for', () => {
    // Five chapters, six planets: spread evenly, the sixth would stand at screen 11.
    const place = routePlace({
      i: 5,
      count: 6,
      travelled: 11,
      total: 15,
      size: 0.3,
      wide: true,
      stop: null,
    });
    expect(place.shown).toBe(false);
  });

  it('keeps a planet on the side its route gives it', () => {
    expect(
      routePlace({ i: 1, count: 6, travelled: 3, total: 15, size: 0.3, wide: true, side: 1 }).x,
    ).toBe(1.02);
  });

  it('puts every other planet on the other side', () => {
    expect(at(1, 3).x).toBe(-1.02);
  });

  it('rises at half the pace of the page, so it reads as far behind the words', () => {
    // A screen before its stop it is a screen's half-height below the middle.
    expect(at(0, 0).y).toBeCloseTo(-1, 9);
    expect(at(0, 1.5).y).toBeCloseTo(0.5, 9);
  });

  it('grows a little as it is passed', () => {
    expect(at(0, 0).size).toBeLessThan(at(0, 2).size);
  });

  it('has passed the last planet by the end of the page, which is left to the open sky', () => {
    expect(at(5, 15).shown).toBe(false);
  });

  it('is left out while it is off the screen', () => {
    expect(at(2, 0).shown).toBe(false);
    expect(at(0, 4.5).shown).toBe(false);
  });

  it('stands nearer the edge and smaller on an upright screen', () => {
    const place = at(0, 1, false);
    expect(place.x).toBe(1);
    expect(place.size).toBeCloseTo(0.21, 9);
  });
});
