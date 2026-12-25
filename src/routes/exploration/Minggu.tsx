import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'motion/react';
import { watchEntrances } from '@/components/exploration/entrances';
import { Calendar } from '@/components/exploration/minggu/Calendar';
import { Hero } from '@/components/exploration/minggu/Hero';
import { Manager } from '@/components/exploration/minggu/Manager';
import { Menu } from '@/components/exploration/minggu/Menu';
import { Label, Lines, Picture } from '@/components/exploration/minggu/parts';
import { Room } from '@/components/exploration/minggu/Room';
import { minggu, priceOf } from '@/content/explorations/minggu';
import { useDocumentTitle } from '@/lib/document-title';
import '@/components/exploration/minggu/minggu.css';

/**
 * Kedai Minggu, the second Exploration design as a page of its own (/exploration/minggu),
 * opened in a new tab from Exploration. A design concept with a world of its own, placed
 * in the units of its Figma frame (`--u` in minggu.css). Its lights and eyelids are baked
 * into pictures, so nothing here is blended or blurred while the page runs.
 */

/** Longest wait for the first pictures before the page opens without them, ms. */
const PATIENCE = 1800;

export function Minggu() {
  const reduced = useReducedMotion() ?? false;
  const [ready, setReady] = useState(false);
  const [booked, setBooked] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);
  useDocumentTitle(minggu.documentTitle);

  // A link to one of the sections: the page loads on its own, so when the router looks
  // for the section it is not there yet.
  useLayoutEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    target?.scrollIntoView({ behavior: 'instant' });
  }, []);

  // The opening waits for the room, for Oyen and for the letters, but not for long.
  useEffect(() => {
    let gone = false;
    const first = [...sheet.current!.querySelectorAll<HTMLImageElement>('.minggu-hero img')];
    const inTime = new Promise((resolve) => setTimeout(resolve, PATIENCE));
    const loaded = Promise.all([
      ...first.map((img) => img.decode().catch(() => undefined)),
      document.fonts.ready,
    ]);
    void Promise.race([loaded, inTime]).then(() => {
      if (!gone) setReady(true);
    });
    return () => {
      gone = true;
    };
  }, []);

  useEffect(() => (reduced ? undefined : watchEntrances(sheet.current!)), [reduced]);

  const { table, tins, visit, close } = minggu;
  return (
    <div className="minggu-page" lang="en">
      <div
        ref={sheet}
        className="minggu-sheet"
        data-motion={reduced ? undefined : ''}
        data-ready={ready ? '' : undefined}
      >
        <header className="minggu-bar">
          <a href="#top" className="minggu-logo">
            {minggu.name}
          </a>
          <nav aria-label={minggu.navLabel} className="minggu-nav">
            {minggu.nav.map(({ label, to }) => (
              <a key={to} href={`#${to}`}>
                {label}
              </a>
            ))}
          </nav>
          <a href="#menu" className="minggu-button" data-tone="cocoa">
            <Label>{minggu.orderAhead}</Label>
          </a>
        </header>

        <main>
          <Hero reduced={reduced} />
          <Calendar />

          <section className="minggu-table-section" aria-labelledby="minggu-table">
            <h2 id="minggu-table" className="sr-only">
              {table.title}
            </h2>
            {/* Wider than a phone: there it is moved along with a finger. */}
            <div className="minggu-spread" role="group" aria-labelledby="minggu-table">
              <div className="minggu-cloth">
                <Picture name="table" alt={table.alt} sizes={['118vw', '282vw']} />
                <ul data-enter="labels">
                  {table.labels.map(({ key, dish, lines }, i) => (
                    <li
                      key={key}
                      className="minggu-hand"
                      data-label={key}
                      style={{ '--i': i } as CSSProperties}
                    >
                      <span className="minggu-written">
                        <Lines of={lines} /> <span>{priceOf(dish)}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <Menu />
          <Room />
          <Manager reduced={reduced} />

          <section className="minggu-tins-section" aria-labelledby="minggu-tins">
            <Picture name="tins" alt={tins.alt} sizes={['112vw', '148vw']} />
            <div className="minggu-copy" data-enter="rise">
              <h2 id="minggu-tins" className="minggu-title">
                {tins.title}
              </h2>
              <p className="minggu-lead">{tins.text}</p>
            </div>
            <ul className="minggu-beans">
              {tins.beans.map(({ name, text, price }, i) => (
                <li key={name} data-enter="rise" style={{ '--i': i } as CSSProperties}>
                  <h3 className="minggu-name">{name}</h3>
                  <p>
                    {text} <span>{price}</span>
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section id="visit" className="minggu-visit" aria-labelledby="minggu-sign">
            <div className="minggu-house" data-enter="dusk">
              <Picture name="front" alt={visit.alt} sizes={['112vw', '190vw']} />
              <Picture name="front-dark" alt="" sizes={['62vw', '104vw']} />
              <h2 id="minggu-sign" className="minggu-title">
                {minggu.name}
              </h2>
            </div>
          </section>

          <section id="close" className="minggu-close" aria-labelledby="minggu-close">
            <h2 id="minggu-close" className="minggu-title" data-enter="rise">
              {close.title}
            </h2>
            <p className="minggu-hand" data-enter="write">
              <span className="minggu-written">{close.note}</span>
            </p>
            <address>
              <p>
                <Lines of={close.hours} />
              </p>
              <p>
                <Lines of={close.address} />
              </p>
            </address>
            <button
              type="button"
              className="minggu-button"
              data-tone="milk"
              aria-live="polite"
              onClick={() => setBooked(true)}
            >
              <Label>{booked ? close.booked : minggu.bookTable}</Label>
            </button>
          </section>
        </main>

        <footer className="minggu-foot">
          <Link to="/exploration">{minggu.credit}</Link>
          <nav aria-label={minggu.footLabel}>
            {minggu.nav.map(({ label, to }) => (
              <a key={to} href={`#${to}`}>
                {label}
              </a>
            ))}
          </nav>
        </footer>
      </div>
    </div>
  );
}
