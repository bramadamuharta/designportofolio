/** The first sheet on the wall: Monday 21 December 2026. */
const FIRST = Date.UTC(2026, 11, 21);
const DAY = 86_400_000;

export type Sheet = {
  /** Monday is 0, Sunday 6. */
  day: number;
  date: number;
  /** January is 0. */
  month: number;
  year: number;
};

/** The sheet `n` tears after the first; the calendar never runs out. */
export function sheetAt(n: number): Sheet {
  const at = new Date(FIRST + n * DAY);
  return {
    day: (at.getUTCDay() + 6) % 7,
    date: at.getUTCDate(),
    month: at.getUTCMonth(),
    year: at.getUTCFullYear(),
  };
}
