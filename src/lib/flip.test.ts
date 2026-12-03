import { describe, expect, it } from 'vitest';
import { centreOf, fitScale, invert } from '@/lib/flip';

describe('centreOf', () => {
  it('takes the centre of a rect and keeps the size it is given', () => {
    // A tilted print: its rect is 120 × 90 at (100, 50), its untilted size 110 × 80.
    expect(centreOf({ left: 100, top: 50, width: 120, height: 90 }, 110, 80)).toEqual({
      cx: 160,
      cy: 95,
      w: 110,
      h: 80,
    });
  });

  it('uses the rect size when no size is given', () => {
    expect(centreOf({ left: 0, top: 0, width: 40, height: 20 })).toEqual({
      cx: 20,
      cy: 10,
      w: 40,
      h: 20,
    });
  });
});

describe('invert', () => {
  it('gives the move and scale that put an element laid out at `to` over `from`', () => {
    const from = { cx: 200, cy: 300, w: 100, h: 50 };
    const to = { cx: 700, cy: 400, w: 400, h: 200 };
    expect(invert(from, to)).toEqual({ x: -500, y: -100, scaleX: 0.25, scaleY: 0.25 });
  });

  it('scales each axis on its own', () => {
    const from = { cx: 0, cy: 0, w: 100, h: 100 };
    const to = { cx: 0, cy: 0, w: 200, h: 400 };
    expect(invert(from, to)).toMatchObject({ scaleX: 0.5, scaleY: 0.25 });
  });
});

describe('fitScale', () => {
  const view = { width: 1440, height: 900 };

  it('grows a small sheet up to the cap', () => {
    // 1440·0.9/300 = 4.32 and 900·0.72/200 = 3.24 both exceed the 1.9 cap.
    expect(fitScale({ w: 300, h: 200 }, view, { max: 1.9, width: 0.9, height: 0.72 })).toBe(1.9);
  });

  it('stops where the sheet would fill its share of the screen', () => {
    // Height limits first: 900·0.72/500 = 1.296; width allows 1440·0.9/600 = 2.16.
    expect(fitScale({ w: 600, h: 500 }, view, { max: 1.9, width: 0.9, height: 0.72 })).toBeCloseTo(
      1.296,
    );
  });
});
