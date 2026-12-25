import { expect, test } from 'vitest';
import { hold, idle, type Hold, type HoldEvent } from './hold';

const after = (...events: HoldEvent[]) => events.reduce<Hold>(hold, idle);

test('held until it is warm, it stays warm until let go and rested', () => {
  expect(after('press').phase).toBe('warming');
  expect(after('press', 'hot')).toEqual({ phase: 'warm', held: true });
  expect(after('press', 'hot', 'rest').phase).toBe('warm');
  expect(after('press', 'hot', 'release')).toEqual({ phase: 'warm', held: false });
  expect(after('press', 'hot', 'release', 'rest').phase).toBe('cooling');
});

test('let go half way, it cools again', () => {
  expect(after('press', 'release').phase).toBe('cooling');
  expect(after('press', 'release', 'cold')).toEqual(idle);
});

test('a tap warms it up all the way by itself', () => {
  expect(after('press', 'tap')).toEqual({ phase: 'warming', held: false });
  expect(after('press', 'tap', 'hot', 'rest').phase).toBe('cooling');
});

test('pressing again while it cools warms it on', () => {
  expect(after('press', 'release', 'press').phase).toBe('warming');
});

test('nothing happens out of turn', () => {
  expect(after('release')).toEqual(idle);
  expect(after('rest')).toEqual(idle);
  expect(after('press', 'cold').phase).toBe('warming');
});
