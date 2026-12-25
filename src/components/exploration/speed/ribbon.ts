/**
 * The ribbon of the SPEED page as plain geometry: a line through points, each with
 * its own width, measured along its way so that it can be drawn up to any place.
 * No DOM here; `flight.ts` draws it.
 */

/** x, y and the ribbon's width there, in the page's own units. */
export type Point = readonly [x: number, y: number, width: number];
type Place = readonly [x: number, y: number];

export type Sample = {
  x: number;
  y: number;
  w: number;
  /** How far along the ribbon this is. */
  s: number;
  /** The unit vector across the ribbon. */
  nx: number;
  ny: number;
};

/** Samples between two points. */
export const STEPS = 26;

/** A smooth line (Catmull-Rom) through every point, densely sampled. */
export function trace(points: readonly Point[]): Sample[] {
  const held = [points[0]!, ...points, points.at(-1)!];
  const raw: [number, number, number][] = [];
  for (let i = 1; i < held.length - 2; i++) {
    const [a, b, c, d] = [held[i - 1]!, held[i]!, held[i + 1]!, held[i + 2]!];
    for (let k = 0; k < STEPS; k++) {
      const t = k / STEPS;
      const along = (j: 0 | 1 | 2) =>
        0.5 *
        (2 * b[j] +
          (c[j] - a[j]) * t +
          (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
          (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
      raw.push([along(0), along(1), along(2)]);
    }
  }
  raw.push([...points.at(-1)!]);
  let s = 0;
  return raw.map(([x, y, w], i) => {
    const before = raw[Math.max(0, i - 1)]!;
    const after = raw[Math.min(raw.length - 1, i + 1)]!;
    s += Math.hypot(x - before[0], y - before[1]);
    const [dx, dy] = [after[0] - before[0], after[1] - before[1]];
    const length = Math.hypot(dx, dy) || 1;
    return { x, y, w: Math.max(0.6, w), s, nx: -dy / length, ny: dx / length };
  });
}

/** The last sample at or before `s`. */
function indexAt(samples: readonly Sample[], s: number): number {
  let low = 0;
  let high = samples.length - 1;
  while (low < high) {
    const middle = (low + high + 1) >> 1;
    if (samples[middle]!.s <= s) low = middle;
    else high = middle - 1;
  }
  return low;
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function between(samples: readonly Sample[], s: number): Sample {
  const i = indexAt(samples, s);
  const [a, b] = [samples[i]!, samples[Math.min(i + 1, samples.length - 1)]!];
  const t = b.s > a.s ? Math.min(1, Math.max(0, (s - a.s) / (b.s - a.s))) : 0;
  return {
    x: mix(a.x, b.x, t),
    y: mix(a.y, b.y, t),
    w: mix(a.w, b.w, t),
    s: mix(a.s, b.s, t),
    nx: mix(a.nx, b.nx, t),
    ny: mix(a.ny, b.ny, t),
  };
}

/** Where the ribbon is after `s`, how wide, and its heading in degrees (90 is down). */
export function sampleAt(samples: readonly Sample[], s: number) {
  const { x, y, w, nx, ny } = between(samples, s);
  return { x, y, w, angle: (Math.atan2(-nx, ny) * 180) / Math.PI };
}

const tidy = (value: number) => Math.round(value * 10) / 10 || 0;

/** The ribbon's own shape between two places along it, as an SVG path. */
export function outline(samples: readonly Sample[], from: number, to: number): string {
  if (to <= from) return '';
  const inside = samples.slice(indexAt(samples, from) + 1, indexAt(samples, to) + 1);
  const line = [between(samples, from), ...inside, between(samples, to)];
  const edge = (side: 1 | -1) =>
    line.map(
      ({ x, y, w, nx, ny }) => `${tidy(x + (side * nx * w) / 2)} ${tidy(y + (side * ny * w) / 2)}`,
    );
  return `M${edge(1).join('L')}L${edge(-1).reverse().join('L')}Z`;
}

/** How much of the pace is even along the ribbon, rather than tied to its depth. */
const EVEN = 0.35;

/**
 * For every sample, how far down the page the reader is when the ribbon gets there.
 * It goes by the deepest place so far, or the ribbon would have to run backwards
 * where it climbs, eased with an even pace, so that a climb is not one jump.
 */
export function reachKeys(samples: readonly Sample[]): number[] {
  const all = samples.at(-1)!.s;
  const start = samples[0]!.y;
  const end = Math.max(...samples.map(({ y }) => y));
  let deepest = -Infinity;
  return samples.map(({ y, s }) => {
    deepest = Math.max(deepest, y);
    return mix(deepest, start + ((end - start) * s) / all, EVEN);
  });
}

/** How far along the ribbon is drawn when the reader is `y` down the page. */
export function reach(samples: readonly Sample[], keys: readonly number[], y: number): number {
  if (y <= keys[0]!) return 0;
  if (y >= keys.at(-1)!) return samples.at(-1)!.s;
  let low = 0;
  let high = keys.length - 1;
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if (keys[middle]! <= y) low = middle;
    else high = middle;
  }
  const t = (y - keys[low]!) / (keys[high]! - keys[low]!);
  return mix(samples[low]!.s, samples[high]!.s, t);
}

/** A shot's flight: a cubic curve as ribbon points, its width going through `widths`. */
export function arc(
  a: Place,
  b: Place,
  c: Place,
  d: Place,
  widths: readonly [start: number, middle: number, end: number],
): Point[] {
  const STOPS = 8;
  return Array.from({ length: STOPS + 1 }, (_, i) => {
    const t = i / STOPS;
    const r = 1 - t;
    const along = (j: 0 | 1) =>
      tidy(r * r * r * a[j] + 3 * r * r * t * b[j] + 3 * r * t * t * c[j] + t * t * t * d[j]);
    const width = t < 0.5 ? mix(widths[0], widths[1], t * 2) : mix(widths[1], widths[2], t * 2 - 1);
    return [along(0), along(1), width] as const;
  });
}
