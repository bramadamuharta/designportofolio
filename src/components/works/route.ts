import type { Route } from './drift';

/**
 * Planets along a page's scroll (About, Brama 2026-12-18): one stop each, spread
 * over the page, so that reading down it is a journey outward past them. Pure
 * numbers, drawn by drift.ts: where a planet stands on the screen (−1 to 1 from
 * the middle, across and up) and how large it is (its radius in half-heights).
 */

/** The part of the page the stops are spread over: the end (the contact) is open sky. */
const REACH = 0.8;
/** How fast a planet rises against the page: half its pace, far behind the words. */
const PARALLAX = 0.5;
/**
 * How far it stands from the middle, across, on a wide screen and an upright
 * one: a little past the edge, clear of the words.
 */
const SIDE = { wide: 1.02, tall: 1 } as const;

export type RouteStop = {
  /** Which planet, in the order they come, and how many there are. */
  i: number;
  count: number;
  /** Screens scrolled so far, and the screens there are to scroll. */
  travelled: number;
  total: number;
  /** Its radius at its stop, in half-heights of a wide screen. */
  size: number;
  wide: boolean;
  /**
   * Where the page wants this planet, in screens (a case study's chapter); null
   * when the page has no chapter left for it; else spread evenly.
   */
  stop?: number | null;
  /** Which side it passes on, right (1) or left (−1); else every other planet changes sides. */
  side?: 1 | -1;
};

export function routePlace({ i, count, travelled, total, size, wide, ...asked }: RouteStop) {
  const stop = asked.stop ?? (total * REACH * (i + 0.5)) / count;
  const past = travelled - stop;
  const y = past * 2 * PARALLAX;
  const grown = size * (wide ? 1 : 0.7) * (1 + 0.12 * Math.max(-1.5, Math.min(1.5, past)));
  return {
    x: (asked.side ?? (i % 2 === 0 ? 1 : -1)) * (wide ? SIDE.wide : SIDE.tall),
    y,
    size: grown,
    // A ring reaches past the ball: a little room before it counts as gone.
    shown: asked.stop !== null && Math.abs(y) < 1 + grown * 1.5,
  };
}

/**
 * The planets met down a long page (About, a case study), outward from Earth,
 * each with its radius in half-heights of the screen at its stop.
 */
export const OUTWARD: Route = [
  { id: 'earth', size: 0.34 },
  { id: 'mars', size: 0.2 },
  { id: 'jupiter', size: 0.4 },
  { id: 'saturn', size: 0.2 },
  { id: 'uranus', size: 0.24 },
  { id: 'neptune', size: 0.26 },
];

/** The same planets, all passing on the right: on a case study the left holds its flight path. */
export const OUTWARD_RIGHT: Route = OUTWARD.map((planet) => ({ ...planet, side: 1 }));

/**
 * About (Brama, 2026-12-23): Earth is the ground he stands on in the first
 * screen, so the way out starts at Mars. All on the right: the left holds the
 * title of what is being read.
 */
export const FROM_EARTH: Route = [
  { id: 'mars', size: 0.34, side: 1 },
  { id: 'uranus', size: 0.26, side: 1 },
  { id: 'neptune', size: 0.26, side: 1 },
];
