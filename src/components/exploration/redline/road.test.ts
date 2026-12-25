import { describe, expect, it } from 'vitest';
import { gear, go, hold, open, rest, settle, type Road } from './road';

/** The road as a line of cars from its first slot to its last, and the slot gone to. */
const line = ({ cars, at }: Road) => ({
  at,
  cars: Object.entries(cars)
    .map(([slot, car]) => [Number(slot), car])
    .sort(([a], [b]) => a! - b!),
});

describe('the road of cars', () => {
  it('opens with the last car behind and the second to come', () => {
    expect(line(open(0))).toEqual({
      at: 0,
      cars: [
        [-1, 4],
        [0, 0],
        [1, 1],
      ],
    });
  });

  it('goes on to the next car and has the one after it ready', () => {
    expect(line(go(open(0), 1, 0))).toEqual({
      at: 1,
      cars: [
        [0, 0],
        [1, 1],
        [2, 2],
      ],
    });
  });

  it('goes back past the first to the last', () => {
    expect(line(go(open(0), -1, 0))).toEqual({
      at: -1,
      cars: [
        [-2, 3],
        [-1, 4],
        [0, 0],
      ],
    });
  });

  it('keeps the cars still in the picture when pressed again on the way', () => {
    const twice = go(go(open(0), 1, 0), 1, 0.3);
    expect(line(twice)).toEqual({
      at: 2,
      cars: [
        [0, 0],
        [1, 1],
        [2, 2],
        [3, 3],
      ],
    });
  });

  it('deals its neighbours again once it stands', () => {
    const jumped = gear(open(0), 3, 0);
    expect(line(rest(jumped))).toEqual({
      at: 1,
      cars: [
        [0, 2],
        [1, 3],
        [2, 4],
      ],
    });
  });
});

describe('the gear lever', () => {
  it('drives forward to a higher gear, straight there', () => {
    expect(line(gear(open(1), 4, 0))).toEqual({
      at: 1,
      cars: [
        [0, 1],
        [1, 4],
        [2, 0],
      ],
    });
  });

  it('backs up to a lower gear', () => {
    expect(line(gear(open(3), 1, 0))).toEqual({
      at: -1,
      cars: [
        [-2, 0],
        [-1, 1],
        [0, 3],
      ],
    });
  });

  it('stays where it is in the same gear', () => {
    const road = open(2);
    expect(gear(road, 2, 0)).toBe(road);
  });

  it('turns back to a car that has not left the picture yet', () => {
    expect(gear(go(open(0), 1, 0), 0, 0.4).at).toBe(0);
  });

  it('never puts a car in the place of one in the picture', () => {
    // On the way from the third to the fourth, asked for the first: slot 0 is still seen.
    const road = gear(go(open(2), 1, 0), 0, 0.5);
    expect(road.at).toBe(2);
    expect(road.cars[0]).toBe(2);
    expect(road.cars[2]).toBe(0);
  });
});

describe('taking hold of a car', () => {
  it('holds the nearest one, with a car to pull in on either side', () => {
    expect(line(hold(gear(open(0), 3, 0), 0.7))).toEqual({
      at: 1,
      cars: [
        [0, 0],
        [1, 3],
        [2, 4],
      ],
    });
  });
});

describe('letting go of a car', () => {
  it('goes back when hardly moved', () => {
    expect(settle(0.1, 0, 0)).toBe(0);
  });
  it('goes on when pulled far enough, either way', () => {
    expect(settle(0.3, 0, 0)).toBe(1);
    expect(settle(-0.3, 0, 0)).toBe(-1);
  });
  it('goes on after a short, quick flick', () => {
    expect(settle(0.06, 1, 0)).toBe(1);
  });
  it('stays when pulled far and flicked back', () => {
    expect(settle(0.3, -1, 0)).toBe(0);
  });
  it('never goes further than one car', () => {
    expect(settle(0.9, 9, 0)).toBe(1);
  });
});
