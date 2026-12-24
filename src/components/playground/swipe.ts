/**
 * Two fingers on a trackpad, told apart from what the system sends after them.
 * The browser never says when the fingers were lifted: the wheel events only go
 * on, dying away evenly (the system's own momentum, short). So the globe is let
 * go as soon as they do, and glides on by itself as after a throw (Brama,
 * 2026-12-24); before, it stood still once the events stopped. Pure numbers,
 * times in ms, so it is tested.
 */

/** Events further apart than this are not one swipe. */
const GAP = 100;
/** The stretch the dying away is read from. */
const OVER = 100;
/** Each third of that stretch is this much of the one before: momentum loses its speed evenly. */
const EVEN = { least: 0.74, most: 0.985, apart: 0.12 } as const;
/** Slower than this, px a ms, momentum ends by itself. */
const FAINT = 0.2;

type Pull = { time: number; took: number; dx: number; dy: number };
const speedOf = (pulls: readonly Pull[]) =>
  pulls.reduce((sum, p) => sum + Math.hypot(p.dx, p.dy), 0) /
  pulls.reduce((sum, p) => sum + p.took, 0);

/** Whether the last moves die away as momentum does; fingers slow down ever faster, or unevenly. */
function diesAway(pulls: readonly Pull[]): boolean {
  const last = pulls.at(-1)!;
  const recent = pulls.filter((p) => p.time > last.time - OVER);
  const third = Math.floor(recent.length / 3);
  if (third < 2) return false;
  const [a, b, c] = [3, 2, 1].map((n) =>
    speedOf(recent.slice(recent.length - n * third, recent.length - (n - 1) * third)),
  ) as [number, number, number];
  const [first, then] = [b / a, c / b];
  return (
    Math.min(first, then) > EVEN.least &&
    Math.max(first, then) < EVEN.most &&
    Math.abs(first - then) < EVEN.apart
  );
}

export function createSwipe() {
  let pulls: Pull[] = [];
  /** When the fingers were lifted and how fast they went; the slowest the momentum has been since. */
  let lifted: { time: number; speed: number; least: number } | null = null;
  const reset = () => {
    pulls = [];
    lifted = null;
  };

  return {
    /** What to do with an event: follow it, follow it and let the globe go, or leave the globe to its glide. */
    add(time: number, dx: number, dy: number): 'follow' | 'let go' | 'glide' {
      let last = pulls.at(-1);
      if (last && time - last.time > GAP) {
        reset();
        last = undefined;
      }
      const pull = { time, took: Math.max(4, last ? time - last.time : 16), dx, dy };
      const speed = speedOf([pull]);
      if (last && lifted) {
        const back = dx * last.dx + dy * last.dy < 0;
        if (back || speed > lifted.least * 1.5 + 0.15) reset();
        else {
          lifted.least = Math.min(lifted.least, speed);
          pulls = [pull];
          return 'glide';
        }
      }
      pulls = [...pulls.slice(-23), pull];
      if (!diesAway(pulls)) return 'follow';
      lifted = { time, speed, least: speed };
      return 'let go';
    },
    /**
     * Once the events have stopped after a let go: 'over' when the momentum ran
     * out, 'stopped' when it was cut short, by fingers put down on the trackpad
     * or because they had only slowed down and come to rest.
     */
    ended(now: number): 'over' | 'stopped' | null {
      const last = pulls.at(-1);
      if (!last || !lifted || now - last.time <= GAP) return null;
      const tooSoon = lifted.speed * Math.exp((lifted.time - last.time) / 150) > 0.12;
      const cut = tooSoon || speedOf([last]) > FAINT;
      reset();
      return cut ? 'stopped' : 'over';
    },
    reset,
  };
}
