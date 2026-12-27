import { useCallback, useEffect, useRef, useState } from 'react';
import { animate, type AnimationPlaybackControls } from 'motion/react';
import { iris, type Key } from '@/content/explorations/iris';
import { ease } from '@/lib/motion';
import { hang, shade } from './moon';
import { useFirstSeen, Watch } from './parts';
import { first, still, thumb } from './pictures';
import { porthole, reach } from './porthole';

const { title, pick, list: episodes } = iris.episodes;
const START = 2;

/** Six episodes under six moons: the one pressed opens, and the next night is inside it. */
export function Moons({
  moving,
  list,
  onList,
}: {
  moving: boolean;
  list: ReadonlySet<Key>;
  onList: (key: Key) => void;
}) {
  const [episode, setEpisode] = useState(START);
  const [playing, setPlaying] = useState(false);
  const root = useRef<HTMLElement>(null);
  const live = useRef({ top: START, height: 1 });
  const runs = useRef(new Map<number, AnimationPlaybackControls>());

  const windows = () => [...root.current!.querySelectorAll<HTMLElement>('.iris-night')];
  /** Night `i` open by `t`, 0 a moon to 1 the whole picture. */
  const open = useCallback((i: number, t: number) => {
    const section = root.current;
    if (!section) return;
    const moon = section.querySelectorAll<HTMLElement>('.iris-moon svg')[i]!;
    const [box, disc] = [section.getBoundingClientRect(), moon.getBoundingClientRect()];
    const at = [
      disc.left - box.left + disc.width / 2,
      disc.top - box.top + disc.height / 2,
    ] as const;
    const size = [section.clientWidth, section.clientHeight] as const;
    const small = disc.width / 2;
    porthole(windows()[i]!, at, small + (reach(at, size) - small) * t, size);
  }, []);

  const choose = (i: number) => {
    setEpisode(i);
    setPlaying(false);
    const night = windows()[i]!;
    if (live.current.top === i) return;
    live.current.top = i;
    runs.current.get(i)?.stop();
    night.style.zIndex = String(++live.current.height);
    const done = () => {
      open(i, 1);
      if (live.current.top !== i) return;
      windows().forEach((one, k) => (one.style.visibility = k === i ? 'visible' : 'hidden'));
    };
    if (!moving) {
      night.style.visibility = 'visible';
      return done();
    }
    void night
      .querySelector('img')!
      .decode()
      .catch(() => {})
      .then(() => {
        if (live.current.top !== i) return;
        open(i, 0);
        night.style.visibility = 'visible';
        runs.current.set(
          i,
          animate(0, 1, {
            duration: 1.25,
            ease: ease.flight,
            onUpdate: (t) => open(i, t),
            onComplete: done,
          }),
        );
      });
  };

  useEffect(() => {
    const all = runs.current;
    const fit = () => open(live.current.top, 1);
    const sizes = new ResizeObserver(fit);
    sizes.observe(root.current!);
    return () => {
      sizes.disconnect();
      all.forEach((run) => run.stop());
    };
  }, [open]);

  // The moons come out new, and fill one after another.
  const fill = useCallback(() => {
    if (!moving) return;
    const darks = root.current!.querySelectorAll('.iris-moon path');
    runs.current.set(
      -1,
      animate(0, 1, {
        duration: 1.8,
        ease: ease.quint,
        onUpdate: (t) =>
          darks.forEach((dark, i) => {
            const mine = Math.min(1, Math.max(0, t * 1.6 - i * 0.12));
            dark.setAttribute('d', shade(episodes[i]!.lit * mine, 50));
          }),
      }),
    );
  }, [moving]);
  useFirstSeen(root, fill);

  const chosen = episodes[episode]!;
  const listed = list.has('tide');
  return (
    <section
      ref={root}
      id="episodes"
      className="iris-part iris-episodes"
      data-show="tide"
      data-playing={playing || undefined}
    >
      <div className="iris-nights">
        {episodes.map(({ name, alt }, i) => (
          <div
            key={name}
            className="iris-night"
            style={{ visibility: i === START ? 'visible' : 'hidden', zIndex: i === START ? 1 : 0 }}
          >
            <div>
              <img
                src={first(still(i + 1))}
                srcSet={still(i + 1)}
                sizes="(max-width: 64rem) 220vw, 100vw"
                width={1536}
                height={864}
                alt={i === episode ? alt : ''}
                loading="lazy"
                draggable={false}
              />
            </div>
          </div>
        ))}
        <span className="iris-dusk" />
      </div>
      <h2 className="iris-title" data-enter="">
        {title}
      </h2>
      <div className="iris-moons" role="radiogroup" aria-label={pick}>
        {episodes.map(({ name, lit }, i) => (
          <label
            key={name}
            className="iris-moon"
            style={{ '--i': i, '--low': hang(i) } as React.CSSProperties}
          >
            <input
              type="radio"
              name="iris-episode"
              className="sr-only"
              checked={i === episode}
              onChange={() => choose(i)}
            />
            <svg viewBox="-50 -50 100 100" aria-hidden>
              <image href={thumb('tide')} x="-50" y="-50" width="100" height="100" />
              <path d={shade(lit, 50)} />
            </svg>
            <span>{name}</span>
          </label>
        ))}
      </div>
      <div className="iris-told">
        <div key={chosen.name} className="iris-fresh" aria-live="polite">
          <h3>{chosen.name}</h3>
          <p className="iris-line-of">{chosen.line}</p>
        </div>
        <div className="iris-actions">
          <Watch label={chosen.watch} playing={playing} onPlay={setPlaying} />
          <button
            type="button"
            className="iris-button"
            aria-pressed={listed}
            onClick={() => onList('tide')}
          >
            {listed ? iris.added : iris.add}
          </button>
        </div>
      </div>
    </section>
  );
}
