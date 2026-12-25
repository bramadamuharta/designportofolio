import { LIDS, lidsOf } from './lids';

/** Closes his eyes and opens them again; slowly when he means it. */
export function blink(lids: HTMLElement, slow = false) {
  const { frames, duration } = slow ? lidsOf(420, 760, 620) : lidsOf(90, 40, 130);
  lids.animate(
    frames.map(({ at, lid }) => ({
      offset: at / duration,
      opacity: lid ? 1 : 0,
      transform: `translateX(${(-Math.max(0, lid - 1) * 100) / LIDS}%)`,
      easing: 'steps(1, end)',
    })),
    duration,
  );
}

/** The low shake of a cat that is being stroked. */
export function purr(cat: HTMLElement) {
  const still = { transform: 'none' };
  const steps = Array.from({ length: 22 }, (_, i) => ({
    transform: `translate(${i % 2 ? 0.11 : -0.11}%, ${i % 4 < 2 ? 0.14 : 0}%)`,
  }));
  cat.animate([still, ...steps, still], { duration: 1300 });
}
