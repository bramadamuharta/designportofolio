/**
 * The solar system as numbers: the planets, the compressed scale they are
 * drawn at, where each is at a given time, and the intro's timing. Plain
 * functions, so the scene and the interface share one model and it can be
 * tested without a browser.
 *
 * Nothing here is to scale. The real system would leave the planets as specks,
 * so sizes and distances go by the square root of the real ones and the
 * periods are shortened, keeping the order (Mercury fastest, Neptune slowest).
 */
import type { PlanetId } from '@/content/site';

export type Vec3 = readonly [number, number, number];

export type Body = {
  id: PlanetId;
  /** Scene units, compressed. */
  radius: number;
  /** Semi-major axis, scene units. */
  distance: number;
  /** The real value. */
  eccentricity: number;
  /** Radians, the real value. */
  inclination: number;
  /** Seconds for one orbit at scene speed. */
  period: number;
  /** Seconds per rotation at scene speed; negative turns backwards. */
  spin: number;
  /** Axial tilt, radians. */
  tilt: number;
  /** Starting angle, radians, fixed so the first view is composed. */
  phase: number;
  /** Saturn only, in planet radii. */
  ring?: { inner: number; outer: number };
};

export const SUN_RADIUS = 6;

export const sizeOf = (realKm: number): number => 0.35 * Math.sqrt(realKm / 1000);

export const distanceOf = (au: number): number => SUN_RADIUS + 10 * Math.sqrt(au) * 1.6;

export const periodOf = (years: number): number => 24 * Math.sqrt(years);

/** Seconds per rotation from the real length of a day, in Earth days. */
const spinOf = (days: number): number => Math.sign(days) * 6 * Math.sqrt(Math.abs(days));

const deg = (degrees: number): number => (degrees * Math.PI) / 180;

/* The real values: radius (km), distance (AU), period (years), eccentricity,
   inclination (degrees), length of day (Earth days), axial tilt (degrees). */
const table: ReadonlyArray<
  [PlanetId, number, number, number, number, number, number, number, number]
> = [
  //  id         km      AU     years   e       i     day     tilt   phase
  ['mercury', 2440, 0.387, 0.241, 0.2056, 7.0, 58.6, 0.03, 40],
  ['venus', 6052, 0.723, 0.615, 0.0068, 3.39, -243, 177.4, 160],
  ['earth', 6371, 1, 1, 0.0167, 0, 1, 23.4, 290],
  ['mars', 3390, 1.524, 1.881, 0.0934, 1.85, 1.03, 25.2, 80],
  ['jupiter', 69911, 5.203, 11.86, 0.0489, 1.3, 0.41, 3.1, 210],
  ['saturn', 58232, 9.537, 29.46, 0.0565, 2.49, 0.44, 26.7, 330],
  ['uranus', 25362, 19.19, 84.01, 0.0457, 0.77, -0.72, 97.8, 130],
  ['neptune', 24622, 30.07, 164.8, 0.0113, 1.77, 0.67, 28.3, 250],
];

export const bodies: ReadonlyArray<Body> = table.map(
  ([id, km, au, years, eccentricity, inclination, day, tilt, phase]) => ({
    id,
    radius: sizeOf(km),
    distance: distanceOf(au),
    eccentricity,
    inclination: deg(inclination),
    period: periodOf(years),
    spin: spinOf(day),
    tilt: deg(tilt),
    phase: deg(phase),
    ...(id === 'saturn' ? { ring: { inner: 1.24, outer: 2.27 } } : {}),
  }),
);

/**
 * Where a body is `t` seconds in. The orbit lies in the x–z plane (y is up),
 * with the sun at one focus, then tipped about the x axis by its inclination.
 */
export function orbitPosition(body: Body, t: number): [x: number, y: number, z: number] {
  const angle = body.phase + (2 * Math.PI * t) / body.period;
  const e = body.eccentricity;
  const r = (body.distance * (1 - e * e)) / (1 + e * Math.cos(angle));
  const x = r * Math.cos(angle);
  const flat = r * Math.sin(angle);
  return [x, flat * Math.sin(body.inclination), flat * Math.cos(body.inclination)];
}

/** When each word of the welcome line starts to rise, in milliseconds. */
export const wordDelays = (count: number, step = 140, start = 250): number[] =>
  Array.from({ length: count }, (_, index) => start + index * step);

const WORD_RISE = 700;
const HOLD = 600;
const CAMERA = 1800;

/** Milliseconds from the first frame until the camera has landed. */
export function introLength(count: number): number {
  const delays = wordDelays(count);
  return (delays.at(-1) ?? 0) + WORD_RISE + HOLD + CAMERA;
}

/**
 * Whether the sun hides a point from the camera: the line of sight passes
 * within the sun's radius of the origin and the point lies beyond the sun.
 */
export function isOccluded(point: Vec3, camera: Vec3, sunRadius: number): boolean {
  const ray: Vec3 = [point[0] - camera[0], point[1] - camera[1], point[2] - camera[2]];
  const length2 = ray[0] ** 2 + ray[1] ** 2 + ray[2] ** 2;
  const camera2 = camera[0] ** 2 + camera[1] ** 2 + camera[2] ** 2;
  if (length2 <= camera2) return false;
  // The closest point to the origin along the segment from the camera.
  const along = -(camera[0] * ray[0] + camera[1] * ray[1] + camera[2] * ray[2]) / length2;
  const s = Math.min(1, Math.max(0, along));
  const closest: Vec3 = [camera[0] + ray[0] * s, camera[1] + ray[1] * s, camera[2] + ray[2] * s];
  return Math.hypot(...closest) < sunRadius;
}

const FOV = 40;
/** The whole system, Neptune's orbit and a little room. */
const SYSTEM_RADIUS = distanceOf(30.07) + 8;

/** How far the camera stands so the whole system fits the narrower side. */
export function fitCamera(aspect: number): { distance: number; fov: number } {
  const half = Math.tan(((FOV / 2) * Math.PI) / 180);
  return { distance: SYSTEM_RADIUS / half / Math.min(1, aspect), fov: FOV };
}
