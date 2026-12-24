import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { caseStudyUi } from '@/content/site';
import { useI18n } from '@/lib/i18n';
import { carsAt, filled, legible, presence, progressAt, stepAt } from './steps';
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

/** What the navbar takes at the foot of the screen, in pixels. */
const NAVBAR = 104;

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
 * go from the main parking to a terminal. The road and the device stay on
 * screen while the words go by beside them as on any page, and everything else
 * follows the scroll itself: the cars drive, the tablet leaves to the left and
 * the phone comes in from the right, and a bar for each step fills. The first
 * version held still and changed all at once, step by step, so scrolling it
 * felt stuck (Brama, 2026-12-24): something must answer every bit of scroll.
 * Without the room, or under reduced motion, each step simply carries its own
 * road and device.
 */
export function Haul({ steps }: { steps: Step[] }) {
  const { t } = useI18n();
  const haul = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(0);
  const wide = useSyncExternalStore(onRoomy, () => roomy.matches);

  useEffect(() => {
    const el = haul.current;
    if (!el || !wide) return;
    const all = (selector: string) => [...el.querySelectorAll<HTMLElement>(selector)];
    const view = all('.haul-view')[0]!;
    const words = all('.haul-words');
    const cars = all('.road-car');
    const bars = all('.haul-steps i');
    const devices = all('.haul-device').map((device) => {
      const phone = 'phone' in device.dataset;
      return { device, phone, on: steps.map((s) => isOnPhone(s.scene) === phone) };
    });
    let frame = 0;
    // Written straight to the elements: React only hears of a new step.
    const update = () => {
      frame = 0;
      const { top, height } = el.getBoundingClientRect();
      const length = (height - window.innerHeight) / (steps.length - 1);
      const progress = progressAt(-top, length, steps.length);
      const above = view.getBoundingClientRect().top;
      const below = window.innerHeight - NAVBAR;
      // The first words come up with the whole stage, so they need no way in.
      const seen = words.map((w, i) =>
        legible(w.getBoundingClientRect().top, above, i === 0 ? Infinity : below),
      );
      setNow(stepAt(progress));
      seen.forEach((opacity, i) => {
        words[i]!.style.opacity = String(opacity);
      });
      bars.forEach((bar, i) => {
        bar.style.scale = `${filled(progress, i, steps.length)} 1`;
      });
      carsAt(progress).forEach(({ along, row }, i) => {
        cars[i]!.style.setProperty('--along', `${along}%`);
        cars[i]!.style.setProperty('--row', String(row));
      });
      for (const { device, phone, on } of devices) {
        const here = presence(progress, on);
        device.style.transform = `translateX(${(1 - here) * (phone ? 40 : -12)}%)`;
        device.style.opacity = String(here);
        device.style.visibility = here ? 'visible' : 'hidden';
      }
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
  }, [wide, steps]);

  const goTo = (step: number) => {
    const { top, height } = haul.current!.getBoundingClientRect();
    const length = (height - window.innerHeight) / (steps.length - 1);
    window.scrollTo({ top: window.scrollY + top + step * length, behavior: 'smooth' });
  };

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
    <div ref={haul} className="haul" style={{ '--steps': steps.length } as CSSProperties}>
      <div className="haul-stage">
        <Road step={now} />
        <nav className="haul-steps" aria-label={t(caseStudyUi.steps)}>
          {steps.map((step, i) => (
            <button
              key={step.title}
              type="button"
              onClick={() => goTo(i)}
              aria-current={i === now ? 'step' : undefined}
            >
              <span aria-hidden="true">
                <i />
              </span>
              {step.title}
            </button>
          ))}
        </nav>
        <div className="haul-view">
          {[false, true].map((phone) => {
            const { scene, label } = last(phone);
            return (
              <div key={String(phone)} className="haul-device" data-phone={phone || undefined}>
                <Stock scene={scene} label={label} on={phone === atTerminal} />
              </div>
            );
          })}
        </div>
      </div>
      <ol>
        {steps.map((step, i) => (
          <li
            key={step.title}
            data-phone={isOnPhone(step.scene) || undefined}
            style={{ '--i': i } as CSSProperties}
          >
            {words(step)}
          </li>
        ))}
      </ol>
    </div>
  );
}
