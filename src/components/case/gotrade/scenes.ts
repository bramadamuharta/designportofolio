/**
 * What Gotrade's phone shows (GotradePhone.tsx), as data. Everything is in the
 * app's own points, from Brama's Figma file: a screen of 375 × 812 whose foot
 * holds a bar of 80, over which the rest scrolls.
 */
export const SCREEN = { width: 375, height: 812, nav: 80 } as const;

export type ScreenName =
  'before' | 'waiting' | 'approved' | 'pending' | 'ready' | 'rejected' | 'refunding' | 'refunded';

const VIEW = SCREEN.height - SCREEN.nav;

/**
 * `height` is how much of a screen there is without its bar; only the waiting
 * home scrolls, so the others are cut down to the top the phone shows.
 */
export const screens: Record<ScreenName, { height: number; nav: 'green' | 'blue' }> = {
  /** The home people waited on before: the version that was live, not Brama's. */
  before: { height: VIEW, nav: 'green' },
  waiting: { height: 938, nav: 'blue' },
  approved: { height: VIEW, nav: 'blue' },
  pending: { height: VIEW, nav: 'blue' },
  ready: { height: VIEW, nav: 'green' },
  rejected: { height: VIEW, nav: 'blue' },
  refunding: { height: VIEW, nav: 'blue' },
  refunded: { height: VIEW, nav: 'blue' },
};

/** How far a screen scrolls before its foot is in view. */
export const endOf = (name: ScreenName) => screens[name].height - VIEW;

/** The cards about Gotrade on the waiting home, in a row that slides by. */
export const CARDS = 6;
export const CARD = { top: 536, left: 24, width: 335, gap: 40 } as const;
/** Where the row stands when a card is the one shown. */
export const cardsAt = (card: number) => CARD.left - card * (CARD.width + CARD.gap);

/** A moment of a scene: how far it has scrolled, the card shown and how long it stays. */
export type Beat = { y: number; card: number; for: number };

const still = { rest: 0, beats: [{ y: 0, card: 0, for: 4000 }] };

export const scenes: Record<ScreenName, { rest: number; beats: readonly Beat[] }> = {
  before: still,
  waiting: {
    rest: 0,
    beats: [
      { y: 0, card: 0, for: 3500 },
      ...Array.from({ length: CARDS }, (_, card) => ({ y: endOf('waiting'), card, for: 4000 })),
    ],
  },
  approved: still,
  pending: still,
  ready: still,
  rejected: still,
  refunding: still,
  refunded: still,
};
