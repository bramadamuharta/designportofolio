import { useLayoutEffect, useRef, useState } from "react";
import pushPin from "@/assets/fasteners/push-pin.svg";
import { Pill } from "@/components/kit/Actions";
import { JourneyPrint } from "./JourneyPrint";
import { SectionHead } from "@/components/kit/SectionHead";
import { journey, periodOf } from "@/content/site";
import { useI18n } from "@/lib/i18n";

/** Figma tilts for the four stop photos; the pattern repeats. */
const TILTS = [3, -2.5, -2, 2.5, -3];
/** How far each print swings round its pin on hover, alternating. */
const SWINGS = [-3, 2.6];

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
      const pins = Array.from(el.querySelectorAll<HTMLElement>("[data-pin]"));
      setSize({ w: box.width, h: box.height });
      setPoints(
        pins.map((pin) => {
          const r = pin.getBoundingClientRect();
          // The pin picture's head sits in its upper-left; aim the string there.
          return {
            x: r.left - box.left + r.width * 0.46,
            y: r.top - box.top + r.height * 0.4,
          };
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
  const path = (pts: Point[]) =>
    pts
      .map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(" ");

  return (
    <section
      id="experience"
      aria-labelledby="journey-title"
      className="wrap scroll-mt-6 py-(--section-pad)"
    >
      <SectionHead
        id="journey-title"
        layout="inline"
        title={t(journey.title[0])}
        soft={
          <>
            {t(journey.title[1])}{" "}
            <span className="font-title text-[0.42em] whitespace-nowrap text-muted tabular-nums">
              ({t(journey.range)})
            </span>
          </>
        }
        aside={
          <Pill to={journey.cta.to} tone="primary" size="lg">
            {t(journey.cta.label)}
          </Pill>
        }
      />

      <ol
        ref={board}
        className="relative mt-[calc(var(--head-gap)+10px)] flex flex-col gap-14 lg:mt-[calc(var(--head-gap)-10px)] lg:gap-[60px]"
      >
        {/* The string: over the board, tucked under the prints, with the pins on top. */}
        {points.length > 1 ? (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 overflow-visible"
            width={size.w}
            height={size.h}
            viewBox={`0 0 ${size.w} ${size.h}`}
          >
            <path
              d={path(solid)}
              fill="none"
              stroke="#d64545"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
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
                infoLeft
                  ? "grid-cols-[minmax(0,56%)_minmax(0,1fr)]"
                  : "grid-cols-[minmax(0,1fr)_minmax(0,56%)]"
              } lg:min-h-[300px] lg:grid-cols-[minmax(0,30%)_minmax(0,1fr)_minmax(0,30%)] lg:gap-0`}
            >
              <JourneyPrint
                stop={stop}
                tilt={tilt}
                swing={SWINGS[i % SWINGS.length] ?? 0}
                className={`row-start-1 w-full max-w-[300px] lg:col-start-2 lg:w-[300px] ${
                  infoLeft
                    ? "col-start-1 lg:ml-[1.6%] lg:justify-self-start"
                    : "col-start-2 justify-self-end lg:mr-[2%] lg:justify-self-end"
                }`}
              />

              {/* Role and years, over the string. */}
              <div
                className={`relative z-20 row-start-1 ${
                  infoLeft
                    ? "col-start-2 lg:col-start-1 lg:text-right"
                    : "col-start-1 text-right lg:col-start-3 lg:text-left"
                }`}
              >
                <h3 className="text-[clamp(1.25rem,0.75rem+1.95vw,2.5rem)] leading-tight font-bold tracking-[-0.02em]">
                  {stop.role}
                </h3>
                <p className="mt-2 font-title text-[clamp(1.0625rem,0.85rem+0.85vw,1.75rem)] leading-tight text-[#9aa6bd]">
                  {stop.place} | {periodOf(stop, t(stop.to))}
                </p>
              </div>
            </li>
          );
        })}

        {/* The next stop: an empty slot with a question mark. */}
        <li className="relative flex flex-col items-center gap-4 pt-6 lg:flex-row lg:justify-center lg:gap-8 lg:pt-16">
          <div className="relative">
            <div className="relative z-10 grid h-[200px] w-[240px] place-items-center rounded-[4px] bg-surface">
              <span
                aria-hidden="true"
                className="font-title text-[5.5rem] leading-none text-ink/50"
              >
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
