import { useEffect } from 'react';
import { identity } from '@/content/site';

/** Sets the tab's title to "<title> — Brama Damuharta" while the page is shown. */
export function useDocumentTitle(title: string | null) {
  useEffect(() => {
    if (title === null) return;
    const previous = document.title;
    document.title = `${title} — ${identity.fullName}`;
    return () => {
      document.title = previous;
    };
  }, [title]);
}
