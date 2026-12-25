/** The positions of his eyelids in the picture, from nearly open to shut. */
export const LIDS = 9;

/** When each position shows, for a blink that shuts, stays shut and opens (ms); 0 is open. */
export function lidsOf(shutting: number, shut: number, opening: number) {
  const duration = shutting + shut + opening;
  const down = Array.from({ length: LIDS }, (_, i) => ({ at: (shutting / LIDS) * i, lid: i + 1 }));
  const up = Array.from({ length: LIDS }, (_, i) => ({
    at: shutting + shut + (opening / LIDS) * i,
    lid: LIDS - 1 - i,
  }));
  return { duration, frames: [...down, ...up, { at: duration, lid: 0 }] };
}
