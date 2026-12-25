import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'motion/react';
import { watchEntrances } from '@/components/exploration/entrances';
import { Hero } from '@/components/exploration/lumen/Hero';
import { Hours } from '@/components/exploration/lumen/Hours';
import { Loss } from '@/components/exploration/lumen/Loss';
import { Markets } from '@/components/exploration/lumen/Markets';
import { Lines, Logo, Picture } from '@/components/exploration/lumen/parts';
import { HomePhone } from '@/components/exploration/lumen/Phone';
import { money } from '@/components/exploration/lumen/risk';
import { Switch } from '@/components/exploration/lumen/Switch';
import { lumen } from '@/content/explorations/lumen';
import { useDocumentTitle } from '@/lib/document-title';
import '@/components/exploration/lumen/lumen.css';

/**
 * Lumen, the fifth Exploration design as a page of its own (/exploration/lumen), opened in
 * a new tab from Exploration. A design concept with a world of its own, placed in the units
 * of its Figma frame (`--u` in lumen.css). Light goes through all of it: the price comes in
 * as light, a crystal splits it into four markets, and at the end the same crystal is the
 * knob of a switch.
 */

/** Longest wait for the typeface, and for the crystal, before the page goes on without, ms. */
const PATIENCE = { words: 500, crystal: 2500 };

export function Lumen() {
  const moving = !(useReducedMotion() ?? false);
  const [words, setWords] = useState(false);
  const [ready, setReady] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);
  useDocumentTitle(lumen.documentTitle);

  // A link to one of the sections: the page loads on its own, so when the router looks
  // for the section it is not there yet.
  useLayoutEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    target?.scrollIntoView({ behavior: 'instant' });
  }, []);

  // The words wait for nothing but their typeface; the light waits for the crystal, but
  // not for long.
  const open = useCallback(() => setReady(true), []);
  useEffect(() => {
    const speak = () => setWords(true);
    void document.fonts.load("1em 'Tenor Sans'").then(speak, speak);
    const timers = [setTimeout(speak, PATIENCE.words), setTimeout(open, PATIENCE.crystal)];
    return () => timers.forEach(clearTimeout);
  }, [open]);

  useEffect(() => (moving ? watchEntrances(sheet.current!) : undefined), [moving]);

  const { costs, devices, learn, foot } = lumen;
  const most = Math.max(...costs.list.map(({ cost }) => cost));
  return (
    <div className="lumen-page" lang="en">
      <div
        ref={sheet}
        className="lumen-sheet"
        data-motion={moving ? '' : undefined}
        data-words={words ? '' : undefined}
        data-ready={ready ? '' : undefined}
      >
        <header className="lumen-bar">
          <a href="#top">
            <Logo />
          </a>
          <nav aria-label={lumen.navLabel}>
            {lumen.nav.map(({ label, to }) => (
              <a key={to} href={`#${to}`}>
                {label}
              </a>
            ))}
          </nav>
          <a href="#devices" className="lumen-button">
            {lumen.getApp}
          </a>
        </header>

        <main>
          <Hero moving={moving} onStands={open} />
          <Markets />
          <Loss />

          <section id="costs" className="lumen-costs" aria-labelledby="lumen-costs">
            <h2 id="lumen-costs" className="lumen-title" data-enter="title">
              {costs.title}
            </h2>
            <ul>
              {costs.list.map(({ name, text, cost }, i) => (
                <li
                  key={name}
                  data-enter="beam"
                  style={{ '--long': cost / most, '--i': i } as CSSProperties}
                >
                  <h3>{name}</h3>
                  <p>{text}</p>
                  <span className="lumen-beam" aria-hidden="true" />
                  <strong>{money(cost, false)}</strong>
                </li>
              ))}
            </ul>
            <p className="lumen-note">{costs.note}</p>
          </section>

          <section id="devices" className="lumen-devices" aria-labelledby="lumen-devices">
            <h2 id="lumen-devices" className="lumen-title" data-enter="title">
              <Lines of={devices.title} />
            </h2>
            <p className="lumen-lead">{devices.text}</p>
            <div className="lumen-desk" data-enter="desk">
              <Picture name="laptop" alt={devices.laptopAlt} sizes={['90vw', '150vw']} />
              <HomePhone />
            </div>
          </section>

          <Hours moving={moving} />

          <section id="learn" className="lumen-learn" aria-labelledby="lumen-learn">
            <h2 id="lumen-learn" className="lumen-title" data-enter="title">
              <Lines of={learn.title} />
            </h2>
            <p className="lumen-lead">
              <strong>{learn.sum}</strong> {learn.text}
            </p>
            <ol>
              {learn.lessons.map(({ name, length }) => (
                <li key={name}>
                  <h3>{name}</h3>
                  <p>{length}</p>
                </li>
              ))}
            </ol>
            <div className="lumen-room" data-enter="room">
              <Picture name="study" alt={learn.alt} sizes={['100vw', '180vw']} />
              {learn.lessons.map(({ name }, i) => (
                <span key={name} aria-hidden="true" style={{ '--i': i } as CSSProperties} />
              ))}
            </div>
          </section>

          <Switch moving={moving} />
        </main>

        <footer className="lumen-foot">
          <Logo />
          <nav aria-label={lumen.footLabel}>
            {lumen.nav.map(({ label, to }) => (
              <a key={to} href={`#${to}`}>
                {label}
              </a>
            ))}
          </nav>
          <p>
            <Link to="/exploration">{foot.credit}</Link>
            {foot.note}
          </p>
        </footer>
      </div>
    </div>
  );
}
