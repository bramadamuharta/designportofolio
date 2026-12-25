/**
 * Two fingers on a trackpad, or a mouse's wheel: one car per swipe, however long it runs
 * out. The wheel only says how far it turned, so a swipe ends with a pause, or where the
 * numbers suddenly grow again.
 */
export type Swipe = { sum: number; last: number; time: number; spent: boolean; way: 0 | 1 | -1 };

export const STILL: Swipe = { sum: 0, last: 0, time: -Infinity, spent: false, way: 0 };

/** How far the fingers go for a change, in px, and the pause between two swipes, in ms. */
const FAR = 80;
const PAUSE = 180;

export function feel({ sum, last, time: before, spent }: Swipe, delta: number, time: number) {
  const size = Math.abs(delta);
  const fresh = time - before > PAUSE || (spent && size > last * 2 + 12);
  const total = fresh ? delta : sum + delta;
  const ready = fresh || !spent;
  const way = ready && Math.abs(total) >= FAR ? (Math.sign(total) as 1 | -1) : 0;
  return { sum: total, last: size, time, spent: !ready || way !== 0, way } satisfies Swipe;
}
