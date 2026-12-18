/**
 * The Works deck as numbers: where each card stands for a place in the scroll,
 * where the scroll comes to rest, and the filters as they are written in the
 * address. Plain functions, tested without a browser.
 */
import type { WorkType } from '@/content/site';

export type View = 'list' | 'grid';
export type Platform = WorkType | 'all';
export type Filters = { view: View; platform: Platform };

const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));

/** `value` brought into 0 up to `count`, also from below zero. */
const round = (value: number, count: number) => ((value % count) + count) % count;

/**
 * How many times the list is laid out in the deck. The deck goes round without
 * an end, and the card in front has to leave while the next one rises, so a
 * list of one or two is repeated.
 */
export const copiesFor = (count: number) => (count === 1 || count === 2 ? 2 : 1);

/**
 * Where card `i` stands when the deck is at `place` (2 is the third card in
 * front, 2.5 half way to the fourth): 0 in front, below zero for the ones
 * passed, which peek out above it, over zero for the ones to come, below. The
 * list is a ring, so `place` runs on past either end of it.
 */
export function offsetOf(i: number, place: number, count: number): number {
  const ahead = round(i - place, count);
  return ahead > count / 2 ? ahead - count : ahead;
}

/** What a card loses of its size with each step back. */
const SMALLER = 0.06;
/** How far two cards part, in their own height, to change places. */
const PART = 0.44;
/** How far they lean away while they do, degrees. */
const LEAN = 16;

/**
 * How a card looks at an offset. At rest one large card covers the others, of
 * which only an edge is seen above and below. On the way from one to the next
 * the two part, the front one up and the next one down, until they clear each
 * other half way; there they change places, and close again.
 *
 * `lift` is down, in heights of a card; `peek` is down, in the deck's small
 * step; `tilt` is in degrees, the top away from us; `dim` is how far it has
 * sunk into the dark; `show` is its opacity.
 */
export function poseAt(offset: number, count: number) {
  const away = Math.abs(offset);
  const parted = away < 1 ? Math.sin(Math.PI * offset) : 0;
  return {
    lift: parted * PART + (offset * SMALLER) / 2,
    peek: offset * (1.15 - 0.15 * away),
    scale: 1 - SMALLER * away,
    tilt: parted === 0 ? 0 : -parted * LEAN,
    dim: clamp(away * 0.22, 0, 0.6),
    // Gone by the time it has to pass from the bottom of the ring to the top.
    show: clamp((Math.min(count / 2, 2.6) - away) * 2),
  };
}

/**
 * How much of a card at `offset` lies behind the one in front (at `front`), as
 * a share of its own height. That part is cut away: the glass of the front
 * card is clear, and only the sky should show through it.
 */
export function hiddenShare(offset: number, front: number, count: number): number {
  const card = poseAt(offset, count);
  const over = poseAt(front, count);
  const apart = Math.abs(card.lift - over.lift);
  return clamp((over.scale / 2 + card.scale / 2 - apart) / card.scale);
}

/**
 * The entrance, in ms (Brama, 2026-12-18: the old one turned the whole deck
 * and felt rushed). The card in front comes in by itself; when it has nearly
 * settled, the ones behind slide out from under it, those before it upward and
 * those to come downward.
 */
const ENTRANCE = { front: 900, wait: 700, behind: 1400 };

/** Quick to start, a long glide to rest. */
const glide = (x: number) => 1 - (1 - clamp(x)) ** 3;

/** How far in the entrance is, `ms` after it began: 0 not yet seen, 1 in place. */
export function entranceAt(ms: number): { front: number; behind: number } {
  return {
    front: glide(ms / ENTRANCE.front),
    behind: glide((ms - ENTRANCE.wait) / ENTRANCE.behind),
  };
}

/** How much of the way to the next card counts as meaning to go there. */
const INTENT = 0.12;

/** The card the deck comes to rest on, having left `from` and stopped at `place`. */
export function settleOn(place: number, from: number): number {
  const moved = place - from;
  const whole = moved > 0 ? Math.floor(place) : Math.ceil(place);
  const rest = Math.abs(place - whole);
  // Adding 0 turns −0 into 0.
  return (rest > INTENT ? whole + Math.sign(moved) : whole) + 0;
}

/** Where card `i` comes to the front the soonest, seen from `place`. */
export function nearestTo(i: number, place: number, count: number): number {
  const on = round(i - place, count);
  return place + (on < count / 2 ? on : on - count);
}

export function readFilters(params: URLSearchParams): Filters {
  const platform = params.get('platform');
  return {
    view: params.get('view') === 'grid' ? 'grid' : 'list',
    platform: platform === 'mobile' || platform === 'web' ? platform : 'all',
  };
}

export function writeFilters({ view, platform }: Filters): string {
  const params = new URLSearchParams();
  if (view !== 'list') params.set('view', view);
  if (platform !== 'all') params.set('platform', platform);
  const query = params.toString();
  return query && `?${query}`;
}
