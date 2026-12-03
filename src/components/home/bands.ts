/**
 * How the home gallery deals the Playground's shots to its two bands.
 * Kept apart from DesignGallery.tsx so it can be tested without React.
 */

/** A band's set is repeated until it holds at least this many shots, so even a
    short band is wider than a very wide screen and the loop shows no gap. */
export const MIN_SET = 9;

/**
 * Shots go to the bands in turn: the first to the top, the second to the
 * bottom, the third to the top, and so on. A shot added to the end of the
 * Playground list therefore lands on whichever band is due, with nothing to
 * rearrange by hand.
 */
export function dealBands<T>(list: readonly T[]) {
  const top = list.filter((_, i) => i % 2 === 0);
  const bottom = list.filter((_, i) => i % 2 === 1);
  return { top, bottom };
}

/** Repeats a band's set whole until it holds at least `MIN_SET` shots. */
export function fill<T>(set: T[]) {
  if (set.length === 0) return set;
  let out = set;
  while (out.length < MIN_SET) out = [...out, ...set];
  return out;
}
