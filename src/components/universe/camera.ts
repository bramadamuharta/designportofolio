/**
 * The camera as numbers: where it stands on arrival, how the warp speeds up
 * and slows down, how it rides along with Earth, and when the picture gives
 * up sharpness to stay smooth. Plain functions, tested without a browser.
 */
import { bodies, type Vec3 } from './system';

/** The vertical field of view at rest, degrees. */
export const FOV = 40;
const TAN = Math.tan(((FOV / 2) * Math.PI) / 180);

const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const mix = (a: number, b: number, share: number) => a + (b - a) * share;
/** 0 at `from`, 1 at `to`, easing at both ends. */
const smooth = (from: number, to: number, value: number) => {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};

/** How far above the middle the Sun stands on arrival (1 is the top edge). */
export const SUN_LIFT = 0.42;

/**
 * The arrival: low over the plane of the orbits, the Sun at the top centre,
 * Earth large in front on the right. Earth's place and size on screen are
 * chosen, and the camera is worked back from them, so the view is composed
 * the same on a wide screen and on a phone held upright.
 *
 * `lift` is a lens shift: the camera aims at the Sun but the picture is slid
 * up, so the Sun can stand high while dragging still turns the view round it.
 */
export function arrivalPose(aspect: number, earthAngle: number): { position: Vec3; lift: number } {
  const wide = clamp((aspect - 0.46) / (1.6 - 0.46));
  const size = mix(0.2, 0.34, wide);
  const right = mix(0.4, 0.54, wide);
  // Higher on a phone, where the words stand under it instead of beside it.
  const below = mix(-0.04, -0.38, wide);

  const earth = bodies.find((body) => body.id === 'earth')!;
  // Along the line of sight, and from it.
  const depth = earth.radius / (size * TAN);
  const down = (SUN_LIFT - below) * TAN * depth;
  const aside = right * TAN * aspect * depth;

  // Earth's distance from the Sun across the plane, then the pitch that puts
  // the plane under both: Earth sits at (depth, −down) in the camera's frame.
  let pitch = 0.06;
  let reach = earth.distance;
  for (let i = 0; i < 24; i++) {
    const along = Math.sqrt(earth.distance ** 2 - aside ** 2);
    // Ground distance and height of the camera over Earth, for this pitch.
    const ground = depth * Math.cos(pitch) - down * Math.sin(pitch);
    const height = depth * Math.sin(pitch) + down * Math.cos(pitch);
    reach = along + ground;
    pitch = Math.atan2(height, reach);
  }
  const height = reach * Math.tan(pitch);
  const angle = earthAngle + Math.asin(aside / earth.distance);
  return { position: [reach * Math.cos(angle), height, reach * Math.sin(angle)], lift: SUN_LIFT };
}

/**
 * How much of the lens shift is kept: all of it in the low view, none once
 * the visitor looks down from above or pulls back over the whole system.
 */
export function liftAt(elevation: number, distance: number): number {
  const degrees = (Math.abs(elevation) * 180) / Math.PI;
  return (1 - smooth(8, 40, degrees)) * (1 - smooth(200, 600, distance));
}

/**
 * How much of Earth's motion the camera shares. Beside Earth it rides along,
 * so Earth stays in the picture; from afar it stands still and Earth is seen
 * going round.
 */
export const rideShare = (distanceToEarth: number): number => 1 - smooth(60, 180, distanceToEarth);

/** Far planets swell a little, the large ones more, so none becomes a speck. */
export function apparentScale(radius: number, distance: number): number {
  const wanted = 0.0085 * distance * Math.sqrt(radius / 3.1);
  return clamp(wanted / radius, 1, 4);
}

/* ── The warp ───────────────────────────────────────────────────────────── */

export const WARP_SECONDS = 4.8;

/**
 * The flight through the stars, `t` seconds in: how fast the stars streak
 * past (0–1) and how much of the way is behind.
 */
export function warpAt(t: number): { share: number; speed: number } {
  return {
    share: smooth(0.9, WARP_SECONDS, t),
    speed: smooth(0, 1.1, t) * (1 - smooth(2.6, 4.2, t)),
  };
}

const FAR = 9000;
const NEAR = 40;

/**
 * How far out the camera still is. The distance shrinks by ratio, so the
 * system grows at an even pace instead of appearing all at once.
 */
export const approach = (share: number): number =>
  share >= 1 ? 0 : NEAR * ((FAR + NEAR) / NEAR) ** (1 - share) - NEAR;

/* ── Smoothness ─────────────────────────────────────────────────────────── */

/** The most pixels a frame is drawn with: past this a laptop runs hot for nothing seen. */
const PIXELS = 2_000_000;

/** Device pixels to draw per CSS pixel at first: the picture is soft light, not text. */
export const startRatio = (width: number, height: number, screen: number): number =>
  Math.min(screen, 1.5, Math.max(0.75, Math.sqrt(PIXELS / (width * height))));

/**
 * The least time between two frames, in milliseconds. The system drifts so
 * slowly that 30 a second looks the same as 60, at half the work; the full
 * rate is for the warp, a flight, a drag or a zoom. Behind another window
 * 10 a second is plenty.
 */
export const frameGap = ({ busy, focused }: { busy: boolean; focused: boolean }): number =>
  1000 / (busy ? 60 : focused ? 30 : 10);

export type Quality = {
  /** Device pixels drawn per CSS pixel. */
  ratio: number;
  /** What the last step down started from. */
  before?: { ratio: number; frameMs: number };
  settled: boolean;
};

/**
 * The sharpness to draw at next, given how long recent frames took. Slow
 * frames give up a fifth of it; if that did not make them quicker the limit is
 * the screen (a phone saving power runs at 30 Hz), so it is taken back.
 */
export function nextQuality(quality: Quality, frameMs: number): Quality {
  if (quality.settled) return quality;
  const { ratio, before } = quality;
  if (before && frameMs > before.frameMs * 0.92) return { ratio: before.ratio, settled: true };
  if (frameMs <= 24 || ratio <= 0.75) return quality;
  return { ratio: Math.max(0.75, ratio * 0.8), before: { ratio, frameMs }, settled: false };
}
