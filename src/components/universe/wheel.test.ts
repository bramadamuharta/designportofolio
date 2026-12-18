import { describe, expect, it } from 'vitest';
import { swipeTurn, wheelKind } from './wheel';

const wheel = (over: Partial<Parameters<typeof wheelKind>[0]>) => ({
  ctrlKey: false,
  deltaMode: 0,
  deltaX: 0,
  deltaY: 0,
  ...over,
});

describe('wheelKind', () => {
  it('zooms on a pinch, which reaches the page as a wheel with Ctrl held', () => {
    expect(wheelKind(wheel({ ctrlKey: true, deltaY: 3.2, wheelDeltaY: -9.6 }))).toBe('zoom');
  });

  it('turns on a two-finger swipe: the old delta is three times the new one, or it goes sideways', () => {
    expect(wheelKind(wheel({ deltaY: 7, wheelDeltaY: -21 }))).toBe('turn');
    expect(wheelKind(wheel({ deltaX: -4, deltaY: 0, wheelDeltaY: 0 }))).toBe('turn');
  });

  it("zooms on a mouse's wheel, whose old delta comes in steps of 120", () => {
    expect(wheelKind(wheel({ deltaY: 100, wheelDeltaY: -120 }))).toBe('zoom');
    expect(wheelKind(wheel({ deltaY: -4, wheelDeltaY: 120 }))).toBe('zoom');
  });

  it('zooms on a wheel counted in lines (a mouse in Firefox), and turns on pixels without the old delta', () => {
    expect(wheelKind(wheel({ deltaMode: 1, deltaY: 3 }))).toBe('zoom');
    expect(wheelKind(wheel({ deltaY: 12 }))).toBe('turn');
  });
});

describe('swipeTurn', () => {
  it('turns as far as dragging the same distance the other way would', () => {
    // A tenth of the screen's height across is a tenth of half a round, π/10.
    const turn = swipeTurn(100, -50, 1000);
    expect(turn.theta).toBeCloseTo(Math.PI / 10, 9);
    expect(turn.phi).toBeCloseTo(-Math.PI / 20, 9);
  });
});
