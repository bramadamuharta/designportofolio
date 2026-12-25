/**
 * The site's easing curves for JS-driven motion (Motion's `animate` and
 * `transition`), named as in CSS: the same curve is `--ease-<name>` in
 * src/styles/index.css, for Tailwind's `ease-(--ease-<name>)`. Use a name
 * from here; never write a cubic-bezier inline.
 */
type Curve = readonly [number, number, number, number];

export const ease = {
  /** Long reveals: fast start, a long glide to rest. */
  expo: [0.16, 1, 0.3, 1],
  /** Short moves coming to rest: a note or a print settling. */
  quint: [0.22, 1, 0.36, 1],
  /** Goes past and springs back: a pin pressed in, a print swinging. */
  overshoot: [0.34, 1.56, 0.64, 1],
  /** Pressed on with a small give: the hero note's tape going back on. */
  press: [0.34, 1.4, 0.64, 1],
  /** A gentler spring, for a tab's marker sliding across. */
  overshootSoft: [0.34, 1.3, 0.64, 1],
  /** Fades and curtains. */
  standard: [0.4, 0, 0.2, 1],
  /** A quick, even dip or lift. */
  sine: [0.4, 0, 0.6, 1],
  /** The flights between pages: a print or a card zooming into its case. */
  flight: [0.7, 0, 0.2, 1],
  /** A car pulling away and rolling to a stand. */
  roll: [0.28, 0.12, 0.12, 1],
  /** Falling and landing: a stamp. */
  accelerate: [0.5, 0, 0.75, 0],
} as const satisfies Record<string, Curve>;

/**
 * The timing of a sheet flying into a dialog and back (the hero note, a career
 * card), in seconds: the veil darkens, the sheet flies, its content and the
 * Close button follow; closing runs it the other way round.
 */
export const dialogFlight = {
  veilIn: 0.35,
  sheetIn: 0.6,
  contentIn: { duration: 0.25, delay: 0.4 },
  closeIn: { duration: 0.3, delay: 0.45 },
  closeOut: 0.12,
  contentOut: 0.15,
  sheetOut: 0.55,
  veilOut: { duration: 0.4, delay: 0.1 },
} as const;

export type EaseName = keyof typeof ease;
/** One of these curves as CSS writes it, for the Web Animations API. */
export const cssEase = (name: EaseName) => `cubic-bezier(${ease[name].join(', ')})`;
