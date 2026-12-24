import type { ScreenName } from './scenes';

/**
 * The way of an account, as the motion graphic tells it (Journey.tsx): signed
 * up, checked, approved, a deposit, and it can trade; then the same check
 * ending in a no, and the money going back. Only data; its words are in the
 * case study. Places are in the app's own points, read from Brama's screens.
 */
export type MomentName =
  | 'signed'
  | 'checked'
  | 'approved'
  | 'pending'
  | 'ready'
  | 'question'
  | 'rejected'
  | 'refunding'
  | 'refunded';

/** The message of a screen that comes forward, and where it stands on it. */
export type MessageName =
  'creating' | 'deposit' | 'processing' | 'rejected' | 'refunding' | 'refunded';
export const messages: Record<MessageName, { x: number; y: number; height: number }> = {
  creating: { x: 24, y: 204, height: 100 },
  deposit: { x: 24, y: 204, height: 100 },
  processing: { x: 24, y: 204, height: 100 },
  rejected: { x: 20, y: 204, height: 100 },
  refunding: { x: 20, y: 485, height: 76 },
  refunded: { x: 20, y: 508, height: 92 },
};
export const MESSAGE_WIDTH = 335;

export type Moment = {
  name: MomentName;
  screen: ScreenName;
  /** Where the rocket stands on the line in the header, from the left; 420 is off the screen. */
  rocket: number;
  /** How many of the three steps are done, and the one being taken. */
  done: number;
  now?: number;
  /** The step being taken came to a no. */
  failed?: boolean;
  /** Somebody else is at work on it: Gotrade's broker, or the bank. */
  busy?: boolean;
  message?: MessageName;
  /** How long it stays, in milliseconds. */
  for: number;
};

const refused = { rocket: 73.5, done: 1, now: 1, failed: true } as const;

export const journey: readonly Moment[] = [
  { name: 'signed', screen: 'waiting', rocket: 55.5, done: 1, for: 3000 },
  {
    name: 'checked',
    screen: 'waiting',
    rocket: 196,
    done: 1,
    now: 1,
    busy: true,
    message: 'creating',
    for: 4200,
  },
  {
    name: 'approved',
    screen: 'approved',
    rocket: 266.5,
    done: 2,
    now: 2,
    message: 'deposit',
    for: 4000,
  },
  {
    name: 'pending',
    screen: 'pending',
    rocket: 304.5,
    done: 2,
    now: 2,
    busy: true,
    message: 'processing',
    for: 3600,
  },
  { name: 'ready', screen: 'ready', rocket: 420, done: 3, for: 4200 },
  { name: 'question', screen: 'waiting', rocket: 196, done: 1, now: 1, busy: true, for: 3600 },
  { name: 'rejected', screen: 'rejected', ...refused, message: 'rejected', for: 4600 },
  { name: 'refunding', screen: 'refunding', ...refused, message: 'refunding', for: 4600 },
  { name: 'refunded', screen: 'refunded', ...refused, message: 'refunded', for: 5000 },
];

export const STEPS = 3;
export type StepState = 'done' | 'now' | 'failed' | 'ahead';

/** How each of the three steps stands at a moment. */
export const stepStates = ({ done, now, failed }: Moment): StepState[] =>
  Array.from({ length: STEPS }, (_, step) => {
    if (step < done) return 'done';
    if (step === now) return failed ? 'failed' : 'now';
    return 'ahead';
  });
