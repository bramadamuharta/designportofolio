import { createContext, useContext, useEffect, useRef } from 'react';
import { makeGlass, type GlassState } from './warm-glass';
import { heatUrl, still, type PictureName } from './pictures';

/** Whether the pictures are painted as heat; otherwise each is a still. */
export const LiveContext = createContext(false);

/** How warm the hand still is at the end of the page. */
export const COOL = 0.64;

export function Glass({
  name,
  alt,
  sizes,
  className = '',
  focus = [50, 50],
  first = false,
  wait = false,
  warmth = 1,
  pace = 900,
  breathes = false,
  steps = false,
  onHot,
  onCold,
}: {
  name: PictureName;
  /** Empty where the words beside it already say what it shows. */
  alt: string;
  /** Its width on a wide page and on a tall one. */
  sizes: readonly [wide: string, tall: string];
  className?: string;
  focus?: readonly [x: number, y: number];
  first?: boolean;
  wait?: boolean;
  warmth?: number;
  pace?: number;
  breathes?: boolean;
  steps?: boolean;
  onHot?: () => void;
  onCold?: () => void;
}) {
  const live = useContext(LiveContext);
  const canvas = useRef<HTMLCanvasElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const glass = useRef<ReturnType<typeof makeGlass>>(null);
  const calls = useRef({ onHot, onCold });
  const state: GlassState = { url: heatUrl(name), wait, warmth, pace };
  const now = useRef(state);
  const [x, y] = focus;

  useEffect(() => {
    calls.current = { onHot, onCold };
  });
  useEffect(() => {
    if (!live) return;
    const made = makeGlass(
      {
        canvas: canvas.current!,
        slot: slot.current!,
        area: canvas.current!.closest<HTMLElement>('[data-warms]') ?? canvas.current!,
        focus: [x, y],
        breathes,
        steps,
        onHot: () => calls.current.onHot?.(),
        onCold: () => calls.current.onCold?.(),
      },
      now.current,
    );
    glass.current = made;
    return () => made.end();
  }, [live, x, y, breathes, steps]);
  useEffect(() => {
    now.current = { url: heatUrl(name), wait, warmth, pace };
    glass.current?.set(now.current);
  }, [name, wait, warmth, pace]);

  return (
    <div className={`heat-glass ${className}`}>
      <div ref={slot} className="heat-slot">
        {!live && (
          <img
            {...still(name === 'hand' && warmth < 1 ? 'hand-cool' : name)}
            alt={alt}
            sizes={`(min-width: 64rem) ${sizes[0]}, ${sizes[1]}`}
            style={{ objectPosition: `${x}% ${y}%` }}
            loading={first ? 'eager' : 'lazy'}
            decoding="async"
            draggable={false}
          />
        )}
      </div>
      {live && (
        <canvas
          ref={canvas}
          {...(alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true })}
        />
      )}
    </div>
  );
}
