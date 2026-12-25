import { useState, type CSSProperties } from 'react';
import { minggu } from '@/content/explorations/minggu';
import { panTo, stripsOf } from './light';
import { Lines, Picture } from './parts';

const { room } = minggu;
/** The picture is 1600 across; a phone shows 675 of it. */
const [PICTURE, PHONE] = [1600, 675];

/**
 * One long table in four lights. On a wide page the hours stand side by side, one room
 * across all four, and the one chosen opens to the whole of it. On a phone the view moves
 * along the table with the hour. Only transforms move: a strip is a window as wide as the
 * room, pushed to its place, with the picture pushed back by as much.
 */
export function Room() {
  const [hour, setHour] = useState<number | null>(null);
  const strips = stripsOf(room.hours.length, hour);
  const now = hour ?? 0;
  const choose = (i: number) => {
    const wide = window.matchMedia('(min-width: 64rem)').matches;
    setHour(wide && hour === i ? null : i);
  };
  const place = (i: number) =>
    ({
      '--wide': strips[i]!.from,
      '--share': strips[i]!.width,
      '--tall': i <= now ? 0 : 1,
      '--i': i,
    }) as CSSProperties;

  return (
    <section id="room" className="minggu-room-section" aria-labelledby="minggu-room">
      <div className="minggu-copy" data-enter="rise">
        <h2 id="minggu-room" className="minggu-title">
          <Lines of={room.title} />
        </h2>
        <p className="minggu-text">{room.text}</p>
      </div>
      <div
        className="minggu-hours"
        data-enter="day"
        data-hour={hour ?? 'none'}
        style={{ '--pan': panTo(room.hours[now]!.at, PHONE, PICTURE) } as CSSProperties}
      >
        {room.hours.map(({ time, picture, at }, i) => (
          <div key={time} className="minggu-light" style={place(i)}>
            <div className="minggu-view">
              <Picture
                name={picture}
                alt={i === 0 ? room.alt : ''}
                sizes={['112vw', '238vw']}
                className=""
              />
              {at === room.hours.at(-1)!.at ? (
                <Picture name="lamp" alt="" sizes={['36vw', '75vw']} />
              ) : null}
            </div>
          </div>
        ))}
        <div className="minggu-clock" role="group" aria-labelledby="minggu-room">
          {room.hours.map(({ time, lines }, i) => (
            <button
              key={time}
              type="button"
              aria-pressed={hour === i}
              data-narrow={hour !== null && hour !== i ? '' : undefined}
              style={place(i)}
              onClick={() => choose(i)}
            >
              <span className="minggu-title">{time}</span>{' '}
              <span className="minggu-what">
                <Lines of={lines} />
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
