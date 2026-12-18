/**
 * The numbers of the Exploration globe: where its cards lie, which one is under
 * the pointer, and how the globe turns. The globe has a radius of 1 and stands
 * at the origin; latitude and longitude are in radians, and longitude 0 faces
 * the camera while the globe is not turned. Pure, so it is tested.
 */
import type { CategoryKey } from '@/content/playground';

export type Turn = {
  /** About the globe's own axis. */
  yaw: number;
  /** The axis tipped toward us, so that this latitude faces the camera. */
  pitch: number;
};

export type Point = { lat: number; lon: number };
export type Cell = Point & {
  /** Which shot it shows. */
  shot: number;
};

const TAU = 2 * Math.PI;

/** Rows of cards; an odd number, so that one lies on the equator. */
const ROWS = 19;
/** The room between two cards: close, yet each one stands on its own (Brama, 2026-12-18). */
const GAP = 0.013;
const HEIGHT = Math.PI / (ROWS + 0.6) - GAP;

/** A tile's size on the globe, in radians, and the room round it: 3:2, as the shots. */
export const CELL = { width: HEIGHT * 1.5, height: HEIGHT, gap: GAP } as const;

/** How far the camera stands from the middle of the globe. */
export const DISTANCE = 2.7;
/** The poles never come to the front: their cards crowd. */
export const MAX_PITCH = 0.72;

const spread = (a: Point, b: Point) =>
  Math.acos(
    Math.max(
      -1,
      Math.min(
        1,
        Math.sin(a.lat) * Math.sin(b.lat) +
          Math.cos(a.lat) * Math.cos(b.lat) * Math.cos(a.lon - b.lon),
      ),
    ),
  );

/**
 * Covers the globe with cards, row by row, and deals the shots to them: each
 * card takes the shot whose nearest copy is furthest away, so that the same
 * one never lies beside itself however few there are to go round.
 */
export function dealSphere(count: number): Cell[] {
  if (count === 0) return [];
  const places: Point[] = [];
  for (let r = 0; r < ROWS; r++) {
    const lat = (r - (ROWS - 1) / 2) * (HEIGHT + GAP);
    const edge = Math.cos(Math.min(Math.abs(lat) + HEIGHT / 2, Math.PI / 2));
    const across = Math.max(1, Math.floor((TAU * edge) / (CELL.width + GAP)));
    for (let c = 0; c < across; c++) {
      // Every other row starts half a card on, like bricks.
      places.push({ lat, lon: (((c + (r % 2) / 2) / across) * TAU) % TAU });
    }
  }
  // From the equator out, so that the rows most seen are dealt with the most choice.
  const order = places
    .map((_, i) => i)
    .sort((a, b) => Math.abs(places[a]!.lat) - Math.abs(places[b]!.lat) || a - b);
  const dealt: Cell[][] = Array.from({ length: count }, () => []);
  const cells: Cell[] = new Array(places.length);
  for (const i of order) {
    const place = places[i]!;
    let best = 0;
    let room = -1;
    for (let shot = 0; shot < count; shot++) {
      const near = Math.min(
        // Beyond a few cards away it makes no difference; the rarer one goes first.
        CELL.width * 3.6,
        ...dealt[shot]!.map((other) => spread(place, other)),
      );
      const score = near - dealt[shot]!.length * 0.002;
      if (score > room) [best, room] = [shot, score];
    }
    const cell = { ...place, shot: best };
    cells[i] = cell;
    dealt[best]!.push(cell);
  }
  return cells;
}

/** The same angle, from −π to π. */
const wrap = (angle: number) => angle - TAU * Math.round(angle / TAU);

/**
 * The card that covers a point of the globe, or −1 between the cards; `grow`
 * counts the cards this much larger, as a lifted one is drawn.
 */
export function cellAt(cells: readonly Cell[], lat: number, lon: number, grow = 1): number {
  return cells.findIndex((cell) => {
    if (Math.abs(lat - cell.lat) > CELL.height) return false;
    // The point on the card's own flat plane, as the card is laid out.
    const turn = wrap(lon - cell.lon);
    const ahead =
      Math.sin(lat) * Math.sin(cell.lat) + Math.cos(lat) * Math.cos(cell.lat) * Math.cos(turn);
    if (ahead <= 0) return false;
    const x = (Math.cos(lat) * Math.sin(turn)) / ahead;
    const y =
      (Math.sin(lat) * Math.cos(cell.lat) - Math.cos(lat) * Math.sin(cell.lat) * Math.cos(turn)) /
      ahead;
    return Math.abs(x) <= (CELL.width * grow) / 2 && Math.abs(y) <= (CELL.height * grow) / 2;
  });
}

/**
 * The point of the globe at a place on the screen, measured from the middle of
 * the globe in its radii as seen (1 is its outline), or null beside it.
 */
export function pointUnder(x: number, y: number, { yaw, pitch }: Turn): Point | null {
  // A ray from the camera; at one radius out it just touches the globe.
  const slope = 1 / Math.sqrt(DISTANCE * DISTANCE - 1);
  const [dx, dy] = [x * slope, y * slope];
  const a = dx * dx + dy * dy + 1;
  const b = -DISTANCE;
  const root = b * b - a * (DISTANCE * DISTANCE - 1);
  if (root < 0) return null;
  const along = (-b - Math.sqrt(root)) / a;
  const [px, py, pz] = [dx * along, dy * along, DISTANCE - along];
  // Undo the pitch, then the yaw.
  const qy = py * Math.cos(pitch) + pz * Math.sin(pitch);
  const qz = pz * Math.cos(pitch) - py * Math.sin(pitch);
  return { lat: Math.asin(Math.max(-1, Math.min(1, qy))), lon: Math.atan2(px, qz) - yaw };
}

/** The turn that brings a point to the front, the short way round from `from`. */
export function turnTo({ lat, lon }: Point, from: Turn): Turn {
  return {
    yaw: from.yaw + wrap(-lon - from.yaw),
    pitch: Math.max(-MAX_PITCH, Math.min(MAX_PITCH, lat)),
  };
}

/** The copy of a shot nearest to the front, or −1 when the globe does not show it. */
export function nearestOf(cells: readonly Cell[], shot: number, { yaw, pitch }: Turn): number {
  const front = { lat: pitch, lon: -yaw };
  let best = -1;
  let least = Infinity;
  cells.forEach((cell, i) => {
    if (cell.shot !== shot) return;
    const away = spread(cell, front);
    if (away < least) [best, least] = [i, away];
  });
  return best;
}

/* ── A throw ─────────────────────────────────────────────────────────────── */

/** How fast a thrown globe loses its spin, a second: it glides on for a while (Brama, 2026-12-18). */
export const FRICTION = 1.1;
/** The moves a throw is measured over, ms before letting go, and how long a rest before it means none. */
const THROW = { over: 100, rested: 80 } as const;

export type Move = Turn & { time: number };

/**
 * How fast the globe was turning as it was let go, radians a second: over the
 * last moves, not the very last one, which is often a twitch of the hand.
 */
export function throwSpeed(moves: readonly Move[], now: number): Turn {
  const last = moves.at(-1);
  if (!last || now - last.time > THROW.rested) return { yaw: 0, pitch: 0 };
  const first = moves.find((move) => move.time >= last.time - THROW.over && move !== last);
  if (!first) return { yaw: 0, pitch: 0 };
  const seconds = (last.time - first.time) / 1000;
  return { yaw: (last.yaw - first.yaw) / seconds, pitch: (last.pitch - first.pitch) / seconds };
}

/**
 * The spin a moment later: a thrown globe runs down, as a spun ball does, into
 * its own slow turn (`drift`, radians a second) rather than to a stop; the tilt
 * runs down to none.
 */
export function coast(speed: Turn, drift: number, seconds: number): Turn {
  const left = Math.exp(-FRICTION * seconds);
  return { yaw: drift + (speed.yaw - drift) * left, pitch: speed.pitch * left };
}

/**
 * The globe's radius on screen, px: larger than the screen each way, so it runs
 * off every side, and just short of the corners, where the sky shows past its
 * curve and tells it is a ball.
 */
export function globeRadius(width: number, height: number): number {
  const corner = Math.hypot(width, height) / 2;
  return Math.max(corner * 0.88, (Math.max(width, height) / 2) * 1.02);
}

/* ── The filters, kept in the address ───────────────────────────────────── */

/** Grid is the globe: Brama's name for it (2026-12-18). */
export type View = 'grid' | 'list';
export type Category = CategoryKey | 'all';
export type Filters = { view: View; category: Category };

const CATEGORIES: readonly string[] = ['mobile', 'web', 'exploration'] satisfies CategoryKey[];

export function readFilters(params: URLSearchParams, usual: View): Filters {
  const view = params.get('view');
  const category = params.get('category');
  return {
    view: view === 'grid' || view === 'list' ? view : usual,
    category: category && CATEGORIES.includes(category) ? (category as CategoryKey) : 'all',
  };
}

export function writeFilters({ view, category }: Filters, usual: View = 'grid'): string {
  const params = new URLSearchParams();
  if (view !== usual) params.set('view', view);
  if (category !== 'all') params.set('category', category);
  const query = params.toString();
  return query && `?${query}`;
}
