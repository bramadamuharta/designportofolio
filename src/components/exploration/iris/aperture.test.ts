import { expect, it } from 'vitest';
import { between, blades, lastDay, views } from './aperture';

it('hangs eight blades round the opening, each from one of its corners', () => {
  const all = blades({ x: 0, y: 0, r: 412 }, 1, 5000);
  expect(all).toHaveLength(8);
  // The corner after the first is 45 degrees on from -90 + 11.459: at -33.541 degrees.
  expect(all[0]!.split(' ')[0]).toBe('343.4,-227.6');
  // Opposite it, four blades on, its mirror image.
  expect(all[4]!.split(' ')[0]).toBe('-343.4,227.6');
});

it('keeps the same opening whatever the size of the page', () => {
  const [tip] = blades({ x: 0, y: 0, r: 824 }, 2, 5000)[0]!.split(' ');
  expect(tip).toBe('686.8,-455.3');
});

it('goes from one plan to another in a straight line', () => {
  const { x, r } = between(views.wide.one, views.wide.two, 0.5);
  expect(x).toBe(583);
  expect(r).toBe(331);
});

it('counts thirty days, into the next year as well', () => {
  expect(lastDay(new Date(2026, 11, 27))).toBe('26 January');
  expect(lastDay(new Date(2026, 3, 1))).toBe('1 May');
});
