import { describe, expect, it } from 'vitest';
import {
  apparentScale,
  approach,
  arrivalPose,
  liftAt,
  frameGap,
  nextQuality,
  startRatio,
  rideShare,
  warpAt,
  WARP_SECONDS,
} from './camera';
import type { Vec3 } from './system';

const TAN = Math.tan((20 * Math.PI) / 180);

/** Where a world point lands on screen (−1…1 each way), seen from `eye` looking at the Sun. */
function seen(eye: Vec3, point: Vec3, aspect: number, lift: number) {
  const length = Math.hypot(...eye);
  const forward = eye.map((v) => -v / length) as unknown as Vec3;
  const flat = Math.hypot(forward[0], forward[2]);
  const right: Vec3 = [-forward[2] / flat, 0, forward[0] / flat];
  const up: Vec3 = [
    right[1] * forward[2] - right[2] * forward[1],
    right[2] * forward[0] - right[0] * forward[2],
    right[0] * forward[1] - right[1] * forward[0],
  ];
  const to = point.map((v, i) => v - eye[i]!) as unknown as Vec3;
  const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const depth = dot(to, forward);
  return {
    x: dot(to, right) / (depth * TAN * aspect),
    y: dot(to, up) / (depth * TAN) + lift,
    depth,
  };
}

describe('arrivalPose', () => {
  const angle = (290 * Math.PI) / 180;
  const earth: Vec3 = [126 * Math.cos(angle), 0, 126 * Math.sin(angle)];

  it('puts Earth low on the right and the Sun above the middle on a wide screen', () => {
    const { position, lift } = arrivalPose(1.6, angle);
    const at = seen(position, earth, 1.6, lift);
    expect(at.x).toBeCloseTo(0.54, 2);
    expect(at.y).toBeCloseTo(-0.38, 2);
    expect(3.1 / (at.depth * TAN)).toBeCloseTo(0.34, 2);
    const sun = seen(position, [0, 0, 0], 1.6, lift);
    expect(sun.x).toBeCloseTo(0, 9);
    expect(sun.y).toBeCloseTo(0.42, 9);
  });

  it('keeps Earth inside the frame of a phone held upright', () => {
    const { position, lift } = arrivalPose(0.46, angle);
    const at = seen(position, earth, 0.46, lift);
    const half = 3.1 / (at.depth * TAN) / 0.46;
    expect(at.x).toBeCloseTo(0.4, 2);
    expect(at.x + half).toBeLessThan(1);
    // Near the middle, which leaves the lower third to the words.
    expect(at.y).toBeCloseTo(-0.04, 2);
  });

  it('stands low, a few degrees above the plane of the orbits', () => {
    for (const aspect of [0.46, 1, 1.6, 2.4]) {
      const [x, y, z] = arrivalPose(aspect, angle).position;
      const degrees = (Math.atan2(y, Math.hypot(x, z)) * 180) / Math.PI;
      expect(degrees).toBeGreaterThan(2);
      expect(degrees).toBeLessThan(8);
    }
  });

  it('turns with Earth: a quarter round gives the same view', () => {
    const a = arrivalPose(1.6, 0).position;
    const b = arrivalPose(1.6, Math.PI / 2).position;
    expect(b[0]).toBeCloseTo(-a[2], 6);
    expect(b[1]).toBeCloseTo(a[1], 6);
    expect(b[2]).toBeCloseTo(a[0], 6);
  });
});

describe('the warp', () => {
  it('starts and ends standing still', () => {
    expect(warpAt(0)).toEqual({ share: 0, speed: 0 });
    expect(warpAt(WARP_SECONDS)).toEqual({ share: 1, speed: 0 });
  });

  it('is at full speed in the middle, half of the way there', () => {
    expect(warpAt(1.7).speed).toBe(1);
    expect(warpAt(2.85).share).toBeCloseTo(0.5, 9);
  });

  it('slows down before it arrives', () => {
    expect(warpAt(3.4).speed).toBeCloseTo(0.5, 9);
    expect(warpAt(3.4).share).toBeLessThan(0.8);
  });

  it('closes the distance by ratio: 9000 out, 561 half way, 0 at the end', () => {
    expect(approach(0)).toBeCloseTo(9000, 6);
    expect(approach(0.5)).toBeCloseTo(561.3, 1);
    expect(approach(1)).toBe(0);
  });
});

describe('riding along with Earth', () => {
  it('rides fully beside Earth, half at 120, not at all from 180', () => {
    expect(rideShare(30)).toBe(1);
    expect(rideShare(120)).toBe(0.5);
    expect(rideShare(180)).toBe(0);
    expect(rideShare(900)).toBe(0);
  });
});

describe('liftAt', () => {
  const deg = Math.PI / 180;
  it('holds the Sun up in the low view and lets it down to the middle from above', () => {
    expect(liftAt(4 * deg, 150)).toBe(1);
    expect(liftAt(-4 * deg, 150)).toBe(1);
    expect(liftAt(24 * deg, 150)).toBeCloseTo(0.5, 9);
    expect(liftAt(40 * deg, 150)).toBe(0);
  });
  it('lets it down as the view pulls back over the whole system', () => {
    expect(liftAt(4 * deg, 400)).toBeCloseTo(0.5, 9);
    expect(liftAt(4 * deg, 600)).toBe(0);
  });
});

describe('apparentScale', () => {
  it('leaves a nearby planet at its own size', () => {
    expect(apparentScale(3.1, 100)).toBe(1);
  });
  it('swells a far one so it can still be seen, up to four times', () => {
    expect(apparentScale(3.1, 1000)).toBeCloseTo(2.742, 3); // 0.0085 · 1000 / 3.1
    expect(apparentScale(3.1, 5000)).toBe(4);
  });
  it('keeps large planets larger than small ones', () => {
    expect(12.4 * apparentScale(12.4, 1500)).toBeGreaterThan(3.1 * apparentScale(3.1, 1500));
  });
});

describe('startRatio', () => {
  it('draws no more than about two million pixels on a large sharp screen', () => {
    // 1440 · 900 = 1.296 million, so √(2 / 1.296) = 1.2423 per CSS pixel.
    expect(startRatio(1440, 900, 2)).toBeCloseTo(1.2423, 4);
    expect(startRatio(2560, 1440, 2)).toBeCloseTo(0.75, 1);
  });
  it('gives a phone its sharpness up to 1.5, and never more than the screen has', () => {
    expect(startRatio(390, 844, 3)).toBe(1.5);
    expect(startRatio(1000, 700, 1)).toBe(1);
  });
});

describe('frameGap', () => {
  it('runs at 60 a second only while something is moving for the visitor', () => {
    expect(frameGap({ busy: true, focused: true })).toBeCloseTo(16.7, 1);
    expect(frameGap({ busy: true, focused: false })).toBeCloseTo(16.7, 1);
  });
  it('rests at 30 when only the planets drift, and 10 behind another window', () => {
    expect(frameGap({ busy: false, focused: true })).toBeCloseTo(33.3, 1);
    expect(frameGap({ busy: false, focused: false })).toBe(100);
  });
});

describe('nextQuality', () => {
  it('keeps the sharpness while frames are quick', () => {
    const quality = { ratio: 2, settled: false };
    expect(nextQuality(quality, 16.7)).toEqual({ ratio: 2, settled: false });
  });

  it('gives up a fifth when they are slow, never below 0.75', () => {
    expect(nextQuality({ ratio: 1.5, settled: false }, 34)).toEqual({
      ratio: 1.2000000000000002,
      before: { ratio: 1.5, frameMs: 34 },
      settled: false,
    });
    expect(nextQuality({ ratio: 0.8, settled: false }, 34).ratio).toBe(0.75);
  });

  it('goes on down while it helps', () => {
    const next = nextQuality(
      { ratio: 1.2, before: { ratio: 1.5, frameMs: 40 }, settled: false },
      32,
    );
    expect(next.ratio).toBeCloseTo(0.96, 9);
  });

  it('takes the sharpness back and stops when it did not help (a 30 Hz screen)', () => {
    expect(
      nextQuality({ ratio: 1.2, before: { ratio: 1.5, frameMs: 33.4 }, settled: false }, 33.3),
    ).toEqual({ ratio: 1.5, settled: true });
  });

  it('never moves again once settled', () => {
    const quality = { ratio: 1.5, settled: true };
    expect(nextQuality(quality, 50)).toBe(quality);
  });
});
