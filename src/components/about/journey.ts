/**
 * The career journey on About: periods in the reader's language and the places
 * in the order they began. Pure, tested; the content is in content/about.ts.
 */
import type { Language } from '@/content/site';

/** A month as 'YYYY-MM', or still going. */
export type Month = `${number}-${number}`;
export type Stay = { from: Month; to: Month | 'present' };

const MONTHS: Record<Language, readonly string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  id: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
};
const NOW: Record<Language, string> = { en: 'Present', id: 'Sekarang' };

const split = (month: Month) => {
  const [year, number] = month.split('-');
  return { year: year!, month: Number(number) - 1 };
};

/** "Jun 2019 – Present"; the year said once when it began and ended in it. */
export function period({ from, to }: Stay, language: Language): string {
  const start = split(from);
  const name = (at: { year: string; month: number }) => MONTHS[language][at.month]!;
  if (to === 'present') return `${name(start)} ${start.year} – ${NOW[language]}`;
  const end = split(to);
  if (from === to) return `${name(start)} ${start.year}`;
  if (start.year === end.year) return `${name(start)} – ${name(end)} ${end.year}`;
  return `${name(start)} ${start.year} – ${name(end)} ${end.year}`;
}

/** The places in the order they began, oldest first: the journey reads forward. */
export function byStart<T extends { roles: readonly Stay[] }>(places: readonly T[]): T[] {
  const first = (place: T) => place.roles.map((role) => role.from).sort()[0]!;
  return [...places].sort((a, b) => first(a).localeCompare(first(b)));
}

/* ── The map of the years ─────────────────────────────────────────────────
   Every stay on one line of time: where each begins and how long it lasts, in
   percent of the map's width. */

/** The first and the last month on the map, both included. */
export type Span = { from: Month; to: Month };

const count = (month: Month) => {
  const at = split(month);
  return Number(at.year) * 12 + at.month;
};
const named = (months: number): Month =>
  `${Math.floor(months / 12)}-${String((months % 12) + 1).padStart(2, '0')}` as Month;
const monthsOn = (map: Span) => count(map.to) - count(map.from) + 1;

/** Where a stay stands on the map; one still going is drawn up to `now`. */
export function stretch({ from, to }: Stay, map: Span, now: Month) {
  const end = to === 'present' ? now : to;
  const all = monthsOn(map);
  return {
    left: ((count(from) - count(map.from)) / all) * 100,
    width: ((count(end) - count(from) + 1) / all) * 100,
  };
}

/** The years that begin on the map, each where its January stands. */
export function yearsOn(map: Span) {
  const first = count(map.from);
  const years: Array<{ year: number; at: number }> = [];
  for (let year = Math.ceil(first / 12); year * 12 <= count(map.to); year++)
    years.push({ year, at: ((year * 12 - first) / monthsOn(map)) * 100 });
  return years;
}

export const monthsAfter = (month: Month, more: number): Month => named(count(month) + more);
export const monthOf = (date: Date): Month => named(date.getFullYear() * 12 + date.getMonth());
