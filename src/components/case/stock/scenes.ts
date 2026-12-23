import {
  batch,
  cars,
  pdct,
  phoneOrder,
  type Car,
  type Place,
  type Stock,
} from '@/content/goldenbird-app';

/**
 * What the Goldenbird prototype shows, beat by beat, and the sums behind it.
 * As in the School Bus Tracker's (tracker/scenes.ts), a scene is only data:
 * what stands on the screen, for how long, and where it is pressed at the end.
 * The order and the moves are those of Brama's recordings.
 *
 * Measures are the app's own points: the tablet 1440 × 956, the phone 414 × 896.
 */
export const TABLET = { width: 1440, height: 956 } as const;

type Spot = readonly [x: number, y: number];
/** What the tablet's screen is brought up to: a middle, and how many points across are seen. */
export type Look = { x: number; y: number; width: number };
/** One type of car in a request, and how many of it. */
export type Line = { car: Car | null; count: number };

type Shared = {
  /** How long it stands, in milliseconds. */
  for: number;
  /** Types and numbers chosen so far. */
  lines?: readonly Line[];
  toast?: boolean;
  /** Where it is pressed as the beat ends. */
  tap?: Spot;
};
export type PhoneBeat = Shared & {
  view: 'standby' | 'summary' | 'request';
  place?: Place;
  ask?: 'to' | 'sure';
  /** PDCT is chosen as the place to ask. */
  chosen?: boolean;
  /** The line whose list of types is open. */
  open?: number;
};
export type TabletBeat = Shared & {
  view: 'gate' | 'queue' | 'moving';
  look?: Look;
  /** What a small screen leans in to, where there is no pointer to follow. */
  near?: Spot;
  dialog?: 'send' | 'sure';
  open?: number | 'to';
  /** Terminal 2 is chosen as the destination. */
  chosen?: boolean;
  /** The six have left the queue. */
  sent?: boolean;
  outside?: boolean;
  /** The list in the last check, scrolled to its end. */
  scrolled?: boolean;
  /** The driver's phone on the screen at the gate. */
  driver?: {
    view: 'start' | 'order' | 'scan' | 'form' | 'done';
    code?: boolean;
    km?: string;
    down?: boolean;
  };
  /** Where the pointer goes without pressing. */
  hover?: Spot;
};
export type Scene<B> = {
  /** The beat to stand on when nothing moves (reduced motion). */
  rest: number;
  beats: readonly B[];
};

export const countOf = (stock: Stock) => cars.reduce((sum, car) => sum + (stock[car] ?? 0), 0);

/** How many of a type are left once those asked for are set aside: the number in brackets. */
export const leftOf = (stock: Stock, { car, count }: Line) => (car ? (stock[car] ?? 0) : 0) - count;

/** The stock once a batch has left. */
export const without = (stock: Stock, lines: readonly Line[]): Stock =>
  Object.fromEntries(
    cars.map((car) => [
      car,
      (stock[car] ?? 0) - lines.reduce((sum, l) => sum + (l.car === car ? l.count : 0), 0),
    ]),
  );

/**
 * How the screen is moved and enlarged so that `look` fills it. It never shows
 * past an edge: looking at a corner stops at the corner.
 */
export function bring(look: Look | undefined) {
  if (!look) return { x: 0, y: 0, zoom: 1 };
  const zoom = Math.max(1, TABLET.width / look.width);
  const hold = (middle: number, size: number) =>
    Math.round(Math.min(0, Math.max(size - size * zoom, size / 2 - middle * zoom)));
  return { x: hold(look.x, TABLET.width), y: hold(look.y, TABLET.height), zoom };
}

/** On a small screen the picture follows the hand: close up, round what is pressed next. */
export function closeUp(beat: TabletBeat): Look | undefined {
  if (!beat.look) return undefined;
  const [x, y] = beat.near ?? beat.tap ?? beat.hover ?? [beat.look.x, beat.look.y];
  // The driver's phone at the gate is a small thing on the wide screen: closer still.
  return { x, y, width: Math.min(beat.look.width, beat.view === 'gate' ? 300 : 620) };
}

/** Pressing + from none to all of them, one press a beat. */
function add<B extends Shared>(
  beat: B,
  before: readonly Line[],
  line: { car: Car; count: number },
) {
  return Array.from({ length: line.count }, (_, i) => ({
    ...beat,
    for: i ? 520 : 1300,
    lines: [...before, { car: line.car, count: i }],
  }));
}

const [innova, camry] = batch;
const none: Line = { car: null, count: 0 };

/** Where things stand on the phone. */
const phone = {
  ask: [208, 831],
  toPdct: [295, 440],
  ok: [295, 522],
  more: [110, 336],
  submit: [208, 818],
  send: [295, 533],
  tab: [347, 194],
} as const satisfies Record<string, Spot>;
/** A card in the request: alone, or one of several, when each has its own "Hapus" above it. */
export const cardTop = (i: number, count: number) => (count > 1 ? 195 + i * 198 : 159);
const pickAt = (i: number, n: number): Spot => [207, cardTop(i, n) + 42];
const plusAt = (i: number, n: number): Spot => [354, cardTop(i, n) + 108];
const typeAt = (i: number, n: number, car: Car): Spot => [
  110,
  Math.round(cardTop(i, n) + 146 + phoneOrder.indexOf(car) * 42.7),
];

const list: PhoneBeat = { for: 1700, view: 'standby' };
const asking: PhoneBeat = { for: 1300, view: 'request' };
const both = [innova, camry];

const phoneScenes = {
  summary: {
    rest: 3,
    beats: [
      { ...list, tap: phone.tab },
      { for: 2200, view: 'summary', place: 'Terminal 2', tap: [207, 259] },
      { for: 2200, view: 'summary', place: 'Sayap 2', tap: [343, 259] },
      { for: 3000, view: 'summary', place: 'PDCT', tap: [70, 194] },
    ],
  },
  request: {
    rest: 14,
    beats: [
      { ...list, tap: phone.ask },
      { ...list, for: 1400, ask: 'to', tap: phone.toPdct },
      { ...list, for: 1200, ask: 'to', chosen: true, tap: phone.ok },
      { ...asking, lines: [none], tap: pickAt(0, 1) },
      { ...asking, lines: [none], open: 0, tap: typeAt(0, 1, 'Innova') },
      ...add({ ...asking, tap: plusAt(0, 1) }, [], innova),
      { ...asking, lines: [innova], tap: phone.more },
      { ...asking, lines: [innova, none], tap: pickAt(1, 2) },
      { ...asking, lines: [innova, none], open: 1, tap: typeAt(1, 2, 'Camry') },
      ...add({ ...asking, tap: plusAt(1, 2) }, [innova], camry),
      { ...asking, for: 1500, lines: both, tap: phone.submit },
      { ...asking, for: 2000, lines: both, ask: 'sure', tap: phone.send },
      { ...list, for: 3000, toast: true },
    ],
  },
  /** Only the counting, for the first hard call. */
  counting: {
    rest: 4,
    beats: [
      ...add({ ...asking, tap: plusAt(0, 1) }, [], innova),
      { ...asking, for: 2200, lines: [innova] },
    ],
  },
} satisfies Record<string, Scene<PhoneBeat>>;

/** The tablet's dialogs stand in the middle; "Kirim armada" grows with its lines. */
export const SEND = { left: 370, one: { top: 250, height: 456 }, two: { top: 218, height: 520 } };
export const SURE = { top: 149, height: 658 };
export const lineAt = (i: number, count: number) =>
  (count > 1 ? SEND.two.top : SEND.one.top) + 109 + i * 90;

const sending: TabletBeat = {
  for: 1300,
  view: 'queue',
  dialog: 'send',
  look: { x: 720, y: 505, width: 960 },
};
const listAt = (i: number, n: number, car: Car): Spot => [
  450,
  lineAt(i, n) + 106 + cars.indexOf(car) * 37,
];
const checking: TabletBeat = {
  for: 2800,
  view: 'queue',
  dialog: 'sure',
  lines: both,
  look: { x: 720, y: 478, width: 1080 },
};
const sendNow: Spot = [967, 764];
const gate = { view: 'gate', look: { x: 1131, y: 396, width: 560 }, near: [1131, 396] } as const;

const tabletScenes = {
  checkin: {
    rest: 7,
    beats: [
      { for: 2200, view: 'gate', driver: { view: 'start' } },
      { ...gate, for: 1700, driver: { view: 'order' }, near: [1131, 500], tap: [1100, 554] },
      { ...gate, for: 1400, driver: { view: 'scan' }, near: [1131, 413] },
      { ...gate, for: 1100, driver: { view: 'scan', code: true }, near: [1131, 413] },
      { ...gate, for: 1500, driver: { view: 'form' }, near: [1131, 330] },
      { ...gate, for: 1100, driver: { view: 'form', km: '14227' }, near: [1131, 500] },
      {
        ...gate,
        for: 1600,
        driver: { view: 'form', km: '14227', down: true },
        near: [1131, 500],
        tap: [1178, 540],
      },
      { ...gate, for: 3000, driver: { view: 'done' } },
    ],
  },
  dispatch: {
    rest: 15,
    beats: [
      { for: 2200, view: 'queue', tap: [1325, 198] },
      { ...sending, for: 1600, lines: [none], tap: [525, lineAt(0, 1)] },
      { ...sending, lines: [none], open: 0, tap: listAt(0, 1, 'Innova') },
      ...add({ ...sending, tap: [962, lineAt(0, 1)] as const }, [], innova),
      { ...sending, lines: [innova], tap: [460, lineAt(0, 1) + 65] },
      { ...sending, lines: [innova, none], tap: [525, lineAt(1, 2)] },
      { ...sending, lines: [innova, none], open: 1, tap: listAt(1, 2, 'Camry') },
      ...add({ ...sending, tap: [962, lineAt(1, 2)] as const }, [innova], camry),
      { ...sending, lines: both, tap: [700, 600] },
      { ...sending, lines: both, open: 'to', tap: [440, 762] },
      { ...sending, for: 1500, lines: both, chosen: true, tap: [967, 693] },
      { ...checking, tap: sendNow },
      { for: 3600, view: 'queue', sent: true, toast: true, hover: [900, 640] },
    ],
  },
  /** Only the last check before sending, for the second hard call. */
  check: {
    rest: 0,
    beats: [
      { ...checking, for: 2600, hover: [1023, 374] },
      { ...checking, for: 2000, scrolled: true, hover: [1023, 676] },
      { ...checking, for: 2000, scrolled: true, tap: sendNow },
      { for: 2600, view: 'queue', sent: true, toast: true, hover: [900, 640] },
    ],
  },
  monitoring: {
    rest: 1,
    beats: [
      { for: 1800, view: 'moving' },
      { for: 3600, view: 'moving', look: { x: 850, y: 470, width: 1130 }, hover: [1140, 560] },
      { for: 1700, view: 'moving', look: { x: 850, y: 470, width: 1130 }, tap: [605, 201] },
      {
        for: 2800,
        view: 'moving',
        look: { x: 850, y: 470, width: 1130 },
        outside: true,
        tap: [425, 201],
      },
    ],
  },
} satisfies Record<string, Scene<TabletBeat>>;

export type PhoneSceneName = keyof typeof phoneScenes;
export type TabletSceneName = keyof typeof tabletScenes;
export type StockSceneName = PhoneSceneName | TabletSceneName;
export const onPhone: Record<PhoneSceneName, Scene<PhoneBeat>> = phoneScenes;
export const onTablet: Record<TabletSceneName, Scene<TabletBeat>> = tabletScenes;
export const isOnPhone = (name: StockSceneName): name is PhoneSceneName => name in phoneScenes;

/** What PDCT has at this beat: all of it, or what is left once the six have gone. */
export const pdctAt = (beat: { sent?: boolean }) => (beat.sent ? without(pdct, batch) : pdct);
