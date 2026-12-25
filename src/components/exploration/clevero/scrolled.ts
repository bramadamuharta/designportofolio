/** The line is begun this far down the screen, and is done this much higher. */
const FROM = 0.85;
const SPAN = 0.25;

/** How much of a line is drawn by the scroll: its top and height, and the screen's, px. */
export function drawnBy(top: number, height: number, screen: number): number {
  const done = (FROM * screen - top) / (height + SPAN * screen);
  return Math.min(1, Math.max(0, done));
}
