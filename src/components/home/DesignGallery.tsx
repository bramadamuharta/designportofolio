import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'motion/react';
import { Pill } from '@/components/kit/Actions';
import { SectionHead } from '@/components/kit/SectionHead';
import { shots, type Shot } from '@/content/playground';
import { gallery } from '@/content/site';
import { useI18n } from '@/lib/i18n';

/** Seconds each shot takes to pass: both bands move at the same pace. */
const SECONDS_PER_SHOT = 9;
/** A band's set is repeated until it holds at least this many shots, so even a
    short band is wider than a very wide screen and the loop shows no gap. */
const MIN_SET = 9;
/** Below this many pixels a press is a click (opens the Playground), not a drag. */
const DRAG_THRESHOLD = 6;

/**
 * Shots go to the bands in turn: the first to the top, the second to the
 * bottom, the third to the top, and so on. A shot added to the end of the
 * Playground list therefore lands on whichever band is due, with nothing to
 * rearrange by hand.
 */
function dealBands(list: readonly Shot[]) {
  const top = list.filter((_, i) => i % 2 === 0);
  const bottom = list.filter((_, i) => i % 2 === 1);
  return { top, bottom };
}

function fill(set: Shot[]) {
  if (set.length === 0) return set;
  let out = set;
  while (out.length < MIN_SET) out = [...out, ...set];
  return out;
}

/**
 * One endless band. It drifts on its own (top to the right, bottom to the
 * left) and can be dragged, swiped or scrolled sideways on its own, without
 * moving the other band. Let go and it carries on drifting at once: a throw
 * eases back into the drift rather than stopping.
 *
 * The band holds its set twice and wraps by one set's width, so it never
 * shows a seam. It holds still while off screen or while keyboard focus is
 * on the gallery link; under reduced motion it never drifts, but it can still
 * be moved by hand.
 */
function Band({
  list,
  direction,
  running,
  reduced,
  onDragged,
}: {
  list: Shot[];
  direction: 1 | -1;
  running: boolean;
  reduced: boolean;
  /** Tells the link that this press was a drag, so it must not navigate. */
  onDragged: () => void;
}) {
  const track = useRef<HTMLDivElement>(null);
  const x = useRef(0);
  const velocity = useRef(0);
  const setWidth = useRef(0);
  const drag = useRef<{ id: number; x: number; t: number; moved: boolean } | null>(null);
  const live = useRef({ running, reduced });
  live.current = { running, reduced };

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => {
      setWidth.current = el.scrollWidth / 2;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(64, now - last) / 1000;
      last = now;
      const w = setWidth.current;
      // Held still (off screen, keyboard focus, reduced motion) the drift is 0.
      const { running: go, reduced: still } = live.current;
      const drift =
        !go || still || w === 0 ? 0 : (direction * w) / (list.length * SECONDS_PER_SHOT);
      if (!drag.current) {
        // A throw eases into the drift; without one, the drift simply runs.
        velocity.current += (drift - velocity.current) * Math.min(1, dt * 3);
        x.current += velocity.current * dt;
      }
      if (w > 0) x.current = ((x.current % w) - w) % w;
      el.style.transform = `translate3d(${x.current}px,0,0)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [direction, list.length]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    drag.current = { id: e.pointerId, x: e.clientX, t: e.timeStamp, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (!d.moved) {
      if (Math.abs(dx) < DRAG_THRESHOLD) return;
      d.moved = true;
      onDragged();
      track.current?.setPointerCapture(e.pointerId);
    }
    const dt = Math.max(1, e.timeStamp - d.t) / 1000;
    velocity.current = velocity.current * 0.3 + (dx / dt) * 0.7;
    x.current += dx;
    d.x = e.clientX;
    d.t = e.timeStamp;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    // A release after the pointer has rested is not a throw.
    if (e.timeStamp - d.t > 80) velocity.current = 0;
    velocity.current = Math.max(-2500, Math.min(2500, velocity.current));
  };
  // Sideways wheel or trackpad swipe moves this band; vertical scroll is left to the page.
  const onWheel = (e: React.WheelEvent) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    x.current -= e.deltaX;
    velocity.current = 0;
  };

  return (
    <div
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onWheel={onWheel}
      className="cursor-grab touch-pan-y select-none active:cursor-grabbing"
    >
      <div ref={track} aria-hidden="true" className="flex w-max will-change-transform">
        {[0, 1].map((copy) =>
          list.map((shot, i) => (
            // The space after each shot is its own margin, not a flex gap, so half the
            // band is exactly one set of shots and the loop lands on the same frame.
            <figure
              key={`${copy}-${i}-${shot.id}`}
              className="print mr-3 w-[clamp(15rem,9rem+19vw,25rem)] shrink-0 p-[9px] sm:mr-4"
            >
              <img
                src={shot.src}
                srcSet={shot.srcSet}
                sizes="(min-width: 48rem) 400px, 240px"
                width={shot.width}
                height={shot.height}
                alt=""
                draggable={false}
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full rounded-[1px] object-cover"
              />
            </figure>
          )),
        )}
      </div>
    </div>
  );
}

/**
 * Figma "Design Gallery": two endless bands of the Playground's shots, the top
 * one drifting right and the bottom one left, each movable on its own. The
 * shots are dealt between the bands in turn (see `dealBands`), so the two
 * never show the same picture, and both edges fade into the table just inside
 * the page margin.
 *
 * The whole gallery is one link to the Playground — the shots are a window
 * onto it, not separate items. A press that turns into a drag does not follow
 * the link.
 */
export function DesignGallery() {
  const { t } = useI18n();
  const reduced = useReducedMotion() ?? false;
  const region = useRef<HTMLAnchorElement>(null);
  const [onScreen, setOnScreen] = useState(false);
  const [focused, setFocused] = useState(false);
  const dragged = useRef(false);

  useEffect(() => {
    const el = region.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setOnScreen(Boolean(entry?.isIntersecting)), {
      rootMargin: '200px 0px',
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (shots.length === 0) return null;

  const dealt = dealBands(shots);
  const bands = [
    { direction: 1 as const, list: fill(dealt.top) },
    { direction: -1 as const, list: fill(dealt.bottom) },
  ].filter((band) => band.list.length > 0);
  const running = onScreen && !focused;

  return (
    <section aria-labelledby="gallery-title" className="overflow-clip py-(--section-pad)">
      <SectionHead
        id="gallery-title"
        className="wrap"
        layout="inline"
        title={t(gallery.title[0])}
        soft={t(gallery.title[1])}
        aside={
          <Pill to={gallery.cta.to} tone="primary" size="lg">
            {t(gallery.cta.label)}
          </Pill>
        }
      />

      <Link
        ref={region}
        to={gallery.cta.to}
        aria-label={t(gallery.cta.label)}
        draggable={false}
        onPointerDown={() => {
          dragged.current = false;
        }}
        onClickCapture={(e) => {
          if (dragged.current) {
            e.preventDefault();
            e.stopPropagation();
            dragged.current = false;
          }
        }}
        onFocus={(e) => setFocused(e.currentTarget.matches(':focus-visible'))}
        onBlur={() => setFocused(false)}
        className="edge-fade mt-(--head-gap) flex flex-col gap-3 no-underline focus-visible:outline-offset-8 sm:gap-4"
      >
        {bands.map(({ direction, list }) => (
          <Band
            key={direction}
            list={list}
            direction={direction}
            running={running}
            reduced={reduced}
            onDragged={() => {
              dragged.current = true;
            }}
          />
        ))}
      </Link>
    </section>
  );
}
