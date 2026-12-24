import { cssEase, type EaseName } from '@/lib/motion';

/**
 * What moves on the referral's screens (Reel.tsx): which part, when, how long
 * and through which frames, in the app's own points and in milliseconds. Only
 * data. The first two are Brama's own animations; the wallet stood still in his
 * design, and was given its movement for this case study (2026-12-24).
 */
export type Frame = { transform?: string; opacity?: number; offset?: number; easing?: string };
export type Track = {
  part: string;
  at: number;
  for: number;
  ease: EaseName | 'linear' | 'ease' | 'ease-in-out' | 'ease-out';
  frames: readonly Frame[];
};
export type Film = { length: number; tracks: readonly Track[] };
type Spark = readonly [x: number, y: number, size: number];

const move = (
  part: string,
  [at, length, ease]: readonly [at: number, length: number, ease: Track['ease']],
  ...frames: Frame[]
): Track => ({ part, at, for: length, ease, frames });

/** Something small coming out at once, for what then moves by a track of its own. */
const out = (part: string, at: number, length = 10) =>
  move(part, [at, length, 'linear'], { opacity: 0 }, { opacity: 1 });
const away = (part: string, at: number, length = 250) =>
  move(part, [at, length, 'linear'], { opacity: 1 }, { opacity: 0 });
const twinkle = (part: string, at: number) =>
  move(
    part,
    [at, 520, 'ease-out'],
    { transform: 'scale(0) rotate(-60deg)', opacity: 0 },
    { transform: 'scale(1.25) rotate(10deg)', opacity: 1, offset: 0.6 },
    { transform: 'scale(1)', opacity: 1 },
  );

/** Where the sparks stand. In the rewards, some are round the new card and some round the open one. */
export const sparks: Record<'arrival' | 'wallet' | 'new' | 'open', readonly Spark[]> = {
  arrival: [
    [255, 126, 19.5],
    [200.6, 235, 13],
    [94, 223, 13],
    [285, 198.5, 18],
    [74, 191, 11],
    [115, 108, 16],
    [145.5, 216.5, 8],
  ],
  wallet: [
    [230.7, 119, 14.4],
    [125.7, 127.4, 16.8],
    [186, 174, 17.3],
    [114.4, 216, 17.3],
  ],
  new: [
    [38, 186, 26],
    [312, 226, 20],
    [300, 520, 28],
    [30, 470, 18],
    [70, 150, 14],
  ],
  open: [
    [34, 92, 26],
    [318, 130, 20],
    [306, 398, 28],
    [28, 360, 18],
    [296, 72, 14],
  ],
};

/** The point each layer turns and grows round. */
export const origins = {
  question: [181, 172],
  google: [137, 174],
  amazon: [223, 175],
  netflix: [104, 188],
  apple: [259, 190],
  back: [188, 288],
  front: [188, 288],
  stack: [232, 306],
  note1: [188, 236],
  note2: [188, 236],
  note3: [188, 236],
  coin1: [109, 155],
  coin2: [267, 143],
  coin3: [248, 230],
  coin4: [156, 270],
  coin5: [253, 281],
} as const;

/** The page to share from: the closed card, then four more from behind it. */
const behind = [
  ['google', 44, 2, -13, 820],
  ['amazon', -42, 1, 8, 820],
  ['netflix', 77, -12, -17, 930],
  ['apple', -78, -14, 20, 930],
] as const;
const arrival: Film = {
  length: 5200,
  tracks: [
    move(
      'question',
      [250, 850, 'expo'],
      { transform: 'translateY(46px) scale(0.6)', opacity: 0 },
      { opacity: 1, offset: 0.35 },
      { transform: 'none', opacity: 1 },
    ),
    ...behind.flatMap(([part, x, y, turn, at]) => [
      move(
        part,
        [at, 1100, 'expo'],
        { transform: `translate(${x}px, ${y}px) rotate(${turn}deg) scale(0.86)` },
        { transform: 'none' },
      ),
      out(part, at - 10),
    ]),
    ...sparks.arrival.map((_, i) => twinkle(`spark${i}`, 1500 + i * 70)),
  ],
};

/** The closed card where it lies in the list, and where it stands once open. */
const inList = 'translate(85.5px, -20px) scale(0.6118)';
const open = 'translate(0px, -111px) scale(1)';
/** My rewards: a new one shines, waits in the list, is pressed, and opens. */
const rewards: Film = {
  length: 9600,
  tracks: [
    move(
      'card',
      [250, 750, 'overshoot'],
      { transform: 'translateY(40px) scale(0.5)', opacity: 0 },
      { opacity: 1, offset: 0.4 },
      { transform: 'none', opacity: 1 },
    ),
    move(
      'glow',
      [350, 1000, 'ease-out'],
      { opacity: 0, transform: 'scale(0.4)' },
      { opacity: 1, transform: 'scale(1.15)', offset: 0.5 },
      { opacity: 0.7, transform: 'scale(1)' },
    ),
    ...[850, 6250].map((at, i) =>
      move(
        `glint${i}`,
        [at, 750, 'ease-in-out'],
        { transform: 'translateX(-140%)' },
        { transform: 'translateX(380%)' },
      ),
    ),
    ...sparks.new.flatMap((_, i) => [twinkle(`new${i}`, 800 + i * 80), away(`new${i}`, 2350)]),
    move(
      'count',
      [900, 500, 'expo'],
      { opacity: 0, transform: 'translateY(14px)' },
      { opacity: 1, transform: 'none' },
    ),
    away('count', 2350),
    move('glow', [2350, 350, 'linear'], { opacity: 0.7 }, { opacity: 0 }),
    away('veil', 2450, 550),
    move('card', [2400, 850, 'ease-in-out'], { transform: 'none' }, { transform: inList }),
    move(
      'tap',
      [3450, 500, 'ease-in-out'],
      { opacity: 0, transform: 'translate(40px, 90px)' },
      { opacity: 1, transform: 'none' },
    ),
    move(
      'tap',
      [4000, 420, 'linear'],
      { transform: 'scale(1)', opacity: 1 },
      { transform: 'scale(0.75)', opacity: 1, offset: 0.4 },
      { transform: 'scale(1.5)', opacity: 0 },
    ),
    move('card', [4300, 1000, 'ease-in-out'], { transform: inList }, { transform: open }),
    move(
      'turn',
      [4300, 1950, 'ease'],
      { transform: 'rotateY(0deg)' },
      { transform: 'rotateY(1260deg)' },
    ),
    out('page', 4350, 350),
    ...sparks.open.map((_, i) => twinkle(`open${i}`, 6050 + i * 80)),
    move(
      'words',
      [6350, 600, 'expo'],
      { opacity: 0, transform: 'translateY(18px)' },
      { opacity: 1, transform: 'none' },
    ),
  ],
};

const coins = [
  ['coin1', 1250],
  ['coin2', 1370],
  ['coin3', 1310],
  ['coin4', 1480],
  ['coin5', 1600],
] as const;
const notes = [
  ['note2', 0, 0, 860],
  ['note1', 12, 18, 980],
  ['note3', -12, -18, 1100],
] as const;
/** The influencer's wallet: the money comes up out of it, and the coins are thrown out. */
const wallet: Film = {
  length: 5600,
  tracks: [
    ...['back', 'front'].map((part) =>
      move(
        part,
        [200, 800, 'ease-out'],
        { transform: 'translateY(40px) scale(0.5)', opacity: 0 },
        { transform: 'translateY(-8px) scale(1.05, 1.03)', opacity: 1, offset: 0.55 },
        { transform: 'scale(0.98, 1.02)', offset: 0.78 },
        { transform: 'none', opacity: 1 },
      ),
    ),
    ...notes.flatMap(([part, x, turn, at]) => [
      move(
        part,
        [at, 900, 'ease-out'],
        { transform: `translate(${x}px, 46px) rotate(${turn}deg) scale(0.55)` },
        { transform: 'translateY(-7px) scale(1.03)', offset: 0.6 },
        { transform: 'none' },
      ),
      out(part, at - 10),
    ]),
    ...coins.flatMap(([part, at]) => {
      // From the mouth of the wallet, over a small arc, to its own place.
      const [x, y] = [188 - origins[part][0], 190 - origins[part][1]];
      const arc = Math.min(y, 0) * 0.3 - 46;
      return [
        move(
          part,
          [at, 950, 'linear'],
          { transform: `translate(${x}px, ${y}px) scale(0.2) rotateY(0deg)`, easing: 'ease-out' },
          {
            transform: `translate(${x * 0.35}px, ${arc}px) scale(0.95) rotateY(360deg)`,
            offset: 0.5,
            easing: 'ease-in',
          },
          { transform: 'translateY(3px) scale(1.04, 0.96) rotateY(720deg)', offset: 0.86 },
          { transform: 'rotateY(720deg)' },
        ),
        out(part, at, 120),
      ];
    }),
    move(
      'stack',
      [1450, 450, 'overshoot'],
      { transform: 'translateY(-14px) scale(0.7)', opacity: 0 },
      { transform: 'none', opacity: 1 },
    ),
    ...sparks.wallet.map((_, i) => twinkle(`spark${i}`, 2350 + i * 90)),
  ],
};

export const films = { arrival, rewards, wallet };
export type FilmName = keyof typeof films;

const moves = (track: Track) =>
  (['transform', 'opacity'] as const).filter((what) =>
    track.frames.some((frame) => frame[what] !== undefined),
  );
/**
 * A part waits in the first frame of its first track. A later track of the same
 * part must not reach back, or it would hold the part where that one starts.
 */
export const fillOf = (tracks: readonly Track[], index: number): 'both' | 'forwards' => {
  const { part } = tracks[index]!;
  const mine = moves(tracks[index]!);
  const again = tracks
    .slice(0, index)
    .some((track) => track.part === part && moves(track).some((what) => mine.includes(what)));
  return again ? 'forwards' : 'both';
};

const keywords = ['linear', 'ease', 'ease-in-out', 'ease-out'] as const;
const isKeyword = (name: Track['ease']): name is (typeof keywords)[number] =>
  (keywords as readonly string[]).includes(name);
/** A track as the browser takes it. All of a film's end together, so they stop and start as one. */
export const timingOf = ({ length, tracks }: Film, index: number): KeyframeAnimationOptions => {
  const track = tracks[index]!;
  return {
    delay: track.at,
    duration: track.for,
    endDelay: length - track.at - track.for,
    easing: isKeyword(track.ease) ? track.ease : cssEase(track.ease),
    fill: fillOf(tracks, index),
  };
};
