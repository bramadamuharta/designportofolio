import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { Contact } from '@/components/about/Contact';
import { Credentials } from '@/components/about/Credentials';
import { Hero } from '@/components/about/Hero';
import { Orbits } from '@/components/about/Orbits';
import { People } from '@/components/about/People';
import { Summary } from '@/components/about/Summary';
import { BottomNav } from '@/components/universe/BottomNav';
import { FROM_EARTH } from '@/components/works/route';
import { SpaceBackdrop } from '@/components/works/SpaceBackdrop';
import { about } from '@/content/about';
import { useDocumentTitle } from '@/lib/document-title';
import { useI18n } from '@/lib/i18n';

/**
 * About (Brama, 2026-12-18; its content laid out again 2026-12-23): Brama
 * standing on Earth under the universe's own sky, his summary, the whole career
 * on one map of the years, the people, the awards and training,
 * and how to reach him. Everything keeps to one grid: what a part is about on
 * the left, what there is to say on the right. Reading down is flying outward: a
 * planet passes beside each part marked `data-planet` (`FROM_EARTH`).
 */
export function About() {
  const { t } = useI18n();
  const reduced = useReducedMotion() ?? false;
  const page = useRef<HTMLDivElement>(null);
  useDocumentTitle(t(about.title));

  // Each part rises in once as it comes into view; all there at once under reduced motion.
  useEffect(() => {
    const parts = page.current!.querySelectorAll<HTMLElement>('[data-rise]');
    if (reduced) {
      parts.forEach((part) => (part.dataset.seen = ''));
      return;
    }
    const watch = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.seen = '';
          watch.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    parts.forEach((part) => watch.observe(part));
    return () => watch.disconnect();
  }, [reduced]);

  return (
    <div ref={page} id="top" className="works-space about isolate min-h-dvh font-epilogue">
      <SpaceBackdrop route={FROM_EARTH} stopsAt="[data-planet]" />
      <main id="main" className="about-page">
        <Hero />
        <Summary />
        <Orbits />
        <People />
        <Credentials />
        <Contact />
      </main>
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center p-(--margin)">
        <BottomNav className="pointer-events-auto max-sm:w-full" />
      </div>
    </div>
  );
}
