import { useRef, useState } from 'react';
import { menuPrices, minggu, priceOf, type Dish } from '@/content/explorations/minggu';
import { toggled, totalOf } from './order';
import { Label, Lines, Picture } from './parts';

const { menu } = minggu;

/** The whole menu; what is ticked goes into the button. */
export function Menu() {
  const [picked, setPicked] = useState<Dish[]>([]);
  const [ordered, setOrdered] = useState(false);
  const groups = useRef<HTMLDivElement>(null);
  const words = ordered
    ? menu.ordered
    : picked.length
      ? menu.order(picked.length, totalOf(picked, menuPrices))
      : minggu.orderAhead;

  /** With nothing ticked yet, the button leads to the first thing on the menu. */
  const order = () => {
    if (picked.length) setOrdered(true);
    else groups.current!.querySelector('input')!.focus();
  };

  return (
    <section id="menu" className="minggu-menu" aria-labelledby="minggu-menu">
      <div className="minggu-copy" data-enter="rise">
        <h2 id="minggu-menu" className="minggu-title">
          <Lines of={menu.title} />
        </h2>
        <p className="minggu-text">{menu.text}</p>
        <button
          type="button"
          className="minggu-button"
          data-tone="cherry"
          aria-live="polite"
          onClick={order}
        >
          <Label>{words}</Label>
        </button>
      </div>
      <div className="minggu-bowl" data-enter="set">
        <Picture name="eggs" alt="" sizes={['30vw', '50vw']} className="" />
      </div>
      <div ref={groups} className="minggu-groups">
        {menu.groups.map(({ name, dishes }) => (
          <fieldset key={name} data-enter="rise">
            <legend className="minggu-name">{name}</legend>
            {(Object.entries(dishes) as [Dish, string][]).map(([dish, label]) => (
              <label key={dish}>
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={picked.includes(dish)}
                  onChange={() => {
                    setPicked(toggled(picked, dish));
                    setOrdered(false);
                  }}
                />
                <span>{label}</span>
                <span className="minggu-price">
                  {priceOf(dish)}
                  <svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
                    <path
                      d="M62 6C30-1 4 12 5 31c1 20 34 27 60 22 24-5 34-19 28-31C86 8 58 3 34 9"
                      pathLength={1}
                    />
                  </svg>
                </span>
              </label>
            ))}
          </fieldset>
        ))}
      </div>
    </section>
  );
}
