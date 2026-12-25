import { describe, expect, it } from 'vitest';
import { FACES, named, offsetOf, spun, wrapped } from './faces';

describe('the reels', () => {
  it('have six of each, so 216 faces', () => expect(FACES).toBe(216));
  it('go round without an end, both ways', () => {
    expect(wrapped(7)).toBe(1);
    expect(wrapped(-1)).toBe(5);
    expect(wrapped(12)).toBe(0);
  });
  it('place each one the short way round from the middle', () => {
    expect(offsetOf(0, 0)).toBe(0);
    expect(offsetOf(5, 0)).toBe(-1);
    expect(offsetOf(1, 6.5)).toBe(0.5);
    expect(offsetOf(2, -3)).toBe(-1);
    expect(offsetOf(3, 0)).toBe(-3);
  });
  it('spin whole rounds and then up to five more, never back to the same one', () => {
    expect(spun(2, 1, () => 0)).toBe(9);
    expect(spun(2, 2, () => 0.99)).toBe(19);
    expect(spun(2.4, 1, () => 0)).toBe(9);
  });
  it('name a face by the three it is made of', () => {
    expect(named([3, 2, 5])).toBe('gorilla tarsier mandrill');
    expect(named([9, -4, 5])).toBe('gorilla tarsier mandrill');
  });
});
