/**
 * The two ways through an order (OrderFlow.tsx), played on the phone: which
 * screen, how far down it, and where the finger presses. Only data, in the
 * app's own points, read from the screens; the words are in the case study.
 */
export type FlowScreen =
  | 'stock'
  | 'list'
  | 'order'
  | 'buy'
  | 'bought'
  | 'advanced'
  | 'chosen'
  | 'multi'
  | 'type'
  | 'review'
  | 'sent';

const whole = { height: 812 };
/** `fixed` is how much at the top stays while the rest scrolls, `round` the corners of the rest. */
export const screens: Record<FlowScreen, { height: number; fixed?: number; round?: number }> = {
  stock: whole,
  list: { height: 1000, fixed: 216, round: 24 },
  order: whole,
  buy: whole,
  bought: whole,
  advanced: whole,
  chosen: whole,
  multi: { height: 1171, fixed: 88 },
  type: whole,
  review: whole,
  sent: whole,
};

type Point = readonly [x: number, y: number];
export type FlowBeat = {
  /** Which of the steps in words this is part of. */
  step: number;
  screen: FlowScreen;
  scroll?: number;
  /** The screen changes where it is, rather than the next one coming in. */
  fade?: true;
  /** Where the finger presses as the beat ends. */
  tap?: Point;
  /** Where it goes without letting go. */
  drag?: Point;
  for: number;
};
export type Flow = readonly FlowBeat[];

const basic: Flow = [
  { step: 0, screen: 'stock', tap: [140, 190], for: 3800 },
  { step: 1, screen: 'list', fade: true, for: 3800 },
  { step: 2, screen: 'list', scroll: 188, tap: [265, 694], for: 4200 },
  { step: 3, screen: 'order', tap: [187, 726], for: 5000 },
  { step: 4, screen: 'buy', tap: [187, 745], for: 4400 },
  { step: 4, screen: 'buy', drag: [187, 560], for: 500 },
  { step: 5, screen: 'bought', for: 5000 },
];
const advanced: Flow = [
  { step: 0, screen: 'advanced', for: 3800 },
  { step: 1, screen: 'advanced', tap: [46, 420], for: 2200 },
  { step: 1, screen: 'chosen', fade: true, tap: [187, 719], for: 4000 },
  { step: 2, screen: 'multi', tap: [70, 219], for: 3000 },
  { step: 2, screen: 'type', fade: true, tap: [187, 726], for: 3800 },
  { step: 3, screen: 'multi', fade: true, for: 700 },
  { step: 3, screen: 'multi', scroll: 359, tap: [187, 725], for: 4400 },
  { step: 4, screen: 'review', tap: [187, 745], for: 4400 },
  { step: 4, screen: 'review', drag: [187, 560], for: 500 },
  { step: 5, screen: 'sent', for: 5000 },
];
export const flows = {
  basic: { rest: 0, beats: basic },
  advanced: { rest: 0, beats: advanced },
};
export type FlowName = keyof typeof flows;

/** How many times another screen has come in by this beat: a scrolled one is still the same. */
export const visitOf = (flow: Flow, index: number) =>
  flow.slice(1, index + 1).filter((beat, i) => beat.screen !== flow[i]!.screen).length;

export type Layer = { key: string; beat: FlowBeat; way: 'still' | 'push' | 'fade' };
/**
 * What is on the phone: the screen that is on, over the one it came in over,
 * which stays as it was when left. A screen keeps its key while it is there, so
 * it comes in once; `round` is how often the flow has started again.
 */
export const layersAt = (flow: Flow, index: number, round: number): Layer[] => {
  const screen = (at: number, turn: number): Layer => {
    const visit = visitOf(flow, at);
    const first = flow.findIndex((_, i) => visitOf(flow, i) === visit);
    const way = first > 0 ? (flow[first]!.fade ? 'fade' : 'push') : turn > 0 ? 'fade' : 'still';
    return { key: `${turn}-${visit}`, beat: flow[at]!, way };
  };
  const visit = visitOf(flow, index);
  // A visit is one run of beats, so the one before ends where this one starts.
  const under = flow.findIndex((_, i) => visitOf(flow, i) === visit) - 1;
  const before =
    under >= 0 ? [screen(under, round)] : round > 0 ? [screen(flow.length - 1, round - 1)] : [];
  return [...before, screen(index, round)];
};

/** Where the finger is: where it presses now, else where it last did, else where it will first. */
export const fingerAt = (flow: Flow, index: number): Point => {
  const at = (beat: FlowBeat) => beat.drag ?? beat.tap;
  const pressed =
    flow
      .slice(0, index + 1)
      .filter(at)
      .at(-1) ?? flow.find(at)!;
  return at(pressed)!;
};

/** A step as it ends, which is how it is shown standing still. */
export const lastOf = (flow: Flow, step: number) =>
  flow.filter((beat) => beat.step === step).at(-1)!;
