/**
 * The deck's geometry, kept apart from React so it can be tested: where each
 * card stands for a given position along the endless loop.
 *
 * The position is a float. Its integer part names the front card; its
 * fraction is how far the deck is between two cards. The cards behind the
 * front are the ones already passed, receding up the stage; the next card
 * waits in a slot below the front and rises out of it.
 */

/** How many cards stand in the stack at once; the rest wait out of sight. */
export const VISIBLE = 6;
/** First gap between the front card's top and the next card's, as a share of card height. */
export const GAP = 0.47;
/** Each further gap is this share of the one before, so the stack compresses as it recedes. */
export const DECAY = 0.74;
/** Card width over card height. */
export const RATIO = 1.5;

/** Remainder that is never negative, so the loop can be run either way without end. */
export function wrap(value: number, length: number) {
  return ((value % length) + length) % length;
}

/**
 * Where card `index` stands when the deck is at `position`: 0 in front, 1 the
 * card behind it, up to `count - 1`; between -1 and 0 it is in the slot below
 * the front, rising into place or dropping back.
 */
export function relOf(position: number, index: number, count: number) {
  return wrap(position - index + 1, count) - 1;
}

export type Placement = {
  /** Vertical offset in px from the front card's place (negative is up). */
  y: number;
  scale: number;
  /** rotateX in degrees: the card tips back as it drops into the slot. */
  tilt: number;
  opacity: number;
  /** Opacity of the veil in the ground's colour that sinks rear cards into the page. */
  veil: number;
  z: number;
};

/**
 * The card at `rel`, for a card `height` px tall. `fan` runs from 0 (every
 * card stacked on the front one) to 1 (the stack fanned out), for the entrance.
 */
export function placement(rel: number, fan: number, height: number): Placement {
  const z = 1000 - Math.round(rel * 100);

  if (rel < 0) {
    const out = -rel;
    return {
      y: out * (height + 28),
      scale: 1 + 0.03 * out,
      tilt: out * 12,
      opacity: 1,
      veil: 0,
      z,
    };
  }

  const depth = Math.min(rel, VISIBLE) * fan;
  const lift = (-height * GAP * (1 - DECAY ** depth)) / (1 - DECAY);
  return {
    y: lift === 0 ? 0 : lift,
    scale: 1 - 0.085 * depth,
    tilt: 0,
    opacity: rel > VISIBLE - 1 ? Math.max(0, VISIBLE - rel) : 1,
    veil: depth * 0.1,
    z,
  };
}

/** The whole stack's height as a multiple of one card's: the front, every visible gap, a little room. */
export function stackHeight() {
  return 1 + (GAP * (1 - DECAY ** VISIBLE)) / (1 - DECAY) + 0.06;
}

/**
 * Where a wheel or drag gesture comes to rest, given where it ended
 * (`target`) and where it began (`start`). A nudge of more than a fifth of a
 * card counts as asking for the next (or previous) card.
 */
export function settle(target: number, start: number) {
  const moved = target - start;
  if (moved > 0) return Math.ceil(target - 0.2);
  if (moved < 0) return Math.floor(target + 0.2);
  return Math.round(target);
}

/** A short list repeated until it holds at least `min` cards, so any filter still loops. */
export function loopOf<T>(list: readonly T[], min: number): T[] {
  if (list.length === 0) return [];
  const repeats = Math.max(1, Math.ceil(min / list.length));
  return Array.from({ length: list.length * repeats }, (_, index) => list[index % list.length]!);
}

/** One from each group in turn, so a mixed deck never runs a long streak of one kind. */
export function interleave<T>(groups: ReadonlyArray<readonly T[]>): T[] {
  const out: T[] = [];
  const longest = Math.max(0, ...groups.map((group) => group.length));
  for (let round = 0; round < longest; round++) {
    for (const group of groups) {
      const item = group[round];
      if (item !== undefined) out.push(item);
    }
  }
  return out;
}
