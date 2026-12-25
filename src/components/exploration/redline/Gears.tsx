import { useEffect, useLayoutEffect, useRef } from 'react';
import { redline } from '@/content/explorations/redline';
import { cssEase } from '@/lib/motion';

/** Where the gears are in the gate, in its own px: up and down, a column every 48. */
const at = (gear: number) => ({ x: 22 + Math.floor(gear / 2) * 48, y: 22 + (gear % 2) * 52 });
const NEUTRAL = 48;

/** The five cars as the gears of a gearbox; the lever goes through neutral to the next. */
export function Gears({
  gear,
  moving,
  onGear,
}: {
  gear: number;
  moving: boolean;
  onGear: (gear: number) => void;
}) {
  const lever = useRef<HTMLSpanElement>(null);
  const before = useRef(gear);

  useLayoutEffect(() => {
    const [from, to] = [at(before.current), at(gear)];
    before.current = gear;
    if (!moving || from === to || !lever.current) return;
    const steps =
      from.x === to.x ? [from, to] : [from, { ...from, y: NEUTRAL }, { ...to, y: NEUTRAL }, to];
    lever.current.animate(
      steps.map(({ x, y }) => ({
        transform: `translate(calc(${x} * var(--g)), calc(${y} * var(--g)))`,
      })),
      { duration: steps.length > 2 ? 420 : 260, easing: cssEase('sine') },
    );
  }, [gear, moving]);

  // Pressed with the number itself, as on a real gate.
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const number = Number(event.key);
      if (number >= 1 && number <= redline.cars.length) onGear(number - 1);
    };
    window.addEventListener('keydown', press);
    return () => window.removeEventListener('keydown', press);
  }, [onGear]);

  const { x, y } = at(gear);
  return (
    <div className="red-gears" role="group" aria-label={redline.gears}>
      <svg viewBox="0 0 140 96" aria-hidden="true">
        <path d="M22 22V74M70 22V74M118 22V48H22" />
      </svg>
      <span
        ref={lever}
        className="red-lever"
        style={{ transform: `translate(calc(${x} * var(--g)), calc(${y} * var(--g)))` }}
      />
      {redline.cars.map(({ key, name }, i) => (
        <button
          key={key}
          type="button"
          aria-label={redline.gear(i + 1, name)}
          aria-current={i === gear ? 'true' : undefined}
          style={{ left: `calc(${at(i).x} * var(--g))`, top: `calc(${at(i).y} * var(--g))` }}
          onClick={() => onGear(i)}
        >
          {i + 1}
        </button>
      ))}
    </div>
  );
}
