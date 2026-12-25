import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'motion/react';
import { watchEntrances } from '@/components/exploration/speed/entrances';
import { createFlight, type SpeedFlight } from '@/components/exploration/speed/flight';
import { layouts, type Layout } from '@/components/exploration/speed/layouts';
import { numerals, wordmark, type Outline } from '@/components/exploration/speed/letters';
import { picture, type PictureName } from '@/components/exploration/speed/pictures';
import { sampleAt, trace } from '@/components/exploration/speed/ribbon';
import { rackets, shotKeys, speed, type ShotKey } from '@/content/explorations/speed';
import { useDocumentTitle } from '@/lib/document-title';
import '@/components/exploration/speed/speed.css';

/**
 * SPEED, the first Exploration design as a page of its own (/exploration/speed), opened
 * in a new tab from Exploration. It is a design concept with a world of its own: none of
 * the site's colours, faces or bars are on it. Everything is placed in the units of its
 * Figma frame (`--u` in speed.css); the ribbon and the shuttle are drawn by flight.ts.
 */

const wideScreen = window.matchMedia('(min-width: 64rem)');
const onWide = (changed: () => void) => {
  wideScreen.addEventListener('change', changed);
  return () => wideScreen.removeEventListener('change', changed);
};

/** Longest wait for the first pictures before the page opens without them, ms. */
const PATIENCE = 1800;

function Picture({
  name,
  alt,
  sizes,
  first = false,
  enter,
}: {
  name: PictureName;
  alt: string;
  /** Its width on a wide page and on a tall one. */
  sizes: readonly [wide: string, tall: string];
  /** On the first screen: fetched at once. */
  first?: boolean;
  enter?: string;
}) {
  return (
    <img
      {...picture(name)}
      alt={alt}
      sizes={`(min-width: 64rem) ${sizes[0]}, ${sizes[1]}`}
      className={`speed-${name}`}
      loading={first ? 'eager' : 'lazy'}
      fetchPriority={first ? 'high' : 'auto'}
      decoding="async"
      draggable={false}
      data-enter={enter}
    />
  );
}

/** Big letters, each a shape of its own so that it can come in by itself. */
function Letters({ of, className, enter }: { of: Outline; className: string; enter?: string }) {
  return (
    <svg
      viewBox={`0 0 ${of.width} ${of.height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`speed-letters ${className}`}
      data-enter={enter}
    >
      {of.letters.map((d, i) => (
        <path key={i} d={d} style={{ '--i': i } as CSSProperties} />
      ))}
    </svg>
  );
}

function Label({ children }: { children: ReactNode }) {
  return (
    <>
      <span>{children}</span>
      <svg viewBox="0 0 22 14" width={22} height={14} aria-hidden="true" className="speed-arrow">
        <path d="M0 7h19M13 1l6.5 6-6.5 6" />
      </svg>
    </>
  );
}

const Lines = ({ of }: { of: readonly string[] }) =>
  of.map((line, i) => (
    <span key={line} className="speed-line">
      {line}
      {i < of.length - 1 ? ' ' : null}
    </span>
  ));

/** The four shots as dotted lines over the court; the chosen one is flown instead. */
function Paths({ layout, chosen }: { layout: Layout; chosen: ShotKey }) {
  return (
    <svg
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      aria-hidden="true"
      className="speed-paths"
    >
      {shotKeys
        .filter((key) => key !== chosen)
        .map((key) => {
          const samples = trace(layout.shots[key].points);
          const length = samples.at(-1)!.s;
          const places = Array.from({ length: 41 }, (_, i) => sampleAt(samples, (length * i) / 40));
          return (
            <polyline
              key={key}
              points={places.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')}
            />
          );
        })}
    </svg>
  );
}

export function Speed() {
  const reduced = useReducedMotion() ?? false;
  const wide = useSyncExternalStore(onWide, () => wideScreen.matches);
  const layout = wide ? layouts.wide : layouts.tall;
  const [shot, setShot] = useState<ShotKey>('smash');
  const [bought, setBought] = useState<ShotKey | null>(null);
  const [booked, setBooked] = useState(false);
  const [ready, setReady] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);
  const flight = useRef<SpeedFlight>(null);
  const latest = useRef(shot);
  useDocumentTitle(speed.documentTitle);

  // A link to one of the sections: the page loads on its own, so when the router looks
  // for the section it is not there yet. Before the flight, which looks where we are.
  useLayoutEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    target?.scrollIntoView({ behavior: 'instant' });
  }, []);

  useLayoutEffect(() => {
    const drawn = createFlight({
      sheet: sheet.current!,
      layout,
      shot: latest.current,
      reduced,
    });
    flight.current = drawn;
    if (sheet.current!.dataset.ready !== undefined) drawn.open();
    return () => drawn.dispose();
  }, [layout, reduced]);

  // The opening waits for the player and the letters, but not for long.
  useEffect(() => {
    let gone = false;
    const player = sheet.current!.querySelector<HTMLImageElement>('.speed-player')!;
    const inTime = new Promise((resolve) => setTimeout(resolve, PATIENCE));
    const loaded = Promise.all([player.decode().catch(() => undefined), document.fonts.ready]);
    void Promise.race([loaded, inTime]).then(() => {
      if (gone) return;
      setReady(true);
      flight.current?.open();
    });
    return () => {
      gone = true;
    };
  }, []);

  useEffect(() => (reduced ? undefined : watchEntrances(sheet.current!)), [reduced]);

  const choose = (next: ShotKey) => {
    latest.current = next;
    setShot(next);
    flight.current?.shoot(next);
  };
  const racket = rackets[shot];

  return (
    <div className="speed-page" lang="en">
      <div
        ref={sheet}
        className="speed-sheet"
        data-motion={reduced ? undefined : ''}
        data-ready={ready ? '' : undefined}
      >
        <header className="speed-bar">
          <a href="#top" className="speed-logo" aria-label={speed.name}>
            <Letters of={wordmark} className="" />
          </a>
          <nav aria-label={speed.navLabel} className="speed-nav">
            {speed.nav.map(({ label, to }) => (
              <a key={to} href={`#${to}`}>
                {label}
              </a>
            ))}
          </nav>
          <a href="#serve" className="speed-button" data-tone="night">
            <Label>{speed.findCourt}</Label>
          </a>
        </header>

        <main>
          <section id="top" className="speed-hero" aria-labelledby="speed-title">
            <Letters of={wordmark} className="speed-wordmark" />
            <Picture first name="player" alt={speed.hero.alt} sizes={['59vw', '93vw']} />
            <div className="speed-copy">
              <h1 id="speed-title" className="speed-title">
                <Lines of={speed.hero.title} />
              </h1>
              <p className="speed-lead">{speed.hero.text}</p>
              <a href="#rackets" className="speed-button" data-tone="flame">
                <Label>{speed.hero.action}</Label>
              </a>
            </div>
          </section>

          <section id="rackets" className="speed-shots" aria-labelledby="speed-shots">
            <Paths layout={layout} chosen={shot} />
            <span className="speed-floor" aria-hidden="true" />
            <svg viewBox="0 0 38 116" aria-hidden="true" className="speed-net">
              <path
                className="speed-mesh"
                d="M4 24h30M4 36h30M4 48h30M4 60h30M4 72h30M4 84h30M4 12v76M14 12v76M24 12v76M34 12v76"
              />
              <path d="M0 0h38v12H0zM15 0h7v116h-7z" />
            </svg>
            <svg viewBox="-60 -60 120 120" aria-hidden="true" className="speed-impact">
              <g data-impact="">
                <path d="M13 -22.5L29 -50.2M23.6 -11L52.6 -24.5M25.6 4.5L57.1 10.1M18.4 18.4L41 41M4.5 25.6L10.1 57.1" />
              </g>
            </svg>
            <div className="speed-copy">
              <h2 id="speed-shots" className="speed-title" data-enter="rise">
                {speed.shots.title}
              </h2>
              <p className="speed-lead" data-enter="rise">
                {speed.shots.text}
              </p>
            </div>
            <fieldset className="speed-choices">
              <legend className="sr-only">{speed.shots.legend}</legend>
              {shotKeys.map((key) => (
                <label key={key} className="speed-choice">
                  <input
                    type="radio"
                    name="speed-shot"
                    value={key}
                    checked={shot === key}
                    onChange={() => choose(key)}
                    className="sr-only"
                  />
                  <span className="speed-title">{rackets[key].shot}</span>
                  <span className="speed-label">{rackets[key].brief}</span>
                </label>
              ))}
            </fieldset>
          </section>

          <section className="speed-racket" aria-labelledby="speed-racket">
            <Letters key={shot} of={numerals[shot]} className="speed-numeral" />
            <Picture name="lunge" alt={speed.racket.alt} sizes={['65vw', '97vw']} enter="lunge" />
            <div className="speed-copy" aria-live="polite">
              <h2 id="speed-racket" className="speed-name">
                {racket.title}
              </h2>
              <p className="speed-text">{racket.text}</p>
              <div className="speed-buy">
                <button
                  type="button"
                  className="speed-button"
                  data-tone="night"
                  onClick={() => setBought(shot)}
                >
                  <Label>
                    {bought === shot ? speed.racket.bought : speed.racket.buy(racket.name)}
                  </Label>
                </button>
                <span className="speed-label">{racket.price}</span>
              </div>
            </div>
          </section>

          <section id="kit" className="speed-kit" aria-labelledby="speed-kit">
            <h2 id="speed-kit" className="speed-title" data-enter="rise">
              {speed.kit.title}
            </h2>
            {(['shoe', 'jacket', 'bag'] as const).map((name) => (
              <article key={name} id={name === 'shoe' ? 'shoes' : undefined} data-item={name}>
                <Picture
                  name={name}
                  alt={speed.kit[name].alt}
                  sizes={
                    name === 'shoe'
                      ? ['68vw', '97vw']
                      : name === 'jacket'
                        ? ['50vw', '95vw']
                        : ['22vw', '52vw']
                  }
                  enter={name}
                />
                <div className="speed-copy" data-enter="rise">
                  <h3 className="speed-name">{speed.kit[name].name}</h3>
                  <p className="speed-text">{speed.kit[name].text}</p>
                  <p className="speed-label">{speed.kit[name].price}</p>
                </div>
              </article>
            ))}
          </section>

          <section id="courts" className="speed-courts" aria-labelledby="speed-courts">
            <Picture name="hall" alt={speed.courts.alt} sizes={['100vw', '165vw']} enter="hall" />
            <div className="speed-copy">
              <h2 id="speed-courts" className="speed-title" data-enter="rise">
                <Lines of={speed.courts.title} />
              </h2>
              <p className="speed-lead" data-enter="rise">
                {speed.courts.text}
              </p>
            </div>
            {(
              [
                ['wrap', 'hands', ['39vw', '80vw']],
                ['stay', 'bench', ['38vw', '88vw']],
              ] as const
            ).map(([key, name, sizes]) => (
              <article key={key} data-item={key}>
                <Picture name={name} alt={speed.courts[key].alt} sizes={sizes} enter="wipe" />
                <div className="speed-copy" data-enter="rise">
                  <h3 className="speed-name">{speed.courts[key].name}</h3>
                  <p className="speed-text">{speed.courts[key].text}</p>
                </div>
              </article>
            ))}
          </section>

          <section id="serve" className="speed-serve" aria-labelledby="speed-serve">
            <div className="speed-copy">
              <h2 id="speed-serve" className="speed-title" data-enter="rise">
                {speed.serve.title}
              </h2>
              <p className="speed-lead" data-enter="rise">
                {speed.serve.text}
              </p>
              <button
                type="button"
                className="speed-button"
                data-tone="flame"
                data-enter="rise"
                aria-live="polite"
                onClick={() => setBooked(true)}
              >
                <Label>{booked ? speed.serve.booked : speed.serve.action}</Label>
              </button>
            </div>
            <Letters of={wordmark} className="speed-wordmark" enter="letters" />
          </section>
        </main>

        <footer className="speed-foot">
          <Link to="/exploration">{speed.credit}</Link>
          <nav aria-label={speed.footLabel}>
            {speed.nav.map(({ label, to }) => (
              <a key={to} href={`#${to}`}>
                {label}
              </a>
            ))}
          </nav>
        </footer>

        {/* Filled by flight.ts: behind the pictures, and in front of them. */}
        <div data-ribbon="behind" className="speed-ribbon" />
        <div data-ribbon="front" className="speed-ribbon" />
        {(['shot', 'page'] as const).map((which) => (
          <img
            key={which}
            {...picture('shuttle')}
            alt=""
            sizes={
              which === 'shot' ? '(min-width: 64rem) 16vw, 24vw' : '(min-width: 64rem) 23vw, 35vw'
            }
            data-shuttle={which}
            className="speed-shuttle"
            draggable={false}
            hidden
          />
        ))}
      </div>
    </div>
  );
}
