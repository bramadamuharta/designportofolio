/**
 * How the options table is read (ReadIt.tsx, TwoWays.tsx): one number in it is
 * one sentence, and each of its pieces stands somewhere on the screen. Only
 * data; the sentence itself is in the case study. Places are in the app's own
 * points, read from Brama's screens, and are of the same contract in both
 * modes: Booking, 5,385.00 Call.
 */
export type PieceName = 'right' | 'strike' | 'date' | 'price' | 'shares';
export type Mode = 'basic' | 'advanced';
export const SCREEN = { width: 375, height: 812 };

/** The order they are read in: what kind of right, at what price, until when, for how much, of how many. */
export const order: readonly PieceName[] = ['right', 'strike', 'date', 'price', 'shares'];

type Place = {
  x: number;
  y: number;
  width: number;
  height: number;
  round: number;
  /** How much larger it comes forward, so that it can be read. */
  lift: number;
};
/** That a contract covers 100 shares is written nowhere on the screens. */
export type Shown = Exclude<PieceName, 'shares'>;
export const places: Record<Mode, Record<Shown, Place>> = {
  basic: {
    right: { x: 22, y: 366, width: 164, height: 24, round: 12, lift: 1.35 },
    strike: { x: 30, y: 420, width: 120, height: 32, round: 8, lift: 1.5 },
    date: { x: 137, y: 316, width: 149, height: 32, round: 16, lift: 1.45 },
    price: { x: 195, y: 500, width: 144, height: 32, round: 8, lift: 1.5 },
  },
  advanced: {
    right: { x: 50, y: 320, width: 64, height: 32, round: 8, lift: 1.9 },
    strike: { x: 158, y: 404, width: 58, height: 32, round: 8, lift: 2 },
    date: { x: 146, y: 263, width: 149, height: 32, round: 16, lift: 1.45 },
    price: { x: 86, y: 406, width: 54, height: 28, round: 14, lift: 2 },
  },
};

/** How many pieces have been read, and how long that stays, in milliseconds. */
export type Beat = { read: number; for: number };
export const reading: readonly Beat[] = [
  { read: 0, for: 2600 },
  { read: 1, for: 4600 },
  { read: 2, for: 4600 },
  { read: 3, for: 4000 },
  { read: 4, for: 4600 },
  { read: 5, for: 4600 },
  { read: 5, for: 6500 },
];
const WHOLE = reading.length - 1;
export const scenes = { reading: { rest: WHOLE, beats: reading } };

/** What has been read, and what is being read: nothing before the first piece and once all are in. */
export const readAt = (beat: Beat): { now: PieceName | null; read: PieceName[] } => {
  const read = order.slice(0, beat.read);
  return { now: beat === reading[WHOLE] ? null : (read.at(-1) ?? null), read };
};

/** A blank in the sentence; `then` is what it says once everything has been read. */
export type Blank = { at: PieceName; says: string; then?: string };
export const saidAt = ({ at, says, then }: Blank, read: readonly PieceName[]) => {
  if (!read.includes(at)) return null;
  return then && read.length === order.length ? then : says;
};

/** The same pieces found on both screens at once (TwoWays.tsx), first none. */
export type Match = { now: Shown | null; for: number };
export const matches: readonly Match[] = [
  { now: null, for: 2400 },
  { now: 'right', for: 3000 },
  { now: 'strike', for: 3000 },
  { now: 'date', for: 3000 },
  { now: 'price', for: 3000 },
];
export const matching = { matches: { rest: 0, beats: matches } };
