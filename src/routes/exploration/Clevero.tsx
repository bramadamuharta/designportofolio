import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'motion/react';
import { watchEntrances } from '@/components/exploration/entrances';
import { Courses } from '@/components/exploration/clevero/Courses';
import { Hero } from '@/components/exploration/clevero/Hero';
import { Lesson } from '@/components/exploration/clevero/Lesson';
import { Lines, Picture } from '@/components/exploration/clevero/parts';
import { Path } from '@/components/exploration/clevero/Path';
import { Sky } from '@/components/exploration/clevero/Sky';
import { Work } from '@/components/exploration/clevero/Work';
import { clevero, type FieldKey } from '@/content/explorations/clevero';
import { useDocumentTitle } from '@/lib/document-title';
import '@/components/exploration/clevero/clevero.css';

/**
 * Clevero, the fourth Exploration design as a page of its own (/exploration/clevero),
 * opened in a new tab from Exploration. A design concept with a world of its own, placed
 * in the units of its Figma frame (`--u` in clevero.css). One pencil goes through it: it
 * draws the line on the first screen, the cup of the lesson and the path to a portfolio.
 */

/** Longest wait for the first pictures before the page opens without them, ms. */
const PATIENCE = 1800;

export function Clevero() {
  const moving = !(useReducedMotion() ?? false);
  const [ready, setReady] = useState(false);
  const [field, setField] = useState<FieldKey>('popular');
  const sheet = useRef<HTMLDivElement>(null);
  useDocumentTitle(clevero.documentTitle);

  // A link to one of the sections: the page loads on its own, so when the router looks
  // for the section it is not there yet.
  useLayoutEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    target?.scrollIntoView({ behavior: 'instant' });
  }, []);

  // The opening waits for the students and the letters, but not for long.
  useEffect(() => {
    let gone = false;
    const first = [...sheet.current!.querySelectorAll<HTMLImageElement>('.clev-hero img')];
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

  useEffect(() => (moving ? watchEntrances(sheet.current!) : undefined), [moving]);

  const { teachers, pricing, questions, close, foot } = clevero;
  return (
    <div className="clev-page" lang="en">
      <div
        ref={sheet}
        className="clev-sheet"
        data-motion={moving ? '' : undefined}
        data-ready={ready ? '' : undefined}
      >
        <header className="clev-bar">
          <a href="#top" className="clev-logo">
            {clevero.name}
          </a>
          <nav aria-label={clevero.navLabel} className="clev-nav">
            {clevero.nav.map(({ label, to }) => (
              <a key={to} href={`#${to}`}>
                {label}
              </a>
            ))}
          </nav>
          <a href="#lesson" className="clev-button" data-tone="white">
            {clevero.startFree}
          </a>
        </header>

        <main>
          <Hero moving={moving} ready={ready} onField={setField} />
          <Courses field={field} onField={setField} />
          <Lesson moving={moving} />
          <Path moving={moving} />

          <section id="teachers" className="clev-teachers" aria-labelledby="clev-teachers">
            <h2 id="clev-teachers" className="clev-title" data-enter="title">
              <Lines of={teachers.title} />
            </h2>
            <ul data-enter="stand">
              {teachers.people.map(({ key, name, job, alt }, i) => (
                <li key={key} data-teacher={key} style={{ '--i': i } as CSSProperties}>
                  <span>
                    <Picture name={key} alt={alt} sizes={['32vw', '56vw']} className="" />
                  </span>
                  <p>
                    <b>{name}</b> <span>{job}</span>
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <Work />

          <section id="pricing" className="clev-pricing" aria-labelledby="clev-pricing">
            <h2 id="clev-pricing" className="clev-title" data-enter="title">
              <Lines of={pricing.title} />
            </h2>
            <article className="clev-one" data-enter="rise">
              <h3 className="clev-name">{pricing.one.name}</h3>
              <p className="clev-price">{pricing.one.price}</p>
              <ul className="clev-text">
                {pricing.one.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              <a href="#courses" className="clev-button" data-tone="navy">
                {pricing.one.action}
              </a>
            </article>
            <article className="clev-every" data-enter="toss">
              <h3 className="clev-name">{pricing.every.name}</h3>
              <p className="clev-price">{pricing.every.price}</p>
              <p className="clev-per">{pricing.every.per}</p>
              <ul className="clev-text">
                {pricing.every.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              <a href="#lesson" className="clev-button" data-tone="navy">
                {pricing.every.action}
              </a>
              <Picture name="cap" alt="" sizes={['20vw', '40vw']} />
            </article>
          </section>

          <section className="clev-questions" aria-labelledby="clev-questions">
            <h2 id="clev-questions" className="clev-title" data-enter="title">
              <Lines of={questions.title} />
            </h2>
            <dl>
              {questions.list.map(({ ask, answer }) => (
                <div key={ask} data-enter="rise">
                  <dt>{ask}</dt>
                  <dd className="clev-text">{answer}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="clev-close" aria-labelledby="clev-close">
            <Sky name="close" moving={moving} />
            <h2 id="clev-close" className="clev-title" data-enter="title">
              <Lines of={close.title} />
            </h2>
            <a href="#lesson" className="clev-button" data-tone="sun">
              {clevero.startFree}
            </a>
            <div className="clev-class" role="img" aria-label={close.alt} data-enter="class">
              {(['design', 'business', 'code'] as const).map((name) => (
                <Picture key={name} name={name} alt="" sizes={['30vw', '56vw']} />
              ))}
              <p aria-hidden="true">
                {[...clevero.name].map((letter, i) => (
                  <span key={i} style={{ '--i': i } as CSSProperties}>
                    {letter}
                  </span>
                ))}
              </p>
            </div>
          </section>
        </main>

        <footer className="clev-foot">
          <p>
            <Link to="/exploration">{foot.credit}</Link>
            <span>{foot.note}</span>
          </p>
          <nav aria-label={clevero.footLabel}>
            {clevero.nav.map(({ label, to }) => (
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
