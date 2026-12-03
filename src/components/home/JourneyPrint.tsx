import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { animate, useAnimate, useReducedMotion } from "motion/react";
import pushPin from "@/assets/fasteners/push-pin.svg";
import { BrushFill, brushClasses } from "@/components/kit/Actions";
import {
  journey,
  periodOf,
  type JourneyStop,
  type Picture,
} from "@/content/site";
import { useI18n } from "@/lib/i18n";

/**
 * One stop of the Career Journey: a photo print pinned to the board.
 *
 * On hover (or keyboard focus) it swings round its pin, like the works
 * prints; the pin stays still. Clicking it works like the hero's note: the pin
 * pops out and the print flies to the middle of the screen, growing into a
 * white card: the job's photographs taking turns at the top (every 3 seconds,
 * with arrows to step through them), then the company, field, period, role
 * and the projects and products handled, over a dark veil, with a Close
 * button. Closing flies it back and presses the pin in again.
 *
 * The card lives in a native <dialog> (focus trapped, Esc closes, the page
 * behind is inert). Its flight is a FLIP from the print's box and tilt to the
 * card's own box. Under reduced motion every step is instant and the
 * photographs do not turn by themselves.
 */

type Phase = "idle" | "unpinning" | "open" | "closing" | "pinning";

const POPPED = { y: -30, x: 14, rotate: 36, opacity: 0 };
const PINNED = { y: 0, x: 0, rotate: 0, opacity: 1 };

export function JourneyPrint({
  stop,
  tilt,
  swing,
  className,
}: {
  stop: JourneyStop;
  /** Resting angle, degrees. */
  tilt: number;
  /** How far it swings on hover, degrees. */
  swing: number;
  className: string;
}) {
  const { t } = useI18n();
  const reduced = useReducedMotion() ?? false;
  const [phase, setPhase] = useState<Phase>("idle");
  const titleId = useId();
  const print = useRef<HTMLElement>(null);
  const pin = useRef<HTMLImageElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const [dialog, animateIn] = useAnimate<HTMLDialogElement>();
  const speed = (s: number) => (reduced ? 0 : s);
  const away = phase === "open" || phase === "closing";

  /** The FLIP from the print to the sheet: where the sheet must start. */
  const fromPrint = () => {
    const p = print.current?.getBoundingClientRect();
    const s = dialog.current
      ?.querySelector<HTMLElement>("[data-sheet]")
      ?.getBoundingClientRect();
    if (!p || !s) return null;
    // The print's box is enlarged by its tilt; take its size untilted.
    const w = print.current!.offsetWidth;
    const h = print.current!.offsetHeight;
    return {
      x: p.left + p.width / 2 - (s.left + s.width / 2),
      y: p.top + p.height / 2 - (s.top + s.height / 2),
      scaleX: w / s.width,
      scaleY: h / s.height,
      rotate: tilt,
    };
  };

  const open = async () => {
    if (phase !== "idle") return;
    setPhase("unpinning");
    if (pin.current) {
      await animate(pin.current, POPPED, {
        duration: speed(0.3),
        ease: [0.4, 0, 0.6, 1],
      });
    }
    setPhase("open");
  };

  useLayoutEffect(() => {
    if (phase !== "open") return;
    const d = dialog.current;
    if (!d) return;
    if (!d.open) d.showModal();
    const from = fromPrint();
    void animateIn(
      "[data-veil]",
      { opacity: [0, 1] },
      { duration: speed(0.35) },
    );
    if (from) {
      void animateIn(
        "[data-sheet]",
        {
          x: [from.x, 0],
          y: [from.y, 0],
          scaleX: [from.scaleX, 1],
          scaleY: [from.scaleY, 1],
          rotate: [from.rotate, 0],
        },
        { duration: speed(0.6), ease: [0.22, 1, 0.36, 1] },
      );
    }
    void animateIn(
      "[data-content]",
      { opacity: [0, 1] },
      { duration: speed(0.25), delay: speed(0.4) },
    );
    void animateIn(
      "[data-close]",
      { opacity: [0, 1], y: [8, 0] },
      { duration: speed(0.3), delay: speed(0.45) },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const close = async () => {
    if (phase !== "open") return;
    setPhase("closing");
    const from = fromPrint();
    await Promise.all([
      animateIn("[data-close]", { opacity: 0 }, { duration: speed(0.12) }),
      animateIn("[data-content]", { opacity: 0 }, { duration: speed(0.15) }),
      from
        ? animateIn(
            "[data-sheet]",
            {
              x: from.x,
              y: from.y,
              scaleX: from.scaleX,
              scaleY: from.scaleY,
              rotate: from.rotate,
            },
            { duration: speed(0.55), ease: [0.22, 1, 0.36, 1] },
          )
        : Promise.resolve(),
      animateIn(
        "[data-veil]",
        { opacity: 0 },
        { duration: speed(0.4), delay: speed(0.1) },
      ),
    ]);
    dialog.current?.close();
    setPhase("pinning");
    if (pin.current) {
      await animate(pin.current, PINNED, {
        duration: speed(0.45),
        ease: [0.34, 1.56, 0.64, 1],
      });
    }
    setPhase("idle");
    opener.current?.focus({ preventScroll: true });
  };

  // The company heads the card; under it three short facts, always in the
  // same order. A missing field keeps its column, marked with a dash.
  const facts: Array<[string, string]> = [
    [t(journey.detail.field), stop.field ? t(stop.field) : "–"],
    [t(journey.detail.period), periodOf(stop, t(stop.to))],
    [t(journey.detail.role), stop.role],
  ];

  return (
    <div className={`group relative ${className}`}>
      <figure
        ref={print}
        className={`print relative z-10 origin-[50%_0px] p-[3.7%] pb-0 transition-[rotate] duration-700 ease-[cubic-bezier(.34,1.56,.64,1)] [rotate:var(--tilt)] motion-safe:group-hover:[rotate:calc(var(--tilt)+var(--swing))] motion-safe:group-has-[button:focus-visible]:[rotate:calc(var(--tilt)+var(--swing))] ${away ? "invisible" : ""}`}
        style={{
          ["--tilt" as string]: `${tilt}deg`,
          ["--swing" as string]: `${swing}deg`,
        }}
      >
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
              className="font-hand text-[clamp(1.25rem,0.9rem+1.2vw,2rem)] leading-none text-paper-ink"
            >
              {stop.place}
            </span>
          </div>
        )}
        <figcaption className="py-[0.6em] pl-1 font-title text-[clamp(1rem,0.8rem+0.6vw,1.375rem)] leading-none text-print-ink/80">
          {stop.place}
        </figcaption>
      </figure>

      {/* The whole print opens the note. */}
      <button
        ref={opener}
        type="button"
        onClick={() => void open()}
        aria-haspopup="dialog"
        aria-label={`${t(journey.detail.open)}: ${stop.role}, ${stop.place}`}
        className="absolute inset-0 z-20 cursor-pointer rounded-[3px] focus-visible:outline-offset-4"
      />

      <img
        ref={pin}
        data-pin
        src={pushPin}
        width={30}
        height={32}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -top-2.5 left-[calc(50%-14px)] z-30"
      />

      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onCancel={(e) => {
          e.preventDefault();
          void close();
        }}
        className="m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-transparent p-0 backdrop:bg-transparent"
      >
        {away ? (
          <>
            <div
              data-veil=""
              onClick={() => void close()}
              className="fixed inset-0 bg-ground/80 opacity-0"
            />
            <div className="pointer-events-none fixed inset-0 flex flex-col items-center justify-center gap-8 p-5">
              <div
                data-sheet=""
                className="print pointer-events-auto max-h-[calc(100dvh-8rem)] w-full max-w-[640px] origin-center overflow-y-auto p-3"
              >
                <div data-content="" className="opacity-0">
                  {stop.photos && stop.photos.length > 0 ? (
                    <Carousel
                      photos={stop.photos}
                      running={phase === "open" && !reduced}
                    />
                  ) : null}
                  <div className="px-3 pt-5 pb-3 text-print-ink">
                    {/* 1. Whose job it was. */}
                    <h2
                      id={titleId}
                      className="text-[clamp(1.5rem,1.2rem+1vw,2rem)] leading-tight font-bold tracking-[-0.02em]"
                    >
                      {stop.place}
                    </h2>

                    {/* 2. Three short facts, read at a glance: side by side from a
                        tablet up, one under another on a phone. */}
                    <dl className="mt-5 grid grid-cols-1 gap-x-4 gap-y-3 rounded-[4px] bg-print-ink/[0.045] px-4 py-3.5 sm:grid-cols-3">
                      {facts.map(([label, value]) => (
                        <div key={label} className="min-w-0">
                          <dt className="text-[0.8125rem] text-print-ink-soft">
                            {label}
                          </dt>
                          <dd className="mt-1 text-[0.9375rem] leading-snug font-semibold text-balance">
                            {value}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    {/* 3. The work itself: can grow long, so it gets its own
                        block and flows into two columns where there is room. */}
                    {stop.projects && stop.projects.length > 0 ? (
                      <section
                        className="mt-5"
                        aria-labelledby={`${titleId}-projects`}
                      >
                        <h3
                          id={`${titleId}-projects`}
                          className="text-[0.8125rem] text-print-ink-soft"
                        >
                          {t(journey.detail.projects)}
                        </h3>
                        <ul className="mt-2 gap-x-6 text-[0.9375rem] font-medium sm:columns-2">
                          {stop.projects.map((name) => (
                            <li key={name} className="flex break-inside-avoid gap-2 pb-1.5">
                              <span
                                aria-hidden="true"
                                className="text-print-ink-soft"
                              >
                                –
                              </span>
                              {name}
                            </li>
                          ))}
                        </ul>
                      </section>
                    ) : null}
                  </div>
                </div>
              </div>
              <button
                type="button"
                data-close=""
                autoFocus
                onClick={() => void close()}
                className={`${brushClasses("white", "md")} pointer-events-auto opacity-0`}
              >
                <BrushFill tone="white" />
                {t(journey.detail.close)}
              </button>
            </div>
          </>
        ) : null}
      </dialog>
    </div>
  );
}

/** Seconds each photograph stays on the open card. */
const PHOTO_SECONDS = 3;

/**
 * The open card's photographs: one at a time, cross-fading every few seconds,
 * with previous and next arrows. Stepping by hand restarts the timer.
 */
function Carousel({
  photos,
  running,
}: {
  photos: readonly Picture[];
  running: boolean;
}) {
  const { t } = useI18n();
  const [index, setIndex] = useState(0);
  const total = photos.length;

  useEffect(() => {
    if (!running || total < 2) return;
    const id = window.setTimeout(
      () => setIndex((i) => (i + 1) % total),
      PHOTO_SECONDS * 1000,
    );
    return () => window.clearTimeout(id);
  }, [running, index, total]);

  const step = (by: number) => setIndex((i) => (i + by + total) % total);

  return (
    <div className="relative aspect-[12/7] overflow-hidden rounded-[2px] bg-surface">
      {photos.map((photo, i) => (
        <img
          key={photo.src}
          src={photo.src}
          srcSet={photo.srcSet}
          sizes="(min-width: 40rem) 616px, 92vw"
          width={photo.width}
          height={photo.height}
          alt={i === index ? t(photo.alt) : ""}
          aria-hidden={i === index ? undefined : true}
          decoding="async"
          className={`absolute inset-0 size-full object-cover transition-opacity duration-700 ${i === index ? "opacity-100" : "opacity-0"}`}
        />
      ))}
      {total > 1 ? (
        <>
          {(
            [
              [-1, t(journey.detail.previous), "left-3", "M10 3 5 8l5 5"],
              [1, t(journey.detail.next), "right-3", "M6 3l5 5-5 5"],
            ] as const
          ).map(([by, label, side, d]) => (
            <button
              key={by}
              type="button"
              onClick={() => step(by)}
              aria-label={label}
              className={`absolute top-1/2 ${side} grid size-10 -translate-y-1/2 place-items-center rounded-full bg-ground/60 text-ink transition-colors hover:bg-ground/85`}
            >
              <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
                <path
                  d={d}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          ))}
        </>
      ) : null}
    </div>
  );
}
