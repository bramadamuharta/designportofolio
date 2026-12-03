import { useEffect, useState } from 'react';

/**
 * A number counting up to `target`: where it stands `elapsed` ms into a run of
 * `duration` ms. Eases out (cubic), so it leaves fast and settles rather than
 * stopping dead, and holds on the target once the run is over.
 */
export function countUpAt(target: number, elapsed: number, duration: number) {
  const t = Math.min(1, Math.max(0, elapsed / duration));
  return target * (1 - Math.pow(1 - t, 3));
}

/**
 * Counts up to `target` once `run` turns true, in `duration` ms. Under reduced
 * motion (or with nothing to count) it shows the target straight away.
 */
export function useCountUp(
  target: number | null,
  run: boolean,
  duration: number,
  reduced: boolean,
) {
  const [shown, setShown] = useState<number | null>(reduced ? target : 0);

  useEffect(() => {
    if (reduced || target === null) {
      setShown(target);
      return;
    }
    if (!run) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      setShown(countUpAt(target, elapsed, duration));
      if (elapsed < duration) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, run, duration, reduced]);

  return shown;
}
