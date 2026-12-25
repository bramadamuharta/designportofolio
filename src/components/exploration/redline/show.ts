/**
 * What goes on around a car on its way in and out, as watched frame by frame in the film
 * this design follows. Everything is worked out from how far the car is from the middle:
 * `far`, 0 when it stands and 1 when the next one does.
 */
const clamp = (value: number) => Math.min(1, Math.max(0, value));
/** A quick start and a long rest. */
const rest = (value: number) => 1 - (1 - clamp(value)) ** 3;

/** How far apart two cars drive, in screens, for a car that takes this much of one. */
export const spacing = (car: number) => car + 0.4;

/**
 * The next room wipes over the one before it, from left to right, ahead of its car: where
 * its edge stands on the wall, in screens, for a car this far on its way (`p`, 0 to 1).
 */
export const edge = (p: number) => clamp((p - 0.17) / 0.7);

/** Where the same edge ends at the foot of the screen: over the floor it runs to the eye. */
export const floorEdge = (wall: number) => wall + (wall - 0.5);

/** A car this near counts as there: its name comes up, its room lights up. */
const NEAR = 0.16;
/** How far a car is when its name has sunk away. */
const SUNK = 0.42;
/** A name and its sign come up in this time, and a room lights up in this, s. */
const RISE = 1.2;
const LIGHT = 0.5;

/** How far a name is up, 0 to 1 with its sign above it, `gone` seconds later. */
export function raise(up: number, far: number, gone: number): number {
  const more = far < NEAR ? up + gone / RISE : up;
  return clamp(Math.min(more, 1 - far / SUNK));
}

/** One letter of the name: 0 under the floor, 1 standing. The first one leads. */
export const level = (up: number, letter: number, letters: number) =>
  rest((up - (0.25 * letter) / (letters - 1)) / 0.42);

/** The maker's sign, which turns to the front as it comes up from behind the letters. */
export const sign = (up: number) => rest((up - 0.38) / 0.62);

/** One line of what is said of the car. */
export const line = (up: number, far: number, index: number) =>
  rest((up - 0.12 - index * 0.07) / 0.35) * clamp(1 - far * 10);

/** The lights of a room: on when its car is nearly there, off once it is out of sight. */
export function lights(lit: number, far: number, gone: number): number {
  if (far >= 0.95) return 0;
  return clamp(far < NEAR ? lit + gone / LIGHT : lit);
}
