/**
 * The colours of heat, cold to hot: the page's ground, its blue, a dark red, its orange,
 * and pale where it is hottest. Every picture on the page is painted with these and
 * nothing else (its files hold only how warm each point is).
 */
type Rgb = readonly [number, number, number];
const stops: readonly (readonly [at: number, colour: Rgb])[] = [
  [0, [2, 4, 22]],
  [0.16, [4, 21, 56]],
  [0.34, [18, 115, 180]],
  [0.46, [47, 176, 238]],
  [0.53, [124, 180, 220]],
  [0.585, [74, 36, 80]],
  [0.64, [143, 26, 34]],
  [0.73, [255, 63, 15]],
  [0.87, [255, 106, 42]],
  [1, [255, 210, 172]],
];

export function rampAt(heat: number): [number, number, number] {
  const t = Math.max(0, Math.min(1, heat));
  const next = Math.max(
    1,
    stops.findIndex(([at]) => at >= t),
  );
  const [[from, a], [to, b]] = [stops[next - 1]!, stops[next]!];
  const k = (t - from) / (to - from);
  const s = k * k * (3 - 2 * k);
  return [0, 1, 2].map((i) => Math.round(a[i]! + (b[i]! - a[i]!) * s)) as [number, number, number];
}
