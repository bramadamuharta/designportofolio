/** What a frame leaves behind: nothing to do, a slow light passing, or something moving. */
export type Pace = 'rest' | 'calm' | 'busy';

/** Between two frames, ms: thirty a second when calm, sixty when busy, on any screen. */
const GAP = { calm: 31, busy: 15 };
/** No frame counts for more than this, s: coming back to the tab is not a jump. */
const LONGEST = 0.05;

/** Draws while there is something to draw, and only while the picture is on the screen. */
export function makeLoop(canvas: HTMLElement, step: (now: number, seconds: number) => Pace) {
  let frame = 0;
  let last = 0;
  let pace: Pace = 'busy';
  let seen = false;
  let gone = false;

  const run = (now: number) => {
    frame = 0;
    if (gone || !seen) return;
    if (last && now - last < GAP[pace === 'calm' ? 'calm' : 'busy']) {
      frame = requestAnimationFrame(run);
      return;
    }
    pace = step(now, last ? Math.min(LONGEST, (now - last) / 1000) : 1 / 60);
    last = pace === 'rest' ? 0 : now;
    if (pace !== 'rest' && !frame) frame = requestAnimationFrame(run);
  };
  const wake = () => {
    if (pace === 'calm') pace = 'busy';
    if (!frame && !gone) frame = requestAnimationFrame(run);
  };
  const watch = new IntersectionObserver(([entry]) => {
    seen = entry!.isIntersecting;
    if (seen) wake();
  });
  watch.observe(canvas);
  return {
    wake,
    stop() {
      gone = true;
      watch.disconnect();
      cancelAnimationFrame(frame);
    },
  };
}
