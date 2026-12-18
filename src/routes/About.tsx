import { useEffect, useMemo, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { byStart, period } from '@/components/about/journey';
import { Arrow } from '@/components/universe/Arrow';
import { BottomNav } from '@/components/universe/BottomNav';
import { SpaceBackdrop } from '@/components/works/SpaceBackdrop';
import { about } from '@/content/about';
import { OUTWARD } from '@/components/works/route';
import { footer, mapCredit, profiles, ui } from '@/content/site';
import { useDocumentTitle } from '@/lib/document-title';
import { useI18n } from '@/lib/i18n';

/**
 * About (Brama, 2026-12-18): who Brama is, with his photograph; the whole career
 * journey, oldest first; and how to reach him, with the old home footer's links.
 * Out in the same space as the home page: reading down the page is flying
 * outward, past Earth, Mars, Jupiter, Saturn, Uranus and Neptune in turn
 * (`route` on the backdrop), and the journey ends at the contact.
 */
export function About() {
  const { t, language } = useI18n();
  const reduced = useReducedMotion() ?? false;
  const page = useRef<HTMLDivElement>(null);
  useDocumentTitle(t(about.title));

  const places = useMemo(() => byStart(about.places), []);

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

  const outside = (href: string) => /^https?:\/\//.test(href);

  return (
    <div ref={page} id="top" className="works-space about isolate min-h-dvh font-epilogue">
      <SpaceBackdrop route={OUTWARD} />
      <main id="main" className="about-page">
        {/* Who */}
        <section aria-labelledby="about-name" className="about-intro">
          <figure className="about-photo" data-rise="">
            <img
              src={about.portrait.src}
              srcSet={about.portrait.srcSet}
              sizes="(width >= 64rem) 30rem, 90vw"
              width={about.portrait.width}
              height={about.portrait.height}
              alt={t(about.portrait.alt)}
            />
          </figure>
          <div className="about-who">
            <h1 id="about-name" className="about-name" data-rise="">
              {about.name}
            </h1>
            <p className="about-roles" data-rise="">
              {about.roles}
            </p>
            <div className="about-summary" data-rise="">
              {about.summary.map((line, i) => (
                <p key={i}>{t(line)}</p>
              ))}
            </div>
            <ul className="about-facts" data-rise="">
              {about.facts.map((fact) => (
                <li key={fact.value}>
                  <span className="about-fact">{fact.value}</span>{' '}
                  <span className="about-fact-label">{t(fact.label)}</span>
                </li>
              ))}
            </ul>
            <div className="about-actions" data-rise="">
              <a href="#contact" className="space-glass space-button">
                {t(about.contact.cta)}
                <Arrow to="down" />
              </a>
              <a href={profiles.cv.href} download className="space-glass space-button">
                {t(profiles.cv.label)}
                <Arrow to="down" />
              </a>
            </div>
          </div>
        </section>

        {/* The journey */}
        <section aria-labelledby="about-journey" className="about-journey">
          <h2 id="about-journey" className="about-heading" data-rise="">
            {t(about.journey.title)}
            <span className="about-range"> {t(about.journey.range)}</span>
          </h2>
          <ol className="about-route">
            {places.map((place) => {
              const first = place.roles[0]!;
              const last = place.roles.at(-1)!;
              return (
                <li key={place.name} className="about-stop" data-rise="">
                  <article className="about-pane">
                    <p className="about-when">
                      {period({ from: first.from, to: last.to }, language)}
                    </p>
                    <h3 className="about-place">{place.name}</h3>
                    <p className="about-where">{t(place.where)}</p>
                    <ul className="about-roles-list">
                      {place.roles.map((role) => (
                        <li key={role.title + role.from}>
                          <span className="about-role">{role.title}</span>
                          {/* One role's period is the stop's own, already said. */}
                          {place.roles.length > 1 ? (
                            <span className="about-role-when">{period(role, language)}</span>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                    <p className="about-note">{t(place.note)}</p>
                  </article>
                </li>
              );
            })}
          </ol>
          <p className="about-next" data-rise="">
            {t(about.journey.next)}
          </p>
        </section>

        {/* How to reach him */}
        <section id="contact" aria-labelledby="about-contact" className="about-contact">
          <h2 id="about-contact" className="about-heading about-heading-large" data-rise="">
            {t(about.contact.title[0])} <span>{t(about.contact.title[1])}</span>
          </h2>
          <p className="about-lead" data-rise="">
            {t(about.contact.lead)}
          </p>
          <dl className="about-ways" data-rise="">
            {[about.contact.email, about.contact.phone].map((way) => (
              <div key={way.href}>
                <dt className="sr-only">{t(way.label)}</dt>
                <dd>
                  <a
                    href={way.href}
                    {...(outside(way.href) ? { target: '_blank', rel: 'noreferrer' } : {})}
                  >
                    {way.value}
                    {outside(way.href) ? (
                      <span className="sr-only">, {t(ui.opensInNewTab)}</span>
                    ) : null}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
          <h3 className="sr-only">{t(about.contact.elsewhere)}</h3>
          <ul className="about-links" data-rise="">
            {footer.links.map((key) => {
              const link = profiles[key];
              const away = outside(link.href);
              return (
                <li key={key}>
                  <a
                    href={link.href}
                    download={'download' in link ? true : undefined}
                    {...(away ? { target: '_blank', rel: 'noreferrer' } : {})}
                    className="space-glass space-button space-button-large"
                  >
                    {t(link.label)}
                    {away ? <span className="sr-only">, {t(ui.opensInNewTab)}</span> : null}
                    <Arrow to={away ? 'out' : 'down'} />
                  </a>
                </li>
              );
            })}
          </ul>
          <p className="about-ats" data-rise="">
            <a href={footer.atsCv.href} download>
              {t(footer.atsCv.label)}
            </a>
          </p>
        </section>

        <footer className="about-end">
          <p>{footer.copyright}</p>
          {/* The home page's planet maps ask for this line, on the page the home links to. */}
          <p>
            {t(mapCredit.label)}{' '}
            <a href={mapCredit.source.href} target="_blank" rel="noreferrer">
              {mapCredit.source.name}
              <span className="sr-only">, {t(ui.opensInNewTab)}</span>
            </a>
            ,{' '}
            <a href={mapCredit.licence.href} target="_blank" rel="noreferrer license">
              {mapCredit.licence.name}
              <span className="sr-only">, {t(ui.opensInNewTab)}</span>
            </a>
          </p>
          <a href="#top">{t(footer.backToTop)}</a>
        </footer>
      </main>
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center p-(--margin)">
        <BottomNav className="pointer-events-auto max-sm:w-full" />
      </div>
    </div>
  );
}
