import { useCallback, useEffect, useRef, useState } from 'react';
import { iris, type Key } from '@/content/explorations/iris';
import { handFor, insideAt, LARGER, nearest, wallAt, type Pair } from './lens';
import { Lettering, useFirstSeen } from './parts';
import { first, poster } from './pictures';

const { title, label, rows, films, first: start } = iris.wall;
const places = rows.flatMap((row, down) => row.map((key, across) => ({ key, down, across })));
const START = places.findIndex(({ key }) => key === start);
/** How quickly the loupe comes to the hand, a second, and how slowly to a poster. */
const QUICK = 11;
const SLOW = 4.2;

function Posters({
  children,
}: {
  children: (place: (typeof places)[number], i: number) => React.ReactNode;
}) {
  return places.map((place, i) => (
    <div
      key={i}
      className="iris-place"
      style={
        {
          '--across': place.across,
          '--down': place.down,
          '--odd': place.down % 2,
        } as React.CSSProperties
      }
    >
      {children(place, i)}
    </div>
  ));
}

const picture = (key: Key) => (
  <img
    src={first(poster(key))}
    srcSet={poster(key)}
    sizes="(max-width: 64rem) 45vw, 25vw"
    width={720}
    height={1080}
    alt=""
    loading="lazy"
    draggable={false}
  />
);

/** Every poster in the dark, and a loupe that lights and enlarges what it is held over. */
export function Wall({
  moving,
  list,
  onList,
}: {
  moving: boolean;
  list: ReadonlySet<Key>;
  onList: (key: Key) => void;
}) {
  const [under, setUnder] = useState(START);
  const frame = useRef<HTMLDivElement>(null);
  const live = useRef({
    hand: [0, 0] as Pair,
    to: [0, 0] as Pair,
    pace: SLOW,
    /** Whether someone has pointed at it, and the poster last chosen by key or tap. */
    touched: false,
    asked: START,
    frame: 0,
    centres: [] as Pair[],
  });

  const sizes = useCallback(() => {
    const root = frame.current!;
    const wall = root.querySelector<HTMLElement>('.iris-posters')!;
    const loupe = root.querySelector<HTMLElement>('.iris-loupe')!;
    return {
      root,
      wall,
      loupe,
      seen: [root.clientWidth, root.clientHeight] as Pair,
      whole: [wall.offsetWidth, wall.offsetHeight] as Pair,
    };
  }, []);

  const draw = useCallback(() => {
    const { wall, loupe, seen, whole } = sizes();
    const { hand, centres } = live.current;
    const r = loupe.offsetWidth / 2;
    const [x, y] = wallAt(hand, seen, whole);
    const [inX, inY] = insideAt(hand, seen, whole, r);
    wall.style.transform = `translate(${x}px, ${y}px)`;
    loupe.style.transform = `translate(${hand[0] - r}px, ${hand[1] - r}px)`;
    loupe.querySelector<HTMLElement>('.iris-posters')!.style.transform =
      `translate(${inX}px, ${inY}px) scale(${LARGER})`;
    // Its label stays on the page when half of the loupe does not.
    const tag = loupe.querySelector<HTMLElement>('.iris-tag')!;
    const room = tag.offsetWidth / 2 + 12;
    tag.style.left = `${r + Math.min(Math.max(hand[0], room), Math.max(room, seen[0] - room)) - hand[0]}px`;
    setUnder(nearest([hand[0] - x, hand[1] - y], centres));
  }, [sizes]);

  /** Runs only while the loupe is on its way. */
  const wake = useCallback(() => {
    const now = live.current;
    if (now.frame) return;
    let before = performance.now();
    const next = (time: number) => {
      const gone = Math.min(0.05, (time - before) / 1000);
      before = time;
      const part = moving ? 1 - Math.exp(-gone * now.pace) : 1;
      const [x, y] = [now.to[0] - now.hand[0], now.to[1] - now.hand[1]];
      const there = Math.hypot(x, y) < 0.4;
      now.hand = there ? now.to : [now.hand[0] + x * part, now.hand[1] + y * part];
      draw();
      now.frame = there ? 0 : requestAnimationFrame(next);
    };
    now.frame = requestAnimationFrame(next);
  }, [draw, moving]);

  const goTo = useCallback(
    (i: number) => {
      const { seen, whole } = sizes();
      const now = live.current;
      now.asked = i;
      now.touched = true;
      now.to = handFor(now.centres[i]!, seen, whole);
      now.pace = SLOW;
      wake();
    },
    [sizes, wake],
  );

  // At its first poster from the start, or coming to it from the side once it is seen.
  useEffect(() => {
    const now = live.current;
    const measure = () => {
      const { root, seen, whole } = sizes();
      now.centres = [...root.querySelectorAll<HTMLElement>(':scope > .iris-posters > *')].map(
        (one) => [one.offsetLeft + one.offsetWidth / 2, one.offsetTop + one.offsetHeight / 2],
      );
      now.to = handFor(now.centres[now.asked]!, seen, whole);
      now.hand = now.touched || !moving ? now.to : [-seen[0] * 0.2, now.to[1] * 0.5];
      draw();
    };
    const resized = new ResizeObserver(measure);
    resized.observe(frame.current!);
    return () => {
      resized.disconnect();
      cancelAnimationFrame(now.frame);
      now.frame = 0;
    };
  }, [draw, moving, sizes]);
  const arrive = useCallback(() => {
    if (live.current.touched) return;
    goTo(START);
  }, [goTo]);
  useFirstSeen(frame, arrive);

  // The mouse is followed over the wall; a finger leads it, and still scrolls the page.
  useEffect(() => {
    const root = frame.current!;
    const point = ({ clientX, clientY, pointerType }: PointerEvent) => {
      const { left, top, width, height } = root.getBoundingClientRect();
      const at: Pair = [clientX - left, clientY - top];
      if (at[0] < 0 || at[1] < 0 || at[0] > width || at[1] > height) return;
      if (pointerType === 'touch' && !root.contains(document.elementFromPoint(clientX, clientY)))
        return;
      Object.assign(live.current, { to: at, pace: QUICK, touched: true });
      wake();
    };
    window.addEventListener('pointermove', point);
    return () => window.removeEventListener('pointermove', point);
  }, [wake]);

  const { key } = places[under]!;
  const press = (i: number, byKey: boolean) => {
    // A finger first brings the loupe; on what is under it already, a press is a choice.
    if (byKey || i === under) onList(places[i]!.key);
    else goTo(i);
  };
  return (
    <section id="wall" className="iris-part iris-choose">
      <h2 className="iris-title" data-enter="">
        {title.map((line) => (
          <span key={line}>{line} </span>
        ))}
      </h2>
      <div className="iris-under" key={key}>
        <h3>
          <Lettering of={key}>{films[key].title}</Lettering>
        </h3>
        <p className="iris-line-of">{films[key].line}</p>
      </div>
      <div ref={frame} className="iris-wall" role="group" aria-label={label}>
        <div className="iris-posters">
          <Posters>
            {(place, i) => (
              <button
                type="button"
                aria-label={films[place.key].title}
                aria-pressed={list.has(place.key)}
                onFocus={(event) => {
                  if (!event.currentTarget.matches(':focus-visible')) return;
                  frame.current!.scrollTo(0, 0);
                  goTo(i);
                }}
                onClick={(event) => press(i, event.detail === 0)}
              >
                {picture(place.key)}
              </button>
            )}
          </Posters>
        </div>
        <div className="iris-loupe" aria-hidden>
          <div className="iris-glass">
            <div className="iris-posters">
              <Posters>{(place) => picture(place.key)}</Posters>
            </div>
          </div>
          <span className="iris-tag" data-on={list.has(key) || undefined}>
            {list.has(key) ? iris.added : iris.add}
          </span>
        </div>
      </div>
    </section>
  );
}
