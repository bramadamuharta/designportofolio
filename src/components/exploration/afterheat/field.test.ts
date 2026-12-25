import { expect, test } from 'vitest';
import { cool, makeField, touch } from './field';

const at = (field: ReturnType<typeof makeField>, x: number, y: number) =>
  field.heat[y * field.cols + x]!;

test('a touch is hottest in its middle and does not reach far', () => {
  const field = makeField(9, 9);
  touch(field, 4.5, 4.5, 3, 0.8);
  expect(at(field, 4, 4)).toBeCloseTo(0.8);
  expect(at(field, 5, 4)).toBeLessThan(0.8);
  expect(at(field, 5, 4)).toBeGreaterThan(0);
  expect(at(field, 8, 4)).toBe(0);
});

test('touching the same place again does not add up past one touch', () => {
  const field = makeField(5, 5);
  touch(field, 2.5, 2.5, 2, 0.8);
  touch(field, 2.5, 2.5, 2, 0.8);
  expect(at(field, 2, 2)).toBeCloseTo(0.8);
});

test('a touch over the edge warms only what is there', () => {
  const field = makeField(4, 4);
  touch(field, -0.5, 1.5, 2, 1);
  expect(at(field, 0, 1)).toBeGreaterThan(0);
  expect(at(field, 3, 0)).toBe(0);
});

test('warmth spreads to its neighbours while it cools', () => {
  const field = makeField(5, 5);
  touch(field, 2.5, 2.5, 0.9, 1);
  expect(at(field, 3, 2)).toBe(0);
  const left = cool(field, 16);
  expect(left).toBeLessThan(1);
  expect(at(field, 3, 2)).toBeGreaterThan(0);
});

test('it goes cold for good, sooner for a long wait than for a short one', () => {
  const field = makeField(6, 6);
  touch(field, 3, 3, 3, 0.8);
  const soon = cool(field, 100);
  const later = cool(field, 1000);
  expect(later).toBeLessThan(soon);
  for (let i = 0; i < 200; i++) cool(field, 100);
  expect(cool(field, 16)).toBe(0);
  expect(Math.max(...field.heat)).toBe(0);
});
