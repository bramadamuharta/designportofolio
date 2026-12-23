import { createContext, use, useEffect, useMemo, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import type { Language } from '@/content/site';
import { languageFor } from './language';

type I18nContextValue = {
  language: Language;
  /** Picks the right side of a bilingual string. */
  t: (entry: Record<Language, string>) => string;
};

const I18nContext = createContext<I18nContextValue | null>(null);

const onChange = (changed: () => void) => {
  window.addEventListener('languagechange', changed);
  return () => window.removeEventListener('languagechange', changed);
};
const ofDevice = () => languageFor(navigator.languages);

/** The site speaks the language of the visitor's device; there is no switch (Brama, 2026-12-23). */
export function I18nProvider({ children }: { children: ReactNode }) {
  const language = useSyncExternalStore(onChange, ofDevice);

  // The lang attribute drives screen-reader pronunciation and hyphenation.
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const value = useMemo<I18nContextValue>(
    () => ({ language, t: (entry) => entry[language] }),
    [language],
  );

  return <I18nContext value={value}>{children}</I18nContext>;
}

export function useI18n(): I18nContextValue {
  const value = use(I18nContext);
  if (!value) throw new Error('useI18n must be used inside <I18nProvider>');
  return value;
}
