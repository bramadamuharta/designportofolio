import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'motion/react';
import { Archive } from '@/components/exploration/afterheat/Archive';
import { Contact } from '@/components/exploration/afterheat/Contact';
import { Glass, LiveContext } from '@/components/exploration/afterheat/Glass';
import { HeatLetters, Label, Lines } from '@/components/exploration/afterheat/parts';
import { heatUrl } from '@/components/exploration/afterheat/pictures';
import { Services } from '@/components/exploration/afterheat/Services';
import { heatOf, stoveWorks, whenLost } from '@/components/exploration/afterheat/stove';
import { watchEntrances } from '@/components/exploration/entrances';
import { afterheat } from '@/content/explorations/afterheat';
import { useDocumentTitle } from '@/lib/document-title';
import '@/components/exploration/afterheat/afterheat.css';

/**
 * Afterheat, the third Exploration design as a page of its own (/exploration/afterheat),
 * opened in a new tab from Exploration. A design concept with a world of its own, placed
 * in the units of its Figma frame (`--u` in afterheat.css). Its pictures are heat, not
 * colour, and are painted while they change and never otherwise (see `stove.ts`).
 */

/** Longest wait for the hand before the page opens without it, ms. */
const PATIENCE = 1800;

export function Afterheat() {
  const reduced = useReducedMotion() ?? false;
  const [works, setWorks] = useState(() => !reduced && stoveWorks());
  const live = works && !reduced;
  const [ready, setReady] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);
  useDocumentTitle(afterheat.documentTitle);

  // A link to one of the sections: the page loads on its own, so when the router looks
  // for the section it is not there yet.
  useLayoutEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    target?.scrollIntoView({ behavior: 'instant' });
  }, []);
  useEffect(() => whenLost(() => setWorks(false)), []);

  useEffect(() => {
    let gone = false;
    const inTime = new Promise((resolve) => setTimeout(resolve, PATIENCE));
    const hand = live ? heatOf(heatUrl('hand')).catch(() => undefined) : undefined;
    const loaded = Promise.all([hand, document.fonts.ready]);
    void Promise.race([loaded, inTime]).then(() => {
      if (!gone) setReady(true);
    });
    return () => {
      gone = true;
    };
  }, [live]);

  useEffect(() => (reduced ? undefined : watchEntrances(sheet.current!)), [reduced]);

  const { hero, studio, work, sleep, prices, foot } = afterheat;
  return (
    <LiveContext value={live}>
      <div className="heat-page" lang="en">
        <div
          ref={sheet}
          className="heat-sheet"
          data-motion={reduced ? undefined : ''}
          data-ready={ready ? '' : undefined}
        >
          <header className="heat-bar">
            <a href="#top" className="heat-logo heat-type">
              {afterheat.name}
            </a>
            <nav aria-label={afterheat.navLabel} className="heat-nav">
              {afterheat.nav.map(({ label, to }) => (
                <a key={to} href={`#${to}`}>
                  {label}
                </a>
              ))}
            </nav>
            <a href="#contact" className="heat-button">
              <Label>{afterheat.start}</Label>
            </a>
          </header>

          <main>
            <section id="top" className="heat-hero" aria-labelledby="heat-title" data-warms>
              <Glass first name="hand" alt={hero.alt} sizes={['67vw', '113vw']} wait={!ready} />
              <h1 id="heat-title" className="heat-type">
                <HeatLetters of={hero.title} className="heat-hero-letters" />
              </h1>
              <p className="heat-lead">{hero.text}</p>
              <a href="#work" className="heat-button">
                <Label>{hero.action}</Label>
              </a>
            </section>

            <section id="studio" className="heat-studio" aria-labelledby="heat-studio">
              <Glass
                steps
                name="studio"
                alt={studio.alt}
                sizes={['100vw', '170vw']}
                focus={[88, 50]}
              />
              <h2 id="heat-studio" className="heat-type" data-enter="cool">
                <Lines of={studio.title} />
              </h2>
              <div className="heat-lead" data-enter="rise">
                <p>{studio.text}</p>
                <p className="heat-muted">{studio.more}</p>
              </div>
            </section>

            <section id="work" className="heat-work" aria-labelledby="heat-work">
              <h2 id="heat-work" className="heat-type" data-enter="cool">
                <Lines of={work.title} />
              </h2>
              <p className="heat-lead" data-enter="rise">
                {work.text}
              </p>
              <ul className="heat-pieces">
                {work.pieces.map(({ key, picture, name, poster, notes, text, year, alt }) => (
                  <li key={key} data-piece={key}>
                    <div className="heat-poster" data-warms>
                      <Glass name={picture} alt={alt} sizes={['56vw', '90vw']} />
                      <div className="heat-poster-words">
                        <p className="heat-type" aria-hidden="true">
                          <Lines of={poster} />
                        </p>
                        {notes.length > 0 && (
                          <p className="heat-notes">
                            <Lines of={notes} />
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="heat-caption">
                      <h3 className="heat-name">{name}</h3>
                      <p className="heat-name">{year}</p>
                      <p>{text}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <Archive />
            </section>

            <Services />

            <section className="heat-sleep" aria-labelledby="heat-sleep" data-warms>
              <Glass breathes name="sick" alt={sleep.alt} sizes={['100vw', '125vw']} />
              <h2 id="heat-sleep" className="heat-type">
                {sleep.title}
              </h2>
              <ol>
                {sleep.days.map(({ name, text }) => (
                  <li key={name} data-enter="rise">
                    <h3 className="heat-type">{name}</h3>
                    <p>{text}</p>
                  </li>
                ))}
              </ol>
            </section>

            <section id="prices" className="heat-prices" aria-labelledby="heat-prices">
              <h2 id="heat-prices" className="heat-type">
                {prices.title}
              </h2>
              <ul>
                {prices.ways.map(({ name, text, price }) => (
                  <li key={name} data-enter="rise">
                    <h3 className="heat-type">{name}</h3>
                    <p className="heat-lead">{text}</p>
                    <p className="heat-price">{price}</p>
                  </li>
                ))}
              </ul>
              <div className="heat-actions">
                <a href="#contact" className="heat-button" data-tone="navy">
                  <Label>{prices.action}</Label>
                </a>
                <p>{prices.next}</p>
              </div>
            </section>

            <Contact />
          </main>

          <footer className="heat-foot">
            {foot.columns.map(({ name, lines }) => (
              <div key={name}>
                <h2>{name}</h2>
                <p>
                  <Lines of={lines} />
                </p>
              </div>
            ))}
            <div>
              <p>{foot.note}</p>
              <Link to="/exploration">{foot.back}</Link>
            </div>
            <p className="heat-type">
              <HeatLetters of={[afterheat.name]} className="heat-foot-letters" />
            </p>
          </footer>
        </div>
      </div>
    </LiveContext>
  );
}
