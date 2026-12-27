import { useCallback, useEffect, useRef, useState } from 'react';
import { animate, type AnimationPlaybackControls } from 'motion/react';
import { iris } from '@/content/explorations/iris';
import { ease } from '@/lib/motion';
import { Lettering, useFirstSeen, Watch } from './parts';
import { film, first } from './pictures';
import { exposed, from, LAST, lightsOut, STEP, stopAt, turned, within } from './dial';

const { stops, title, pick, out, watch, also } = iris.tonight;
/** Where the ring stands when the page is opened: a film's worth of time. */
const START = 2;

/** Strokes round the middle of a 880-wide square, one path for all of them. */
const strokes = (count: number, inner: number, outer: number, every = 1, skip = 0) =>
  Array.from({ length: count }, (_, i) => i)
    .filter((i) => i % every === 0 && !(skip && i % skip === 0))
    .map((i) => {
      const at = (i / count) * 2 * Math.PI;
      const point = (r: number) =>
        `${(r * Math.cos(at)).toFixed(1)} ${(r * Math.sin(at)).toFixed(1)}`;
      return `M${point(inner)}L${point(outer)}`;
    })
    .join('');
const GRIP = strokes(144, 424, 437);
const MARKS = strokes(80, 311, 319);

/** The ring of a camera's lens with the evening on it: turned, it finds what fits. */
export function Ring({ moving }: { moving: boolean }) {
  const [stop, setStop] = useState(START);
  const [playing, setPlaying] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const lens = useRef<HTMLDivElement>(null);
  const live = useRef({ pos: START, speed: 0, time: 0, dragged: false });
  const drive = useRef<AnimationPlaybackControls>(undefined);

  const draw = useCallback((pos: number) => {
    const root = lens.current;
    if (!root) return;
    const at = within(pos);
    root.querySelector<HTMLElement>('.iris-barrel')!.style.transform = `rotate(${from(0, at)}deg)`;
    root.querySelectorAll<HTMLElement>('.iris-film').forEach((picture, i) => {
      const seen = exposed(at - i);
      picture.style.visibility = seen ? 'visible' : 'hidden';
      picture.style.opacity = String(seen);
      picture.style.transform = `rotate(${from(i, at) * 0.16}deg) scale(${1 + 0.16 * Math.abs(at - i)})`;
    });
    live.current.pos = pos;
    setStop(Math.min(LAST, Math.max(0, Math.round(pos))));
  }, []);

  const turnTo = useCallback(
    (to: number) => {
      drive.current?.stop();
      const { pos, speed } = live.current;
      if (!moving) return draw(to);
      drive.current = animate(within(pos), to, {
        type: 'spring',
        bounce: 0.16,
        visualDuration: 0.6,
        velocity: speed,
        onUpdate: draw,
        onComplete: () => draw(to),
      });
      live.current.speed = 0;
    },
    [draw, moving],
  );

  const settleIn = useCallback(() => {
    if (!moving || live.current.dragged) return;
    drive.current = animate(0, START, { duration: 1.6, ease: ease.flight, onUpdate: draw });
  }, [draw, moving]);
  useFirstSeen(lens, settleIn);

  useEffect(() => {
    draw(START);
    const timer = setInterval(() => setNow(new Date()), 20_000);
    return () => {
      clearInterval(timer);
      drive.current?.stop();
    };
  }, [draw]);

  // Turned by hand, from anywhere on it.
  useEffect(() => {
    const root = lens.current!;
    let hand: { id: number; angle: number; far: number } | undefined;
    const angle = ({ clientX, clientY }: PointerEvent) => {
      const { left, top, width, height } = root.getBoundingClientRect();
      const [x, y] = [clientX - left - width / 2, clientY - top - height / 2];
      return (Math.atan2(y, x) * 180) / Math.PI;
    };
    const down = (event: PointerEvent) => {
      if (event.button || hand) return;
      hand = { id: event.pointerId, angle: angle(event), far: 0 };
      live.current.dragged = false;
    };
    const move = (event: PointerEvent) => {
      if (event.pointerId !== hand?.id) return;
      const by = turned(hand.angle, angle(event));
      hand.angle += by;
      hand.far += Math.abs(by);
      const state = live.current;
      if (!state.dragged) {
        if (hand.far < 2) return;
        drive.current?.stop();
        Object.assign(state, { dragged: true, speed: 0, time: performance.now() });
        root.setPointerCapture(hand.id);
        root.dataset.held = '';
      }
      const time = performance.now();
      const gone = Math.max(0.004, (time - state.time) / 1000);
      state.speed += (-by / STEP / gone - state.speed) * 0.4;
      state.time = time;
      draw(state.pos - by / STEP);
    };
    const up = (event: PointerEvent) => {
      if (event.pointerId !== hand?.id) return;
      hand = undefined;
      delete root.dataset.held;
      const state = live.current;
      if (!state.dragged) return;
      if (performance.now() - state.time > 90) state.speed = 0;
      turnTo(stopAt(state.pos, state.speed));
    };
    // The click a drag ends with chooses nothing.
    const click = (event: MouseEvent) => {
      if (live.current.dragged && event.detail) event.preventDefault();
    };
    root.addEventListener('pointerdown', down);
    root.addEventListener('pointermove', move);
    root.addEventListener('pointerup', up);
    root.addEventListener('pointercancel', up);
    root.addEventListener('click', click);
    return () => {
      root.removeEventListener('pointerdown', down);
      root.removeEventListener('pointermove', move);
      root.removeEventListener('pointerup', up);
      root.removeEventListener('pointercancel', up);
      root.removeEventListener('click', click);
    };
  }, [draw, turnTo]);

  const chosen = stops[stop]!;
  return (
    <section
      id="tonight"
      className="iris-part iris-tonight"
      data-stop={chosen.key}
      data-playing={playing || undefined}
    >
      <h2 className="iris-title" data-enter="">
        {title.map((line) => (
          <span key={line}>{line} </span>
        ))}
      </h2>
      <div ref={lens} className="iris-lens" role="radiogroup" aria-label={pick}>
        <div className="iris-inside">
          {stops.map(({ key, alt }, i) => (
            <div key={key} className="iris-film" aria-hidden={i !== stop}>
              <img
                src={first(film(key))}
                srcSet={film(key)}
                sizes="(max-width: 64rem) 78vw, 41vw"
                width={1000}
                height={1000}
                alt={i === stop ? alt : ''}
                loading="lazy"
                draggable={false}
              />
            </div>
          ))}
        </div>
        <div className="iris-barrel">
          <svg viewBox="-440 -440 880 880" aria-hidden>
            <path d={GRIP} data-grip="" />
            <path d={MARKS} />
            {stops.map(({ key }, i) => (
              <path key={key} d="M308 0H322" data-mark="" transform={`rotate(${i * STEP})`} />
            ))}
          </svg>
          {stops.map(({ time, key }, i) => (
            <label
              key={key}
              className="iris-stop"
              style={{ '--at': `${i * STEP}deg` } as React.CSSProperties}
            >
              <input
                type="radio"
                name="iris-stop"
                className="sr-only"
                checked={i === stop}
                onChange={() => {
                  setPlaying(false);
                  turnTo(i);
                }}
              />
              <span>{time}</span>
            </label>
          ))}
        </div>
      </div>
      <span className="iris-pointer" aria-hidden />
      <div className="iris-fits" key={chosen.key} aria-live="polite">
        <h3>
          <Lettering of={chosen.key}>{chosen.title}</Lettering>
        </h3>
        <p className="iris-line-of">{chosen.line}</p>
        <p className="iris-out">{out(lightsOut(now, chosen.minutes))}</p>
        <Watch label={watch} playing={playing} onPlay={setPlaying} />
        <p className="iris-also">
          <b>{also}</b>
          {chosen.also.map((one) => (
            <span key={one}>{one}</span>
          ))}
        </p>
      </div>
    </section>
  );
}
