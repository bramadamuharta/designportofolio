import { describe, expect, it } from 'vitest';
import { panTo, stripsOf } from './light';

describe('the hours in the room', () => {
  it('share the room when none is chosen', () => {
    expect(stripsOf(4, null)).toEqual([
      { from: 0, width: 0.25 },
      { from: 0.25, width: 0.25 },
      { from: 0.5, width: 0.25 },
      { from: 0.75, width: 0.25 },
    ]);
  });

  it('make way for the chosen one and still fill the room', () => {
    const strips = stripsOf(4, 2);
    expect(strips.map(({ width }) => width)).toEqual([0.12, 0.12, 0.64, 0.12]);
    expect(strips[2]!.from).toBeCloseTo(0.24);
    expect(strips[3]!.from + strips[3]!.width).toBeCloseTo(1);
  });
});

describe('the view of a phone', () => {
  it('has the thing in the middle', () => {
    expect(panTo(645, 675, 1600)).toBe(307.5);
  });

  it('never looks past the picture', () => {
    expect(panTo(300, 675, 1600)).toBe(0);
    expect(panTo(1415, 675, 1600)).toBe(925);
  });
});
