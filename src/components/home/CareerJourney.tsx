import { useLayoutEffect, useRef, useState } from 'react';
import pushPin from '@/assets/fasteners/push-pin.svg';
import { SectionHead } from '@/components/kit/SectionHead';
import { journey } from '@/content/site';
import { useI18n } from '@/lib/i18n';

/** Figma tilts for the four stop photos; the pattern repeats. */
const TILTS = [3, -2.5, -2, 2.5];

type Point = { x: number; y: number };

/**
 * Figma "Career Journey": each job is a photo pinned to the board, the pins
 * joined by a red string that zig-zags down the page and ends, dashed, at an
 * empty slot with a question mark: the next stop.
 *
 * The string runs under the prints and over the board, as a real one tucked
 * behind the photos would; only the pins sit on top.
 *
 * The string is measured, not drawn by hand: after layout, every pin's centre
 * is read relative to the board and the path is drawn through them, so it
 * stays attached at every width and in both languages.
 */
export function CareerJourney() {
  const { t } = useI18n();
  const board = useRef<HTMLOListElement>(null);
  const [points, setPoints] = useState<Point[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useLayoutEffect(() => {
    const el = board.current;
    if (!el) return;
    const measure = () => {
      const box = el.getBoundingClientRect();
      const pins = Array.from(el.querySelectorAll<HTMLElement>('[data-pin]'));
      setSize({ w: box.width, h: box.height });
      setPoints(
        pins.map((pin) => {
          const r = pin.getBoundingClientRect();
          // The pin picture's head sits in its upper-left; aim the string there.
          return { x: r.left - box.left + r.width * 0.46, y: r.top - box.top + r.height * 0.4 };
        }),
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    // Webfonts change the text blocks' size after first paint.
    void document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, []);

  const solid = points.slice(0, -1);
  const last = points.at(-1);
  const beforeLast = points.at(-2);
  const path = (pts: Point[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

  return (
    <section id="experience" aria-labelledby="journey-title" className="wrap scroll-mt-6 py-(--section-pad)">
      <SectionHead
        id="journey-title"
        layout="inline"
        title={t(journey.title[0])}
        soft={t(journey.title[1])}
        aside={<p className="text-[0.9375rem] text-muted tabular-nums">{t(journey.range)}</p>}
      />

      <ol ref={board} className="relative mt-14 flex flex-col gap-14 lg:mt-20 lg:gap-[60px]">
        {/* The string: over the board, tucked under the prints, with the pins on top. */}
        {points.length > 1 ? (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 overflow-visible"
            width={size.w}
            height={size.h}
            viewBox={`0 0 ${size.w} ${size.h}`}
          >
            <path d={path(solid)} fill="none" stroke="#d64545" strokeWidth="1.6" strokeLinejoin="round" />
            {last && beforeLast ? (
              <path
                d={path([beforeLast, last])}
                fill="none"
                stroke="#d64545"
                strokeWidth="1.6"
                strokeDasharray="6 6"
              />
            ) : null}
          </svg>
        ) : null}

        {journey.stops.map((stop, i) => {
          // Desktop: info | photo | info, the photo zig-zagging either side of
          // the centre. Phone: photo and info side by side, swapping sides
          // each stop, so the string runs between them rather than through text.
          const infoLeft = i % 2 === 0;
          const tilt = TILTS[i % TILTS.length] ?? 0;
          return (
            <li
              key={stop.place}
              className={`relative grid items-center gap-4 ${
                infoLeft ? 'grid-cols-[minmax(0,56%)_minmax(0,1fr)]' : 'grid-cols-[minmax(0,1fr)_minmax(0,56%)]'
              } lg:min-h-[300px] lg:grid-cols-[minmax(0,30%)_minmax(0,1fr)_minmax(0,30%)] lg:gap-0`}
            >
              {i === 0 ? (
                <p
                  aria-hidden="true"
                  className="absolute -top-9 left-[2%] z-20 -rotate-4 font-title text-[1.375rem] text-accent lg:left-[20.8%] lg:text-[1.5rem]"
                >
                  {t(journey.startNote)}
                </p>
              ) : null}

              <div
                className={`relative row-start-1 w-full max-w-[300px] lg:col-start-2 lg:w-[300px] ${
                  infoLeft
                    ? 'col-start-1 lg:ml-[1.6%] lg:justify-self-start'
                    : 'col-start-2 justify-self-end lg:mr-[2%] lg:justify-self-end'
                }`}
              >
                <figure className="print tilt relative z-10 p-[3.7%] pb-0" style={{ ['--tilt' as string]: `${tilt}deg` }}>
                  {stop.photo ? (
                    <img
                      src={stop.photo.src}
                      srcSet={stop.photo.srcSet}
                      sizes="300px"
                      width={stop.photo.width}
                      height={stop.photo.height}
                      alt={t(stop.photo.alt)}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[276/200] w-full rounded-[1px] object-cover"
                    />
                  ) : (
                    // No photograph yet: the place, written on the print.
                    <div className="grid aspect-[276/200] w-full place-items-center rounded-[1px] bg-paper px-3 text-center">
                      <span
                        aria-hidden="true"
                        className="font-hand text-[clamp(1.5rem,1rem+1.5vw,2.5rem)] leading-none text-paper-ink"
                      >
                        {stop.place}
                      </span>
                    </div>
                  )}
                  <figcaption className="py-[0.6em] pl-1 font-title text-[clamp(1rem,0.8rem+0.6vw,1.375rem)] leading-none text-print-ink/80">
                    {stop.place}
                  </figcaption>
                </figure>
                <img
                  data-pin
                  src={pushPin}
                  width={30}
                  height={32}
                  alt=""
                  aria-hidden="true"
                  className="absolute -top-2.5 left-[calc(50%-14px)] z-30"
                />
              </div>

              {/* Role and years, over the string. */}
              <div
                className={`relative z-20 row-start-1 ${
                  infoLeft ? 'col-start-2 lg:col-start-1 lg:text-right' : 'col-start-1 text-right lg:col-start-3 lg:text-left'
                }`}
              >
                <h3 className="text-[clamp(1.25rem,0.75rem+1.95vw,2.5rem)] leading-tight font-bold tracking-[-0.02em]">
                  {stop.role}
                </h3>
                <p className="mt-2 font-title text-[clamp(1.0625rem,0.85rem+0.85vw,1.75rem)] leading-tight text-[#9aa6bd]">
                  {stop.place} | {stop.from} – {t(stop.to)}
                </p>
              </div>
            </li>
          );
        })}

        {/* The next stop: an empty slot with a question mark. */}
        <li className="relative flex flex-col items-center gap-4 pt-6 lg:flex-row lg:justify-center lg:gap-8 lg:pt-16">
          <div className="relative">
            <div className="relative z-10 grid h-[200px] w-[240px] place-items-center rounded-[4px] bg-surface">
              <span aria-hidden="true" className="font-title text-[5.5rem] leading-none text-ink/50">
                ?
              </span>
              <span className="sr-only">{t(journey.nextLabel)}</span>
            </div>
            <img
              data-pin
              src={pushPin}
              width={30}
              height={32}
              alt=""
              aria-hidden="true"
              className="absolute -top-2.5 left-[calc(50%-14px)] z-30 saturate-0"
            />
          </div>
          <p className="rotate-3 font-title text-[1.875rem] text-accent lg:absolute lg:top-[45%] lg:left-[61%]">
            {t(journey.nextNote)}
          </p>
        </li>
      </ol>
    </section>
  );
}
