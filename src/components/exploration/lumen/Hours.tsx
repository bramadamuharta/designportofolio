import { useEffect, useRef, type CSSProperties } from 'react';
import { lumen } from '@/content/explorations/lumen';
import { cityAt, isOpen, NOW, stretches, written } from './clock';
import { smooth } from './light';
import { Picture } from './parts';

const { hours } = lumen;
/** The afternoon that runs past when the section is first seen: from here to now. */
const FROM = 13 * 60 + 30;
const LASTS = 3200;
const DAY = 24 * 60;

/** Four windows on four markets, and the day by the clock in Jakarta. */
export function Hours({ moving }: { moving: boolean }) {
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = section.current!;
    if (!moving) return;
    const windows = [...root.querySelectorAll<HTMLElement>('[data-city]')];
    const here = root.querySelector<HTMLElement>('.lumen-now')!;
    const show = (at: number) => {
      windows.forEach((element, i) => {
        const { key } = hours.cities[i]!;
        const open = isOpen(key, at);
        element.toggleAttribute('data-awake', open);
        element.querySelector('time')!.textContent = cityAt(key, at);
        element.querySelector('.lumen-state')!.textContent = open ? hours.open : hours.closed;
      });
      here.style.setProperty('--at', String(at / DAY));
      here.querySelector('time')!.textContent = written(at);
    };
    let frame = 0;
    let began = 0;
    const run = (now: number) => {
      began ||= now;
      const t = Math.min(1, (now - began) / LASTS);
      show(FROM + (NOW - FROM) * smooth(t));
      if (t < 1) frame = requestAnimationFrame(run);
    };
    show(FROM);
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry!.isIntersecting && entry!.boundingClientRect.bottom > 0) return;
        seen.disconnect();
        frame = requestAnimationFrame(run);
      },
      { rootMargin: '0px 0px -30% 0px' },
    );
    seen.observe(root.querySelector('.lumen-windows')!);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
      show(NOW);
    };
  }, [moving]);

  return (
    <section ref={section} id="hours" className="lumen-hours" aria-labelledby="lumen-hours">
      <h2 id="lumen-hours" className="lumen-title" data-enter="title">
        {hours.title}
      </h2>
      <ul className="lumen-windows">
        {hours.cities.map(({ key, name, alt }) => {
          const open = isOpen(key, NOW);
          return (
            <li key={key} data-city={key} data-awake={open ? '' : undefined}>
              <Picture name={key} alt={alt} sizes={['23vw', '45vw']} className="" />
              <time>{cityAt(key, NOW)}</time>
              <h3>{name}</h3>
              <span className="lumen-state">{open ? hours.open : hours.closed}</span>
            </li>
          );
        })}
      </ul>
      <div className="lumen-day" role="img" aria-label={hours.dayAlt}>
        {hours.cities.flatMap(({ key, name }, row) =>
          stretches(key).map(([from, to]) => (
            <span
              key={`${key}${from}`}
              className="lumen-stretch"
              data-stretch={`${key}-${from}`}
              data-lit={isOpen(key, NOW) ? '' : undefined}
              style={{ '--row': row, '--from': from / 24, '--to': to / 24 } as CSSProperties}
            >
              {name}
            </span>
          )),
        )}
        {[0, 4, 8, 12, 16, 24].map((hour) => (
          <span
            key={hour}
            className="lumen-hour"
            data-hour={hour}
            style={{ '--from': hour / 24 } as CSSProperties}
          >
            {hour === 24 ? '24.00' : written(hour * 60)}
          </span>
        ))}
        <span className="lumen-now" style={{ '--at': NOW / DAY } as CSSProperties}>
          <span>
            <time>{written(NOW)}</time> {hours.here}
          </span>
        </span>
      </div>
      <p className="lumen-note">{hours.text}</p>
    </section>
  );
}
