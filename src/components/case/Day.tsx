import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { momentAt } from './moment';
import { Phone, type PhoneScene } from './Phone';

type Moment = {
  /** "5:52", as the clock on the phone says, or "Before the trip". */
  time: string;
  title: string;
  text: string;
  phone: PhoneScene;
};

/** Room for the words beside a phone held still (the same query as `.day` in index.css). */
const beside = window.matchMedia('(width >= 48rem) and (height >= 36rem)');
const onBeside = (change: () => void) => {
  beside.addEventListener('change', change);
  return () => beside.removeEventListener('change', change);
};

/**
 * A product told as one day of the person it is for (School Bus Tracker,
 * Brama 2026-12-23): the hours go by on the left while one phone stays in the
 * middle of the screen on the right, and the app on it goes on to whatever it
 * says at the hour being read. Without the room, each hour simply carries its
 * own phone under its words.
 */
export function Day({ moments }: { moments: Moment[] }) {
  const day = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(0);
  const wide = useSyncExternalStore(onBeside, () => beside.matches);

  useEffect(() => {
    const el = day.current;
    if (!el || !wide) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const phone = el.querySelector('.bb-device')!.getBoundingClientRect();
      const middles = [...el.querySelectorAll('.day-words')].map((words) => {
        const r = words.getBoundingClientRect();
        return r.top + r.height / 2;
      });
      setNow(momentAt(middles, phone.top + phone.height / 2));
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
  }, [wide]);

  const held = moments[now]!.phone;
  return (
    <div ref={day} className="day">
      <ol className="day-hours">
        {moments.map((moment) => (
          <li key={moment.title}>
            <div className="day-words">
              <h3>
                <span className="day-time">{moment.time}</span>{' '}
                <span className="day-title">{moment.title}</span>
              </h3>
              <p>{moment.text}</p>
            </div>
            {wide ? null : <Phone {...moment.phone} />}
          </li>
        ))}
      </ol>
      {wide ? (
        <div className="day-phone">
          <Phone {...held} />
        </div>
      ) : null}
    </div>
  );
}
