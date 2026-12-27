/**
 * The match cut between two shows, as numbers. A round thing stands behind every cast (a
 * moon, a record, a star, a bowl, a clock): it turns over like a coin, the hole it leaves
 * opens on to the next world, and on its back is the next show's round thing. `t` is how far
 * it has gone, 0 to 1, whichever way it is played and whoever moves it.
 */
const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** When the hole starts to grow, and how gently. */
const OPENS = 0.28;
const GENTLE = 2;
/** The hole stays just inside the edge of the coin that covers it. */
const INSIDE = 0.985;

/** The radius of the hole: behind the coin at first, past every corner at the end. */
export function hole(t: number, disc: number, full: number): number {
  const open = clamp((t - OPENS) / (1 - OPENS)) ** GENTLE;
  return disc * INSIDE + (full - disc * INSIDE) * open;
}

/** Which side of the coin is seen, how far it is turned (degrees), and how dark it gets. */
export function coin(t: number) {
  const back = t >= 0.5;
  return { back, angle: (back ? 180 : 0) - 180 * t, dark: Math.sin(Math.PI * clamp(t)) };
}

/**
 * How far each cast is from its place, in ways out of the picture (1 is just out of it): the
 * one leaving goes left, ahead of the title that comes up where it was.
 */
export function casts(t: number) {
  return { leaving: -1.45 * clamp(t) ** 1.35, coming: 1.12 * (1 - clamp(t)) ** 1.35 };
}

/** How near each world is: the old one is gone into, the new one draws back to its place. */
export function near(t: number) {
  return { leaving: 1 + 0.22 * t, coming: 1 + 0.24 * (1 - t) };
}

/** How open letter `i` of `count` is, 0 on its edge to 1 facing us: they turn over in line. */
export function letter(t: number, i: number, count: number, coming: boolean): number {
  const place = count > 1 ? i / (count - 1) : 0;
  const from = coming ? 0.62 + 0.16 * place : 0.02 + 0.18 * place;
  const gone = clamp((t - from) / 0.2);
  return coming ? gone : 1 - gone;
}

/** How much of the words under the title can be read: gone early, back last. */
export function words(t: number, coming: boolean): number {
  return coming ? clamp((t - 0.72) / 0.24) : 1 - clamp((t - 0.02) / 0.2);
}

/** The minute hand of the clock that never gets past ten past: it tries, and falls back. */
export function tick(seconds: number): number {
  const at = ((seconds % 2) + 2) % 2;
  if (at < 0.1) return (at / 0.1) * 5;
  if (at < 0.7) return 5;
  return at < 0.9 ? 5 * (1 - (at - 0.7) / 0.2) : 0;
}
