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
