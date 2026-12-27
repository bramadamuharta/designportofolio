import { expect, it } from 'vitest';
import { hang, shade } from './moon';

it('draws the dark of a moon by how much is lit', () => {
  // A new moon is dark all over, a full one not at all: out along the edge and back the same way.
  expect(shade(0, 50)).toBe('M0 -50A50 50 0 0 0 0 50A50 50 0 0 0 0 -50Z');
  expect(shade(1, 50)).toBe('M0 -50A50 50 0 0 0 0 50A50 50 0 0 1 0 -50Z');
  expect(shade(0.25, 50)).toBe('M0 -50A50 50 0 0 0 0 50A25 50 0 0 0 0 -50Z');
  expect(shade(0.7, 50)).toBe('M0 -50A50 50 0 0 0 0 50A20 50 0 0 1 0 -50Z');
});

it('hangs the six on a bow', () => {
  expect(hang(0)).toBe(56.25);
  expect(hang(2)).toBe(2.25);
  expect(hang(3)).toBe(hang(2));
});
