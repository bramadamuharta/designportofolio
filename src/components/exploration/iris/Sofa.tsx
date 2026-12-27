import { useCallback, useEffect, useRef, useState } from 'react';
import { animate, type AnimationPlaybackControls } from 'motion/react';
import { iris, type PlanKey } from '@/content/explorations/iris';
import { ease } from '@/lib/motion';
import { between, blades, FEET, lastDay, views, type View } from './aperture';
import { useFirstSeen } from './parts';
import { first, picture } from './pictures';

const { title, pick, alt, plans, try: offer, tried } = iris.sofa;
/** The picture as it was baked, and where the wide layout starts. */
const [PICTURE_WIDE, PICTURE_TALL] = [1536, 1480];
const WIDE = 1024;

const at = (width: number) =>
  width >= WIDE
    ? { layout: views.wide, unit: width / 1440 }
    : { layout: views.tall, unit: Math.min(width / 390, 1.5) };

/** A plan opens the aperture as far as its people need: one pair of feet, two, all of them. */
export function Sofa({ moving }: { moving: boolean }) {
  const [plan, setPlan] = useState<PlanKey>('two');
  const [free, setFree] = useState<string>();
  const root = useRef<HTMLElement>(null);
  const live = useRef({ plan: 'two' as PlanKey, view: undefined as View | undefined });
  const drive = useRef<AnimationPlaybackControls>(undefined);

  const draw = useCallback((view: View) => {
    const section = root.current;
    if (!section) return;
    live.current.view = view;
    const [width, height] = [section.clientWidth, section.clientHeight];
    const { layout, unit } = at(width);
    // On a tall page the frame's middle is the page's.
    const x = layout === views.wide ? view.x * unit : width / 2 + (view.x - 195) * unit;
    const y = view.y * unit;
    const wide = Math.max(view.wide * unit, view.r > 800 ? width : 0);
    const tall = (wide * PICTURE_TALL) / PICTURE_WIDE;
    const feet = section.querySelector<HTMLElement>('.iris-feet')!;
    const base = feet.offsetWidth;
    feet.style.transform = `translate(${x - wide * view.at}px, ${y - tall * FEET}px) scale(${wide / base})`;
    const far = 3 * (width + height);
    const points = blades({ x, y, r: view.r * unit }, unit, far);
    section
      .querySelectorAll('.iris-blades polygon')
      .forEach((blade, i) => blade.setAttribute('points', points[i]!));
  }, []);

  const goTo = useCallback(
    (key: PlanKey, duration: number) => {
      const { layout } = at(root.current!.clientWidth);
      const start = live.current.view!;
      drive.current?.stop();
      if (!moving) return draw(layout[key]);
      drive.current = animate(0, 1, {
        duration,
        ease: ease.flight,
        onUpdate: (t) => draw(between(start, layout[key], t)),
      });
    },
    [draw, moving],
  );

  useEffect(() => {
    const sizes = new ResizeObserver(() => {
      const { layout } = at(root.current!.clientWidth);
      const shut = moving && !root.current!.dataset.seen;
      drive.current?.stop();
      draw({ ...layout[live.current.plan], ...(shut && { r: 0 }) });
    });
    sizes.observe(root.current!);
    return () => {
      sizes.disconnect();
      drive.current?.stop();
    };
  }, [draw, moving]);

  const openUp = useCallback(() => {
    if (root.current!.dataset.seen) return;
    root.current!.dataset.seen = 'yes';
    goTo(live.current.plan, 1.5);
  }, [goTo]);
  useFirstSeen(root, openUp);

  return (
    <section ref={root} id="plans" className="iris-part iris-sofa" data-plan={plan}>
      <img
        className="iris-feet"
        src={first(picture('sofa'))}
        srcSet={picture('sofa')}
        sizes="(max-width: 64rem) 190vw, 100vw"
        width={PICTURE_WIDE}
        height={PICTURE_TALL}
        alt={alt}
        loading="lazy"
        draggable={false}
      />
      <svg className="iris-blades" aria-hidden>
        {Array.from({ length: 8 }, (_, i) => (
          <polygon key={i} />
        ))}
      </svg>
      <h2 className="iris-title" data-enter="">
        {title}
      </h2>
      <div className="iris-deal">
        <div className="iris-plans" role="radiogroup" aria-label={pick}>
          {plans.map(({ key, name, price, line }) => (
            <label key={key}>
              <input
                type="radio"
                name="iris-plan"
                className="sr-only"
                checked={key === plan}
                onChange={() => {
                  setPlan(key);
                  live.current.plan = key;
                  root.current!.dataset.seen = 'yes';
                  goTo(key, 1.05);
                }}
              />
              <b>{name}</b>
              <strong>{price}</strong>
              <span>{line}</span>
            </label>
          ))}
        </div>
        <button
          type="button"
          className="iris-button iris-offer"
          data-first=""
          aria-live="polite"
          onClick={() => setFree(free ? undefined : lastDay(new Date()))}
        >
          {free ? tried(free) : offer}
        </button>
      </div>
    </section>
  );
}
