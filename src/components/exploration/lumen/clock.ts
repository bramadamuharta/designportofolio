/** The four trading cities by the clock in Jakarta (UTC+7), in December. Minutes of a day. */
const DAY = 24 * 60;

/** The moment the design stands at: 20.15 in Jakarta. */
export const NOW = 20 * 60 + 15;

export type CityKey = 'sydney' | 'tokyo' | 'london' | 'newyork';

/** Hours ahead of Jakarta, and from when to when it trades by Jakarta's clock. */
export const cities: Record<CityKey, { ahead: number; open: readonly [number, number] }> = {
  sydney: { ahead: 4, open: [4, 13] },
  tokyo: { ahead: 2, open: [7, 16] },
  london: { ahead: -7, open: [15, 24] },
  newyork: { ahead: -12, open: [20, 29] },
};

export function written(minutes: number): string {
  const at = ((Math.floor(minutes) % DAY) + DAY) % DAY;
  const two = (n: number) => String(n).padStart(2, '0');
  return `${two(Math.floor(at / 60))}.${two(at % 60)}`;
}

/** The time in a city when it is so many minutes past midnight in Jakarta. */
export const cityAt = (city: CityKey, jakarta: number): string =>
  written(jakarta + cities[city].ahead * 60);

export function isOpen(city: CityKey, jakarta: number): boolean {
  const [from, to] = cities[city].open;
  return [jakarta, jakarta + DAY].some((at) => at >= from * 60 && at < to * 60);
}

/** The stretches of the day a city is open, cut at midnight. */
export function stretches(city: CityKey): (readonly [from: number, to: number])[] {
  const [from, to] = cities[city].open;
  return to > 24
    ? [
        [from, 24],
        [0, to - 24],
      ]
    : [[from, to]];
}
