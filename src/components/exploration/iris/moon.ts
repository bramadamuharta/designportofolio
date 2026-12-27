/**
 * The dark part of a moon lit from the right, `lit` of it 0 to 1, as an SVG path round the
 * middle: the left edge, and back along the line between light and dark.
 */
export function shade(lit: number, r: number): string {
  const line = Math.round(Math.abs(1 - 2 * lit) * r * 100) / 100;
  return `M0 ${-r}A${r} ${r} 0 0 0 0 ${r}A${line} ${r} 0 0 ${lit < 0.5 ? 0 : 1} 0 ${-r}Z`;
}

/** Where a moon hangs in the row of six: low at both ends, in units of the Figma frame. */
export const hang = (i: number) => (i - 2.5) ** 2 * 9;
