import { expect, test } from 'vitest';
import { LIDS, lidsOf } from './lids';

test('the eyes shut a position at a time, stay shut, and open again', () => {
  const { frames, duration } = lidsOf(90, 40, 180);
  expect(LIDS).toBe(9);
  expect(duration).toBe(310);
  expect(frames).toHaveLength(19);
  expect(frames[0]).toEqual({ at: 0, lid: 1 });
  expect(frames[1]).toEqual({ at: 10, lid: 2 });
  expect(frames[8]).toEqual({ at: 80, lid: 9 });
  // Shut from 90 to 130, then opening in steps of 20.
  expect(frames[9]).toEqual({ at: 130, lid: 8 });
  expect(frames[16]).toEqual({ at: 270, lid: 1 });
  expect(frames[17]).toEqual({ at: 290, lid: 0 });
  expect(frames[18]).toEqual({ at: 310, lid: 0 });
});
