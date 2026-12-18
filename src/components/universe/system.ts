/**
 * The solar system as numbers: the planets, the compressed scale they are
 * drawn at, where each is at a given time, and the welcome line's timing. Plain
 * functions, so the scene and the interface share one model and it can be
 * tested without a browser.
 *
 * Nothing here is to scale. The real system would leave the planets as specks,
 * so sizes and distances are small powers of the real ones and the periods are
 * shortened, keeping the order (Mercury fastest, Neptune slowest). Every orbit
 * is a perfect circle in one plane (Brama, 2026-12-17), not the real ellipse.
 */
import type { PlanetId } from '@/content/site';

export type Vec3 = readonly [number, number, number];

export type Body = {
  id: PlanetId;
  /** Scene units, compressed. */
  radius: number;
  /** The radius of its circle round the Sun, scene units. */
  distance: number;
  /** Seconds for one orbit at scene speed. */
  period: number;
  /** Seconds per rotation at scene speed; negative turns backwards. */
  spin: number;
  /** Axial tilt, radians. */
  tilt: number;
  /** Starting angle, radians, fixed so the arrival is composed. */
  phase: number;
  /** Saturn only, in planet radii. */
  ring?: { inner: number; outer: number };
};

export const SUN_RADIUS = 6.5;

export const sizeOf = (realKm: number): number => 3.1 * (realKm / 6371) ** 0.3;

export const distanceOf = (au: number): number => 126 * au ** 0.36;

/** Slow on purpose: Earth takes a quarter of an hour to go round. */
export const periodOf = (years: number): number => 900 * Math.sqrt(years);

/** Seconds per rotation from the real length of a day, in Earth days. */
const spinOf = (days: number): number => Math.sign(days) * 90 * Math.sqrt(Math.abs(days));

const deg = (degrees: number): number => (degrees * Math.PI) / 180;

/* The real values: radius (km), distance (AU), period (years), length of day
   (Earth days), axial tilt (degrees). The phase is ours: seen from the arrival
   (camera.ts) Earth stands in front on the right and the others are strung out
   small on the far side of the Sun. */
const table: ReadonlyArray<[PlanetId, number, number, number, number, number, number]> = [
  //  id         km      AU     years   day    tilt   phase
  ['mercury', 2440, 0.387, 0.241, 58.6, 0.03, 88],
  ['venus', 6052, 0.723, 0.615, -243, 177.4, 136],
  ['earth', 6371, 1, 1, 1, 23.4, 290],
  ['mars', 3390, 1.524, 1.881, 1.03, 25.2, 88],
  ['jupiter', 69911, 5.203, 11.86, 0.41, 3.1, 160],
  ['saturn', 58232, 9.537, 29.46, 0.44, 26.7, 79],
  ['uranus', 25362, 19.19, 84.01, -0.72, 97.8, 92],
  ['neptune', 24622, 30.07, 164.8, 0.67, 28.3, 146],
];

export const bodies: ReadonlyArray<Body> = table.map(([id, km, au, years, day, tilt, phase]) => ({
  id,
  radius: sizeOf(km),
  distance: distanceOf(au),
  period: periodOf(years),
  spin: spinOf(day),
  tilt: deg(tilt),
  phase: deg(phase),
  ...(id === 'saturn' ? { ring: { inner: 1.24, outer: 2.27 } } : {}),
}));

/** A body's angle round the Sun `t` seconds in, radians. */
export const orbitAngle = (body: Body, t: number): number =>
  body.phase + (2 * Math.PI * t) / body.period;

/** Where a body is `t` seconds in: on its circle in the x–z plane (y is up). */
export function orbitPosition(body: Body, t: number): [x: number, y: number, z: number] {
  const angle = orbitAngle(body, t);
  return [body.distance * Math.cos(angle), 0, body.distance * Math.sin(angle)];
}

/** When each word of the welcome line starts to rise, in milliseconds. */
export const wordDelays = (count: number, step = 140, start = 250): number[] =>
  Array.from({ length: count }, (_, index) => start + index * step);

const WORD_RISE = 700;

/** When Start exploring appears: as the last word settles. */
export const buttonDelay = (count: number): number => (wordDelays(count).at(-1) ?? 0) + WORD_RISE;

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
