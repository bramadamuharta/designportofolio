import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { stepAt } from './steps';
import { Road } from './Road';
import { isOnPhone, type StockSceneName } from './scenes';
import { Stock } from './Stock';

type Step = {
  /** Where it happens and who does it: "At the PDCT gate, the driver". */
  who: string;
  title: string;
  text: string;
  scene: StockSceneName;
  label: string;
};

/** Room for the whole road and a device under it (the same query as `.haul` in index.css). */
const roomy = window.matchMedia(
  '(width >= 64rem) and (height >= 40rem) and (prefers-reduced-motion: no-preference)',
);
const onRoomy = (change: () => void) => {
  roomy.addEventListener('change', change);
  return () => roomy.removeEventListener('change', change);
};

/**
 * A product told by where it is used (Goldenbird, Brama 2026-12-23): six cars
 * go from the main parking to a terminal. The stage holds still while the page
 * scrolls, and moves sideways instead: at the parking its tablet stands on the
 * left, at the terminal a phone comes in from the right, and the road above
 * shows where the cars are. Without the room, or under reduced motion, each
 * step simply carries its own road and device.
 */
export function Haul({ steps }: { steps: Step[] }) {
  const haul = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(0);
  const wide = useSyncExternalStore(onRoomy, () => roomy.matches);

  useEffect(() => {
    const el = haul.current;
    if (!el || !wide) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const { top, height } = el.getBoundingClientRect();
      const length = (height - window.innerHeight) / steps.length;
      setNow(stepAt(-top, length, steps.length));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [wide, steps.length]);

  const words = (step: Step) => (
    <div className="haul-words">
      <p className="haul-who">{step.who}</p>
      <h3>{step.title}</h3>
      <p>{step.text}</p>
    </div>
  );

  if (!wide)
    return (
      <ol className="haul-list">
        {steps.map((step, i) => (
          <li key={step.title} data-phone={isOnPhone(step.scene) || undefined}>
            <Road step={i} />
            {words(step)}
            <Stock scene={step.scene} label={step.label} />
          </li>
        ))}
      </ol>
    );

  const atTerminal = isOnPhone(steps[now]!.scene);
  // Each place keeps its device on the step last read there, so it leaves as it was.
  const last = (phone: boolean) =>
    steps
      .slice(0, now + 1)
      .filter((s) => isOnPhone(s.scene) === phone)
      .at(-1) ?? steps.find((s) => isOnPhone(s.scene) === phone)!;

  return (
    <div
      ref={haul}
      className="haul"
      style={{ height: `calc(100svh + ${steps.length} * 80svh)` }}
      data-terminal={atTerminal || undefined}
    >
      <div className="haul-stage">
        <Road step={now} />
        <div className="haul-view">
          <ol>
            {steps.map((step, i) => (
              <li
                key={step.title}
                data-phone={isOnPhone(step.scene) || undefined}
                data-now={i === now || undefined}
              >
                {words(step)}
              </li>
            ))}
          </ol>
          {[false, true].map((phone) => {
            const { scene, label } = last(phone);
            return (
              <div
                key={String(phone)}
                className="haul-device"
                data-phone={phone || undefined}
                data-here={phone === atTerminal || undefined}
              >
                <Stock scene={scene} label={label} on={phone === atTerminal} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
