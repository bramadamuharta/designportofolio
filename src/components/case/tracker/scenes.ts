import type { ChildName, TripName } from '@/content/school-bus-app';

/**
 * What the School Bus Tracker prototype shows, beat by beat, and the sums
 * behind it. A scene is a list of beats; each says what is on the phone, how
 * long for, and where the finger presses at the end of it. Everything between
 * two beats (a screen sliding over, the map moving on, a step taking the next
 * one's place) is worked out from the difference, so a scene is only ever data.
 * The order, the clocks and the moves are those of Brama's own recordings.
 *
 * All measures are the app's own points, on a screen of 414 × 896.
 */
export const SCREEN = { width: 414, height: 896 } as const;

type Point = { x: number; y: number };

/** The map is 1200 × 800 points (scripts/tracker-map.mjs draws the streets under these). */
export const routes = {
  pickup: 'M206 341L224 314L252 312L266 322L267 402L322 412L332 393L346 392',
  toSchool: 'M346 392L376 330L446 322L448 412L526 414L636 398L696 396L732 424L846 418',
  toHome: 'M846 418L732 424L696 396L636 398L526 414L448 412L446 322L376 330L346 392',
} as const;
export const homePoint: Point = { x: 346, y: 392 };
export const schoolPoint: Point = { x: 846, y: 418 };

type Look = Point & { zoom: number };
const near: Look = { x: 207, y: 294, zoom: 1 };
const atHome: Look = { x: 346, y: 392, zoom: 1.2 };
const whole: Look = { x: 600, y: 402, zoom: 0.6 };
const closer: Look = { x: 745, y: 414, zoom: 0.92 };
const atSchool: Look = { x: 846, y: 418, zoom: 1.2 };

/** The middle of the map left open between the buttons and the sheet. */
const OPEN: Point = { x: 207, y: 235 };

/** Where the map's corner goes so that what is looked at stands in the open middle. */
export const camera = ({ x, y, zoom }: Look): Look => ({
  x: OPEN.x - x * zoom,
  y: OPEN.y - y * zoom,
  zoom,
});

export type Beat = {
  /** How long it stands, in milliseconds. */
  for: number;
  clock: string;
  screen: 'mybb' | 'intro' | 'children' | 'trip' | 'camera' | 'state' | 'detail' | 'calendar';
  child?: ChildName;
  sheet?: 'welcome' | 'skip' | 'confirm';
  /** Which page of the introduction. */
  page?: number;
  trip?: { name: TripName; step: number; arrived?: boolean };
  map?: {
    route: keyof typeof routes;
    /** How far along the route the bus is, 0 to 1. */
    at: number;
    look: Look;
    /** The bus stands at the start and has not set out, so its way is not drawn. */
    waits?: boolean;
  };
  /** The bus is not at the door yet, so there is nothing to see inside it. */
  noCamera?: boolean;
  alsoHome?: boolean;
  skipped?: boolean;
  picked?: readonly number[];
  gone?: readonly number[];
  toast?: boolean;
  /** Where the finger presses as the beat ends. */
  tap?: readonly [x: number, y: number];
};
export type Scene = {
  /** The beat to stand on when nothing moves (reduced motion). */
  rest: number;
  beats: readonly Beat[];
};

const list: Beat = { for: 1900, clock: '9:41', screen: 'children' };
const trip = { screen: 'trip', child: 'christian' } as const;

const waiting: Beat = {
  ...trip,
  for: 2600,
  clock: '5:32',
  trip: { name: 'toSchool', step: 0 },
  map: { route: 'pickup', at: 0, look: near },
};
const collecting: Beat = {
  ...trip,
  for: 2400,
  clock: '6:32',
  trip: { name: 'toSchool', step: 2 },
  map: { route: 'toSchool', at: 0, look: whole },
};
const atGate: Beat['map'] = { route: 'toSchool', at: 1, look: atSchool };
const leaving: Beat = {
  ...trip,
  for: 1500,
  clock: '12:01',
  trip: { name: 'toHome', step: 0 },
  map: { route: 'toHome', at: 0, look: atSchool, waits: true },
};
const dates = [7, 10, 14, 16] as const;
const calendar: Beat = { for: 1500, clock: '9:41', screen: 'calendar' };
const dayAt = (day: number): readonly [number, number] => {
  const cell = monthDays(2023, 2).indexOf(day);
  return [37 + (cell % 7) * 56.6, 333 + Math.floor(cell / 7) * 73];
};
const intro: Beat = { for: 2200, clock: '9:41', screen: 'intro' };
const back = [36, 72] as const;

export type SceneName =
  'children' | 'pickup' | 'camera' | 'arrived' | 'home' | 'skip' | 'calendar' | 'welcome';

export const scenes: Record<SceneName, Scene> = {
  children: {
    rest: 0,
    beats: [
      { ...list, for: 2600, tap: [234, 220] },
      { for: 2400, clock: '5:32', screen: 'state', child: 'axel', tap: back },
      { ...list, tap: [244, 400] },
      { ...collecting, for: 2800, tap: [36, 374] },
      { ...list, tap: [250, 585] },
      { for: 2400, clock: '5:32', screen: 'state', child: 'intan', tap: back },
    ],
  },
  pickup: {
    rest: 1,
    beats: [
      { ...waiting, for: 2800 },
      {
        ...waiting,
        for: 3600,
        clock: '5:52',
        trip: { name: 'toSchool', step: 1 },
        map: { route: 'pickup', at: 1, look: atHome },
      },
    ],
  },
  camera: {
    rest: 1,
    beats: [
      { ...collecting, for: 2600, tap: [186, 81] },
      { ...collecting, for: 4200, screen: 'camera', tap: [207, 842] },
    ],
  },
  arrived: {
    rest: 2,
    beats: [
      {
        ...collecting,
        for: 2000,
        clock: '6:52',
        trip: { name: 'toSchool', step: 3 },
        map: { route: 'toSchool', at: 0.7, look: closer },
      },
      {
        ...collecting,
        for: 2400,
        clock: '7:20',
        trip: { name: 'toSchool', step: 4 },
        map: atGate,
      },
      {
        ...collecting,
        for: 2900,
        clock: '7:20',
        trip: { name: 'toSchool', step: 4, arrived: true },
        map: atGate,
        tap: [270, 746],
      },
      { for: 4400, clock: '7:30', screen: 'detail', child: 'christian', tap: back },
    ],
  },
  home: {
    rest: 4,
    beats: [
      leaving,
      { ...leaving, for: 1700, clock: '13:05', trip: { name: 'toHome', step: 1 } },
      {
        ...leaving,
        for: 2300,
        clock: '13:20',
        trip: { name: 'toHome', step: 2 },
        map: { route: 'toHome', at: 0, look: whole },
      },
      {
        ...leaving,
        for: 2100,
        clock: '13:50',
        trip: { name: 'toHome', step: 3 },
        map: { route: 'toHome', at: 1, look: atHome },
      },
      {
        ...leaving,
        for: 3800,
        clock: '13:50',
        trip: { name: 'toHome', step: 3, arrived: true },
        map: { route: 'toHome', at: 1, look: atHome },
      },
    ],
  },
  skip: {
    rest: 2,
    beats: [
      { ...waiting, noCamera: true, for: 2200, tap: [363, 712] },
      { ...waiting, noCamera: true, for: 2000, sheet: 'skip', tap: [26, 751] },
      { ...waiting, noCamera: true, for: 1700, sheet: 'skip', alsoHome: true, tap: [328, 824] },
      { ...waiting, noCamera: true, for: 3400, skipped: true, toast: true },
    ],
  },
  calendar: {
    rest: 4,
    beats: [
      { ...calendar, for: 2000, tap: dayAt(dates[0]) },
      { ...calendar, for: 950, picked: dates.slice(0, 1), tap: dayAt(dates[1]) },
      { ...calendar, for: 950, picked: dates.slice(0, 2), tap: dayAt(dates[2]) },
      { ...calendar, for: 950, picked: dates.slice(0, 3), tap: dayAt(dates[3]) },
      { ...calendar, for: 1700, picked: dates, tap: [207, 712] },
      { ...calendar, for: 2100, picked: dates, sheet: 'confirm', tap: [306, 824] },
      { ...calendar, for: 2600, gone: dates, toast: true, tap: [370, 130] },
      { ...calendar, for: 2800, gone: dates },
    ],
  },
  welcome: {
    rest: 1,
    beats: [
      { for: 1300, clock: '9:41', screen: 'mybb' },
      { for: 2800, clock: '9:41', screen: 'mybb', sheet: 'welcome', tap: [330, 829] },
      { ...intro, page: 0 },
      { ...intro, page: 1 },
      { ...intro, page: 2, tap: [350, 818] },
      { ...list, for: 2600 },
    ],
  },
};

/** How deep each screen lies, so going in slides one way and going back the other. */
const DEPTH = {
  mybb: 0,
  intro: 1,
  children: 2,
  trip: 3,
  state: 3,
  detail: 4,
  calendar: 4,
  camera: 5,
} satisfies Record<Beat['screen'], number>;

/**
 * How one beat gives way to another: a deeper screen slides in `over` the one
 * before, which stands still; going `back` it slides off again and shows what
 * was under it. Starting over on the same screen, one dissolves into the other.
 */
export type Way = 'over' | 'back' | 'dissolve';
export function wayTo(from: Beat, to: Beat): Way {
  const down = DEPTH[to.screen] - DEPTH[from.screen];
  return down > 0 ? 'over' : down < 0 ? 'back' : 'dissolve';
}

const STEP = 57;
const CARD = 110;

/**
 * Where each step of a trip stands in the sheet: the next one on top, the
 * current one under it, those done further down, those still to come out of
 * sight above. The last step has nothing after it, so it takes the top itself.
 */
export function stepTops(count: number, current: number, card: boolean) {
  const top = current === count - 1 ? 0 : STEP;
  return Array.from({ length: count }, (_, i) =>
    i < current ? top + (current - i) * STEP + (card ? CARD : 0) : top - (i - current) * STEP,
  );
}

/** A month as cells from Sunday: empty ones before the first, then every day. */
export function monthDays(year: number, month: number): (number | null)[] {
  const before = new Date(year, month, 1).getDay();
  const length = new Date(year, month + 1, 0).getDate();
  return [
    ...Array.from({ length: before }, () => null),
    ...Array.from({ length }, (_, i) => i + 1),
  ];
}
