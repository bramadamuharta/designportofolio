import type { CSSProperties } from 'react';
import { batch, roadStops } from '@/content/goldenbird-app';
import { carsAt, STOPS } from './steps';

/** A car from above, its nose to the right. */
function Car() {
  return (
    <svg viewBox="0 0 30 15" width="30" height="15">
      <rect x="0.5" y="0.5" width="29" height="14" rx="4.5" className="road-car-body" />
      <path d="M20 2.5c2 1.2 2.6 3 2.6 5s-.6 3.8-2.6 5l-3-1.3V3.8zM6 3.3l2.6 1v6.4l-2.6 1C5 10.5 4.6 9 4.6 7.5S5 4.5 6 3.3z" />
    </svg>
  );
}

/**
 * The way from the main parking to the terminal, with the six cars on it
 * (Goldenbird, Brama 2026-12-23): where they are at each step of the haul. The
 * same road carries the news under it where the page tells how it used to go.
 * A picture of what the words beside it say, so it is hidden from screen readers.
 */
export function Road({
  step,
  news,
}: {
  step: number;
  /** How word of the cars travelled, along a dashed line of its own. */
  news?: string;
}) {
  return (
    <div className="road" aria-hidden="true" data-news={news ? true : undefined}>
      <svg className="road-lines" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="M0 40H100" />
        <path d="M30 40C38 40 40 74 50 74S62 40 70 40" />
        {news ? <path className="road-news" d="M12 100H92" /> : null}
      </svg>
      {(
        [
          [roadStops.pdct, STOPS.pdct],
          [roadStops.sayap, STOPS.sayap],
          [roadStops.terminal, STOPS.terminal],
        ] as const
      ).map(([name, along]) => (
        <span key={name} className="road-stop" style={{ left: `${along}%` }}>
          <b>{name}</b>
          <i />
        </span>
      ))}
      {carsAt(step).map(({ along, row }, i) => (
        <span
          key={i}
          className="road-car"
          style={{ '--along': `${along}%`, '--row': row, '--i': i } as CSSProperties}
        >
          <Car />
        </span>
      ))}
      <span className="road-ask" data-on={step === 2 || undefined}>
        <b>{batch.map(({ car, count }) => `${count} ${car}`).join(', ')}</b>
      </span>
      {news ? <span className="road-news-name">{news}</span> : null}
    </div>
  );
}
