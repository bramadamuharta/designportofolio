/** How much of the room an hour keeps while another one is open. */
const NARROW = 0.12;

/** Where each hour's strip starts and how wide it is, in widths of the room. */
export function stripsOf(count: number, chosen: number | null) {
  let from = 0;
  return Array.from({ length: count }, (_, i) => {
    const width = chosen === null ? 1 / count : i === chosen ? 1 - NARROW * (count - 1) : NARROW;
    const strip = { from, width };
    from += width;
    return strip;
  });
}

/** How far a window `view` wide moves over a picture to have `centre` in its middle. */
export const panTo = (centre: number, view: number, picture: number) =>
  Math.min(picture - view, Math.max(0, centre - view / 2));
