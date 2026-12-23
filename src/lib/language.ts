import type { Language } from '@/content/site';

/** The site's languages by the code a device gives them; `in` is the old code for Indonesian. */
const known: Record<string, Language> = { en: 'en', id: 'id', in: 'id' };

/**
 * The language to show, from the ones the visitor's device prefers, most wanted
 * first: the first the site has, English when it has none (Brama, 2026-12-23).
 */
export function languageFor(preferred: readonly string[]): Language {
  for (const tag of preferred) {
    const language = known[tag.toLowerCase().split('-')[0]!];
    if (language) return language;
  }
  return 'en';
}
