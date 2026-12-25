import { expect, it } from 'vitest';
import { toggled, totalOf } from './order';

const prices = { tubruk: 18, iced: 28, eggs: 16 };

it('adds up what is ticked, in thousands of rupiah', () => {
  expect(totalOf([], prices)).toBe(0);
  expect(totalOf(['tubruk', 'eggs'], prices)).toBe(34);
});

it('ticks a thing once and unticks it again', () => {
  expect(toggled(['tubruk'], 'eggs')).toEqual(['tubruk', 'eggs']);
  expect(toggled(['tubruk', 'eggs'], 'tubruk')).toEqual(['eggs']);
});
