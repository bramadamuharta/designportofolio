import { expect, test } from 'vitest';
import { cover } from './cover';

test('a tall picture fills a wide box and hangs over above and below', () => {
  expect(cover({ x: 0, y: 0, w: 800, h: 920 }, 2 / 3)).toEqual({ x: 0, y: -140, w: 800, h: 1200 });
});

test('its focus says which end is cut', () => {
  expect(cover({ x: 0, y: 0, w: 800, h: 920 }, 2 / 3, [50, 0]).y).toBe(0);
  expect(cover({ x: 10, y: 0, w: 100, h: 200 }, 1, [100, 50])).toEqual({
    x: -90,
    y: 0,
    w: 200,
    h: 200,
  });
});
