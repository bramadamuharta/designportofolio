import { useRef, useState, type PointerEvent } from 'react';
import { menuPrices, minggu } from '@/content/explorations/minggu';
import { sheetAt } from './sheets';
import { Label, Lines, Picture, Strike } from './parts';

const { calendar } = minggu;
/** Pulled this far, a sheet comes off, px. */
const PULL = 70;

function SheetWords({ n }: { n: number }) {
  const { day, date, month, year } = sheetAt(n);
  const { day: printed, dish, name } = calendar.days[day]!;
  const sunday = day === 6;
  return (
    <>
      <span className="minggu-month">
        <span>{calendar.months[month]}</span> <span>{year}</span>
      </span>
      <span className="minggu-date">{date}</span>
      <span className="minggu-day">
        {sunday ? (
          printed
        ) : (
          <s>
            {printed}
            <Strike />
          </s>
        )}{' '}
        <span className="minggu-hand">{sunday ? calendar.really : calendar.corrected}</span>
      </span>
      <span className="minggu-today">
        <strong>{name}</strong> <span>Rp {menuPrices[dish]}.000</span>
      </span>
    </>
  );
}

/**
 * A tear-off calendar that only has Sundays: every sheet torn off falls to the lower left,
 * pushing the one before it off the page. The button tears; so does a click or a pull on
 * the sheet itself.
 */
export function Calendar() {
  const [top, setTop] = useState(0);
  const pull = useRef<{ x: number; y: number; far: number } | null>(null);
  const today = sheetAt(top).day;
  const tomorrow = sheetAt(top + 1).day;

  const hold = (event: PointerEvent<HTMLElement>) => {
    // A finger scrolls the page; it tears with a tap.
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    pull.current = { x: event.clientX, y: event.clientY, far: 0 };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.dataset.held = '';
  };
  const move = (event: PointerEvent<HTMLElement>) => {
    const from = pull.current;
    if (!from) return;
    const [x, y] = [event.clientX - from.x, event.clientY - from.y];
    from.far = Math.hypot(x, y);
    event.currentTarget.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px) rotate(${x * -0.012 + y * -0.014}deg)`;
  };
  const drop = (event: PointerEvent<HTMLElement>) => {
    delete event.currentTarget.dataset.held;
    event.currentTarget.style.transform = '';
  };
  const click = () => {
    const far = pull.current?.far ?? 0;
    pull.current = null;
    if (far < 6 || far > PULL) setTop((n) => n + 1);
  };

  return (
    <section id="calendar" className="minggu-calendar" aria-labelledby="minggu-calendar">
      <div className="minggu-copy" data-enter="rise">
        <h2 id="minggu-calendar" className="minggu-title">
          <Lines of={calendar.title} />
        </h2>
        <p className="minggu-text">{calendar.text}</p>
      </div>
      <div className="minggu-wall">
        <span className="minggu-under" aria-hidden="true" />
        <span className="minggu-under" aria-hidden="true" />
        {[top - 2, top - 1, top, top + 1].map((n) => {
          const place = n === top ? 'top' : n > top ? 'next' : n === top - 1 ? 'torn' : 'gone';
          const held = n === top;
          return (
            <div
              key={n}
              className="minggu-leaf"
              data-place={place}
              aria-hidden={!held}
              aria-live={held ? 'polite' : undefined}
              onPointerDown={held ? hold : undefined}
              onPointerMove={held ? move : undefined}
              onPointerUp={held ? drop : undefined}
              onPointerCancel={held ? drop : undefined}
              onClick={held ? click : undefined}
            >
              <div className="minggu-paper">
                <SheetWords n={n} />
              </div>
            </div>
          );
        })}
        <span className="minggu-binding" aria-hidden="true" />
        {calendar.days.map(({ picture }, day) =>
          day === today || day === tomorrow ? (
            <div
              key={picture}
              className="minggu-dish"
              data-dish={picture}
              data-shown={day === today ? '' : undefined}
            >
              <Picture name={picture} alt="" sizes={['35vw', '56vw']} className="" />
            </div>
          ) : null,
        )}
      </div>
      <button
        type="button"
        className="minggu-button minggu-tear"
        data-tone="cherry"
        onClick={() => setTop((n) => n + 1)}
      >
        <Label>{calendar.tear}</Label>
      </button>
      <ul className="minggu-days" data-enter="days">
        {calendar.days.map(({ day, name }, i) => (
          <li key={day} aria-current={i === today ? 'date' : undefined}>
            <span className="minggu-name">
              {i === 6 ? (
                day
              ) : (
                <>
                  <s>
                    {day}
                    <Strike />
                  </s>{' '}
                  <span className="minggu-hand">
                    <span className="minggu-written">{calendar.sunday}</span>
                  </span>
                </>
              )}
            </span>
            <span className="minggu-what">{name}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
