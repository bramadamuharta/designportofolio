import type { Pair } from './lens';

/**
 * A round window that opens on to a picture, moved by transforms only: the window is scaled,
 * and the picture in it scaled back, so that the picture itself stands still. The first child
 * of `window` is the picture, as large as `box`.
 */
export function porthole(window: HTMLElement, [x, y]: Pair, r: number, [wide, tall]: Pair) {
  const full = reach([x, y], [wide, tall]);
  const size = Math.max(0.001, r / full);
  Object.assign(window.style, {
    width: `${full * 2}px`,
    height: `${full * 2}px`,
    transform: `translate(${x - full}px, ${y - full}px) scale(${size})`,
  });
  Object.assign((window.firstElementChild as HTMLElement).style, {
    left: `${full - x}px`,
    top: `${full - y}px`,
    width: `${wide}px`,
    height: `${tall}px`,
    transformOrigin: `${x}px ${y}px`,
    transform: `scale(${1 / size})`,
  });
}

/** From this point past every corner of the box. */
export function reach([x, y]: Pair, [wide, tall]: Pair): number {
  return Math.hypot(Math.max(x, wide - x), Math.max(y, tall - y)) * 1.01;
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/**
 * The oldest ending there is: the picture opens as it comes up the screen and closes to a
 * point as it leaves, 0 shut to 1 open, by where its top and bottom are (px).
 */
export function shutter(top: number, bottom: number, screen: number) {
  const opened = clamp((0.95 - top / screen) / 0.6);
  const left = clamp((bottom / screen - 0.36) / 0.46);
  return { opened: 0.1 + 0.9 * opened ** 2, left: left ** 1.6, leaving: left < 1 };
}
