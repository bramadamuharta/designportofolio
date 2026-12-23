import { useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { about, type Place } from '@/content/about';
import { useI18n } from '@/lib/i18n';
import { byStart, monthOf, monthsAfter, period, stretch, yearsOn, type Span } from './journey';
import { Wave } from './Wave';

/** Room after today on the map, for the stop that has no name yet. */
const AHEAD = 9;
/** The place that stands open when the page arrives. */
const OPEN = 'Blue Bird Group';

const percent = ({ left, width }: { left: number; width: number }) => ({
  left: `${left}%`,
  width: `${width}%`,
});

/**
 * The whole career on one map of the years, oldest first, so it reads outward:
 * every place on an orbit of its own, as long as the stay was, sunlit where
 * Brama led. Choosing one shows it in short: beside the map where there is room,
 * under its own line where there is not. One is always open.
 */
export function Orbits() {
  const { t, language } = useI18n();
  const places = useMemo(() => byStart(about.places), []);
  const [open, setOpen] = useState(OPEN);
  const [now] = useState(() => monthOf(new Date()));
  const map: Span = useMemo(() => ({ from: '2019-01', to: monthsAfter(now, AHEAD) }), [now]);
  /* Under the lines, closing a long one above would pull the chosen line off the screen. */
  const choose = (name: string, button: HTMLElement) => {
    const before = button.getBoundingClientRect().top;
    flushSync(() => setOpen(name));
    const moved = button.getBoundingClientRect().top - before;
    if (moved) window.scrollBy({ top: moved, behavior: 'instant' });
  };
  const ahead = stretch({ from: monthsAfter(now, 1), to: map.to }, map, now);

  return (
    <section aria-labelledby="about-journey" className="about-section">
      <div className="about-split">
        <Wave id="about-journey" lines={[t(about.journey.title)]} />
        <p className="about-lead" data-rise="">
          {t(about.journey.lead)}
        </p>
      </div>
      <div className="orbits" data-rise="">
        <div className="orbit-years" aria-hidden="true">
          {yearsOn(map).map(({ year, at }) => (
            <span key={year} style={{ left: `${at}%` }}>
              {year}
            </span>
          ))}
        </div>
        <ol>
          {places.map((place, i) => {
            const whole = period(
              { from: place.roles[0]!.from, to: place.roles.at(-1)!.to },
              language,
            );
            const shown = place.name === open;
            return (
              <li key={place.name} className="orbit" data-chosen={shown || undefined}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={shown}
                    aria-disabled={shown || undefined}
                    aria-controls={`orbit-${i}`}
                    onClick={(event) => choose(place.name, event.currentTarget)}
                  >
                    <span className="orbit-name">{place.name}</span>
                    <span className="orbit-when">{whole}</span>
                    <span className="orbit-line" aria-hidden="true">
                      {place.roles.map((role) => (
                        <span
                          key={role.from}
                          className="orbit-stay"
                          data-led={role.led || undefined}
                          style={percent(stretch(role, map, now))}
                        />
                      ))}
                    </span>
                  </button>
                </h3>
                <div id={`orbit-${i}`} className="orbit-pane" hidden={!shown}>
                  <Told place={place} whole={whole} />
                </div>
              </li>
            );
          })}
        </ol>
        <a href="#contact" className="orbit-next">
          <span className="orbit-name">{t(about.journey.next)}</span>
          <span className="orbit-line" aria-hidden="true">
            <span className="orbit-stay" style={percent(ahead)} />
          </span>
        </a>
      </div>
    </section>
  );
}

/** One place in short: the company, its field, the roles and the projects. */
function Told({ place, whole }: { place: Place; whole: string }) {
  const { t, language } = useI18n();
  const { name, field, roles, projects, logo } = place;
  return (
    <>
      <div className="orbit-head">
        {logo ? (
          <img
            className="orbit-logo"
            src={logo.src}
            srcSet={logo.srcSet}
            sizes="6rem"
            width={640}
            height={640}
            // The company's name is written beside it.
            alt=""
            loading="lazy"
            decoding="async"
          />
        ) : null}
        <div>
          <p className="orbit-place">{name}</p>
          <p className="about-quiet">{t(field)}</p>
        </div>
      </div>
      <ul className="orbit-roles">
        {[...roles].reverse().map((role) => (
          <li key={role.from} data-led={role.led || undefined}>
            <span>{role.title}</span>{' '}
            <span className="about-quiet" data-whole={roles.length === 1 || undefined}>
              {roles.length === 1 ? whole : period(role, language)}
            </span>
          </li>
        ))}
      </ul>
      <div>
        <h4>{t(about.journey.projects)}</h4>
        <ul className="orbit-projects">
          {t(projects)
            .split(', ')
            .map((project) => (
              <li key={project}>{project}</li>
            ))}
        </ul>
      </div>
    </>
  );
}
