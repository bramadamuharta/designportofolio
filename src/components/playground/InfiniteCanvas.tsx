import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { playground, categories, type Shot } from '@/content/playground';
import { useI18n } from '@/lib/i18n';
import { layoutBlock, visibleBlocks } from './layout';

type Props = {
  shots: readonly Shot[];
  onOpen: (index: number) => void;
  /** No inertia and no eased key steps. */
  reducedMotion: boolean;
  /** Drift toward the top-left on its own. The page turns it off under reduced motion, while paused and while a shot is open. */
  drift: boolean;
};

type Range = ReturnType<typeof visibleBlocks>;

const GAP = 28;
const DRAG_THRESHOLD = 6;
/** Velocity kept per 16ms frame after release. */
const FRICTION = 0.94;
const KEY_STEP = 240;
/** Drift speed on each axis, in px per second. */
const DRIFT = 26;
/** Quiet time after the visitor moves the canvas before the drift resumes. */
const DRIFT_RESUME_MS = 1600;

const sameRange = (a: Range, b: Range) =>
  a.x0 === b.x0 && a.x1 === b.x1 && a.y0 === b.y0 && a.y1 === b.y1;

/**
 * The endless canvas. One block of tiles (see layout.ts) is repeated in every
 * direction; only the blocks around the viewport are mounted, and panning
 * moves a single transformed layer, so React renders only when the set of
 * blocks on screen changes.
 *
 * Input: pointer drag with inertia, wheel and trackpad, arrow keys. A drag that
 * travels less than a few pixels is a click and opens the shot.
 *
 * On its own the canvas drifts slowly toward the top-left. The drift waits
 * while the visitor moves it (and a moment after) and while a shot has
 * keyboard focus; the page can stop it outright.
 *
 * Accessibility: the block at the world origin is the real one — its tiles are
 * buttons in reading order, and focusing one pans it into view. Every other
 * block is a visual repeat, hidden from assistive tech and from the tab order.
 * The List view is the full accessible alternative.
 */
export function InfiniteCanvas({ shots, onOpen, reducedMotion, drift }: Props) {
  const { t, language } = useI18n();
  const viewport = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);

  const [cellW, setCellW] = useState(300);
  const block = useMemo(() => layoutBlock(shots.length, cellW, GAP), [shots.length, cellW]);

  const offset = useRef({ x: 0, y: 0 });
  const view = useRef({ w: 0, h: 0 });
  const velocity = useRef({ x: 0, y: 0 });
  const frame = useRef(0);
  const [range, setRange] = useState<Range>({ x0: 0, x1: -1, y0: 0, y1: -1 });
  /** Until this time (performance.now) the drift holds still. */
  const quietUntil = useRef(0);
  const touched = () => {
    quietUntil.current = performance.now() + DRIFT_RESUME_MS;
  };

  /** Write the offset to the layer and mount/unmount blocks only when needed. */
  const apply = useCallback(() => {
    const layer = world.current;
    if (layer)
      layer.style.transform = `translate3d(${offset.current.x}px, ${offset.current.y}px, 0)`;
    const next = visibleBlocks(
      offset.current.x,
      offset.current.y,
      view.current.w,
      view.current.h,
      block,
    );
    setRange((prev) => (sameRange(prev, next) ? prev : next));
  }, [block]);

  const panBy = useCallback(
    (dx: number, dy: number) => {
      offset.current.x += dx;
      offset.current.y += dy;
      apply();
    },
    [apply],
  );

  const stopInertia = () => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
  };

  /** Eased move to an absolute offset (keys, focus). Instant with reduced motion. */
  const glideTo = useCallback(
    (x: number, y: number) => {
      stopInertia();
      if (reducedMotion) {
        offset.current = { x, y };
        apply();
        return;
      }
      const from = { ...offset.current };
      const start = performance.now();
      const duration = 380;
      const step = (now: number) => {
        const p = Math.min(1, (now - start) / duration);
        const e = 1 - Math.pow(1 - p, 3);
        offset.current = { x: from.x + (x - from.x) * e, y: from.y + (y - from.y) * e };
        apply();
        if (p < 1) frame.current = requestAnimationFrame(step);
      };
      frame.current = requestAnimationFrame(step);
    },
    [apply, reducedMotion],
  );

  // Size: the cell follows the screen, and the view starts with the first
  // block a little in from the top-left so the canvas reads as already full.
  useLayoutEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const measure = () => {
      view.current = { w: el.clientWidth, h: el.clientHeight };
      setCellW(el.clientWidth < 640 ? 180 : el.clientWidth < 1100 ? 240 : 300);
    };
    measure();
    const observer = new ResizeObserver(() => {
      measure();
      apply();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [apply]);

  // Start position, and re-apply whenever the block changes (filter, resize).
  const started = useRef(false);
  useLayoutEffect(() => {
    if (!started.current && view.current.w > 0) {
      offset.current = { x: -block.cellW * 0.35, y: -block.cellH * 0.2 };
      started.current = true;
    }
    apply();
  }, [block, apply]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  // The drift. It runs its own loop and steps aside whenever a drag, a throw,
  // a glide, or keyboard focus is in charge.
  useEffect(() => {
    if (!drift) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      const focusInside =
        viewport.current?.contains(document.activeElement) &&
        document.activeElement !== viewport.current;
      if (!drag.current && !frame.current && !focusInside && now > quietUntil.current) {
        const d = (DRIFT * dt) / 1000;
        panBy(-d, -d);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [drift, panBy]);

  // Wheel and trackpad pan the canvas. Non-passive so the page does not also
  // try to scroll (it cannot: the canvas is the whole page).
  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      stopInertia();
      const scale = e.deltaMode === 1 ? 32 : 1;
      const dx = e.shiftKey && e.deltaX === 0 ? e.deltaY : e.deltaX;
      const dy = e.shiftKey && e.deltaX === 0 ? 0 : e.deltaY;
      panBy(-dx * scale, -dy * scale);
      touched();
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [panBy]);

  // Pointer drag. Capture starts only once the pointer has really moved, so a
  // plain click still reaches the tile under it.
  const drag = useRef<{ id: number; x: number; y: number; t: number; dragging: boolean } | null>(
    null,
  );
  const suppressClick = useRef(false);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    stopInertia();
    velocity.current = { x: 0, y: 0 };
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, dragging: false };
    touched();
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.dragging) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      d.dragging = true;
      viewport.current?.setPointerCapture(e.pointerId);
      touched();
    }
    const dt = Math.max(1, e.timeStamp - d.t);
    // Smoothed velocity in px per 16ms frame.
    velocity.current = {
      x: velocity.current.x * 0.4 + (dx / dt) * 16 * 0.6,
      y: velocity.current.y * 0.4 + (dy / dt) * 16 * 0.6,
    };
    d.x = e.clientX;
    d.y = e.clientY;
    d.t = e.timeStamp;
    panBy(dx, dy);
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    touched();
    if (!d.dragging) return;
    suppressClick.current = true;
    // A release after the pointer has rested is a stop, not a throw.
    if (e.timeStamp - d.t > 80 || reducedMotion) return;
    let last = performance.now();
    const coast = (now: number) => {
      const steps = (now - last) / 16;
      last = now;
      const decay = Math.pow(FRICTION, steps);
      velocity.current = { x: velocity.current.x * decay, y: velocity.current.y * decay };
      panBy(velocity.current.x * steps, velocity.current.y * steps);
      if (Math.hypot(velocity.current.x, velocity.current.y) > 0.15)
        frame.current = requestAnimationFrame(coast);
      else frame.current = 0;
    };
    frame.current = requestAnimationFrame(coast);
  };

  const onClickCapture = (e: React.MouseEvent) => {
    if (suppressClick.current) {
      e.stopPropagation();
      e.preventDefault();
      suppressClick.current = false;
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const steps: Record<string, [number, number]> = {
      ArrowLeft: [KEY_STEP, 0],
      ArrowRight: [-KEY_STEP, 0],
      ArrowUp: [0, KEY_STEP],
      ArrowDown: [0, -KEY_STEP],
    };
    const step = steps[e.key];
    if (!step) return;
    e.preventDefault();
    touched();
    glideTo(offset.current.x + step[0], offset.current.y + step[1]);
  };

  /** Keep a focused tile of the real block on screen. */
  const reveal = (x: number, y: number) => {
    const { w, h } = view.current;
    const left = x + offset.current.x;
    const top = y + offset.current.y;
    const margin = 96;
    if (
      left >= margin &&
      top >= margin &&
      left + block.cellW <= w - margin &&
      top + block.cellH <= h - margin - 80
    )
      return;
    glideTo(w / 2 - block.cellW / 2 - x, h / 2 - block.cellH / 2 - y);
  };

  const blocks: Array<[number, number]> = [];
  for (let by = range.y0; by <= range.y1; by++)
    for (let bx = range.x0; bx <= range.x1; bx++) blocks.push([bx, by]);
  // The real block is always mounted, even when it is far off screen, so focus
  // and the screen-reader order never lose it.
  if (!blocks.some(([bx, by]) => bx === 0 && by === 0)) blocks.push([0, 0]);

  return (
    <div
      ref={viewport}
      role="region"
      aria-label={t(playground.canvasLabel)}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onClickCapture={onClickCapture}
      onKeyDown={onKeyDown}
      className="fixed inset-0 cursor-grab touch-none overflow-hidden select-none focus-visible:outline-offset-[-6px] active:cursor-grabbing"
    >
      <div ref={world} className="absolute top-0 left-0 will-change-transform">
        {blocks.map(([bx, by]) => {
          const real = bx === 0 && by === 0;
          return (
            <ul
              key={`${bx}:${by}`}
              aria-hidden={real ? undefined : true}
              className="absolute top-0 left-0"
              style={{ transform: `translate3d(${bx * block.width}px, ${by * block.height}px, 0)` }}
            >
              {block.cells.map((cell, i) => {
                const shot = shots[cell.shot];
                if (!shot) return null;
                // A repeat of a shot inside the real block is visual only.
                const first = block.cells.findIndex((c) => c.shot === cell.shot) === i;
                const focusable = real && first;
                return (
                  <li
                    key={i}
                    className="absolute"
                    style={{ left: cell.x, top: cell.y, width: block.cellW }}
                    aria-hidden={real && !first ? true : undefined}
                  >
                    <button
                      type="button"
                      tabIndex={focusable ? 0 : -1}
                      onClick={() => onOpen(cell.shot)}
                      onFocus={
                        focusable
                          ? () => reveal(bx * block.width + cell.x, by * block.height + cell.y)
                          : undefined
                      }
                      className="print tilt group block w-full cursor-[inherit] p-[6px] text-left transition-transform duration-200 ease-[cubic-bezier(.22,1,.36,1)] focus-visible:outline-offset-4 motion-safe:hover:-translate-y-1"
                      style={{ ['--tilt' as string]: `${cell.tilt}deg` }}
                    >
                      <img
                        src={shot.src}
                        srcSet={shot.srcSet}
                        sizes={`${block.cellW}px`}
                        width={shot.width}
                        height={shot.height}
                        alt=""
                        draggable={false}
                        loading="lazy"
                        decoding="async"
                        className="block w-full rounded-[1px] object-cover"
                        style={{ height: block.cellH - 12 }}
                      />
                      {/* The name and kind, shown on hover and on focus. */}
                      <span
                        className="pointer-events-none absolute -bottom-3 left-3 max-w-[calc(100%-1.5rem)] rounded-[3px] bg-paper px-3 py-1.5 text-paper-ink opacity-0 shadow-[0_6px_10px_rgb(0_0_0/0.35)] transition-[opacity,translate] duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 motion-safe:translate-y-1 motion-safe:group-hover:translate-y-0 motion-safe:group-focus-visible:translate-y-0" /* taste-skill-ignore: paper label lifts off the print */
                      >
                        <span className="block truncate text-[0.9375rem] leading-tight font-bold">
                          {shot.title}
                        </span>
                        <span className="sr-only">, </span>
                        <span className="block truncate text-[0.8125rem] leading-tight text-paper-ink-soft">
                          {categories[shot.category][language]}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          );
        })}
      </div>
    </div>
  );
}
