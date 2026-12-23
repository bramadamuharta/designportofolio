/**
 * The six cars on their way from the main parking to the terminal (Haul.tsx,
 * Road.tsx), step by step. Pure numbers: how far along the road each stands, in
 * percent of its width, and how far below it, in rows of the parking lot.
 */
export const STOPS = { pdct: 12, sayap: 50, terminal: 92 } as const;

/** Which step of the haul is being read, from how far the page has moved past its start. */
export const stepAt = (travelled: number, length: number, count: number) =>
  Math.min(count - 1, Math.max(0, Math.floor(travelled / length)));

export type Spot = { along: number; row: number };

/** Arriving at the gate, parked (while the terminal looks and asks), leaving, on the way. */
export function carsAt(step: number): Spot[] {
  return Array.from({ length: 6 }, (_, i) => {
    if (step === 1 || step === 2)
      return { along: STOPS.pdct - 4 + (i % 3) * 4, row: i < 3 ? 1 : 2 };
    if (step <= 0) return i < 3 ? { along: 8 + i * 4, row: 1 } : { along: 2 + (5 - i) * 4, row: 0 };
    const front = step === 3 ? 38 : 80;
    return { along: front - i * 4, row: 0 };
  });
}
