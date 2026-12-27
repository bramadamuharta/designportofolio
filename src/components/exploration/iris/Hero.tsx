import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { animate, type AnimationPlaybackControls } from 'motion/react';
import { iris, type Key, type Show } from '@/content/explorations/iris';
import { ease } from '@/lib/motion';
import { gear, go, hold, open, rest, settle, type Road, type Way } from '../redline/road';
import { feel, STILL } from '../redline/swipe';
import { casting, pictures, thumb } from './pictures';
import { casts, coin, hole, letter, near, tick, words } from './turn';

const { shows } = iris;

/** One turn from show to show, and the first world opening out of the dark, s. */
const TURN = 1.7;
const ARRIVE = 1.9;
/** How much of the screen's width a finger goes for a whole turn. */
const REACH = 0.72;
/** A press that moves less than this is not a pull, px. */
const NUDGE = 6;
/** Left alone, the coin once shows that it turns: when, ms, and how far. */
const HINT = { after: 2600, far: 0.13 };
/** How the round things live at rest: degrees a second, and frames a second. */
const LIFE: Record<Show['key'], readonly [turn: number, frames: number]> = {
  tide: [0.6, 12],
  side: [36, 30],
  hour: [1.4, 12],
  broth: [2.4, 15],
  never: [0, 30],
};
/** How far each layer gives with the mouse, in units of the Figma frame. */
const GIVE = { world: -7, coin: -3, cast: 11 };

const clamp = (value: number, most: number) => Math.min(most, Math.max(-most, value));
const put = (element: HTMLElement, transform: string) => {
  element.style.transform = transform;
};
const see = (element: HTMLElement, seen: boolean) => {
  element.style.visibility = seen ? 'visible' : 'hidden';
  return seen;
};

/**
 * Five shows, one screen. One number moves all of it: `pos`, the place on an endless line of
 * shows (road.ts, shared with Redline). `draw` writes the transforms from it itself (turn.ts
 * has the numbers); React only hears of it when another show is the nearer one.
 */
export function Hero({
  moving,
  ready,
  list,
  onList,
}: {
  moving: boolean;
  ready: boolean;
  /** What is on the visitor's list, kept by the page. */
  list: ReadonlySet<Key>;
  onList: (key: Key) => void;
}) {
  const [show, setShow] = useState(0);
  const stage = useRef<HTMLElement>(null);
  const live = useRef({
    road: open(0) as Road,
    pos: 0,
    speed: 0,
    time: 0,
    /** From the dark into the first world, 0 to 1. */
    enter: moving ? 0 : 1,
    /** Where the mouse is and where the layers are on their way to it, -1 to 1. */
    mouse: { x: 0, y: 0 },
    give: { x: 0, y: 0 },
    spin: shows.map(() => 0),
    frame: 0,
    busy: false,
    touched: false,
    /** Whether any of it is on the screen. */
    seen: true,
  });
  const drive = useRef<AnimationPlaybackControls>(undefined);

  const draw = useCallback(() => {
    const root = stage.current;
    if (!root) return;
    const now = live.current;
    const all = (name: string, within: Element = root) => [
      ...within.querySelectorAll<HTMLElement>(`[data-iris~="${name}"]`),
    ];
    const wide = root.clientWidth;
    const tall = root.clientHeight;
    const disc = all('coin')[0]!;
    const radius = disc.offsetWidth / 2;
    const x = disc.offsetLeft + radius;
    const y = disc.offsetTop + radius;
    const full = Math.hypot(Math.max(x, wide - x), Math.max(y, tall - y)) * 1.02;
    const unit = radius / 360;

    const low = Math.floor(now.pos);
    const entering = now.enter < 1;
    const t = entering ? 0.5 + now.enter / 2 : now.pos - low;
    const from = entering ? -1 : now.road.cars[low]!;
    const to = entering ? now.road.cars[low]! : t > 0 ? now.road.cars[low + 1]! : -1;
    const give = (depth: number) => [now.give.x * depth * unit, now.give.y * depth * unit * 0.6];

    const zoom = near(t);
    const [worldX, worldY] = give(GIVE.world);
    all('world').forEach((world, i) => {
      if (!see(world, i === from || i === to)) return;
      const size = i === to ? hole(t, radius, full) / full : 1;
      world.style.width = world.style.height = `${full * 2}px`;
      world.style.borderRadius = i === to ? '50%' : '0';
      world.style.zIndex = i === to ? '1' : '0';
      put(world, `translate(${x - full}px, ${y - full}px) scale(${size})`);
      const still = world.firstElementChild as HTMLElement;
      Object.assign(still.style, {
        left: `${full - x}px`,
        top: `${full - y}px`,
        width: `${wide}px`,
        height: `${tall}px`,
        transformOrigin: `${x}px ${y}px`,
      });
      const scale = (i === to ? zoom.coming : zoom.leaving) / size;
      put(still, `translate(${worldX! / size}px, ${worldY! / size}px) scale(${scale})`);
    });

    // The coin, its edge behind it, and the light going off it as it turns.
    const { back, angle, dark } = coin(t);
    const seen = back ? to : from;
    const [coinX, coinY] = give(GIVE.coin);
    const lifted = `translate(${coinX}px, ${coinY}px) perspective(${radius * 5}px)`;
    const swell = 1 + 0.06 * dark;
    put(disc, `${lifted} scale(${swell}) rotateY(${angle}deg)`);
    const edge = all('edge')[0]!;
    if (see(edge, dark > 0.001))
      put(edge, `${lifted} scale(${swell}) rotateY(${angle}deg) translateZ(${-18 * unit}px)`);
    edge.dataset.show = shows[seen]?.key ?? '';
    all('dim')[0]!.style.opacity = String(dark * 0.55);
    all('face').forEach((face, i) => {
      if (!see(face, i === seen)) return;
      put(face.firstElementChild as HTMLElement, `rotate(${now.spin[i]}deg)`);
      const hand = all('hand', face)[0];
      if (hand) put(hand, `rotate(${60 + tick(now.spin[i]!)}deg)`);
    });

    const apart = casts(t);
    const half = all('cast')[0]!.offsetHeight * 0.41;
    const [castX, castY] = give(GIVE.cast);
    all('cast').forEach((cast, i) => {
      if (!see(cast, i === from || i === to)) return;
      const off = i === to ? apart.coming * (wide - x + half) : apart.leaving * (x + half);
      put(cast, `translate(${off + castX!}px, ${castY! + Math.abs(castY!) * 0.2}px)`);
      cast.style.zIndex = i === to ? '1' : '0';
    });
    all('foot').forEach((foot, i) => {
      foot.style.opacity = String(i === to ? t : i === from ? 1 : 0);
      foot.style.zIndex = i === to ? '1' : '0';
    });

    all('title').forEach((title, i) => {
      if (!see(title, i === from || i === to)) return;
      const letters = all('letter', title);
      letters.forEach((one, k) => {
        const facing = letter(t, k, letters.length, i === to);
        one.style.opacity = facing > 0.01 ? '1' : '0';
        const turned = (i === to ? 1 : -1) * (1 - facing) * 90;
        put(one, turned ? `perspective(${radius * 2}px) rotateY(${turned}deg)` : 'none');
      });
    });
    all('info').forEach((info, i) => {
      if (!see(info, i === from || i === to)) return;
      const read = words(t, i === to);
      info.style.opacity = String(read);
      put(info, `translateX(${(i === to ? 1 : -1) * (1 - read) * 34 * unit}px)`);
    });
  }, []);

  /**
   * One loop for all of it: every frame while something turns or follows the mouse, a few a
   * second for the round thing at rest, none in a window behind another.
   */
  const wake = useCallback(() => {
    const now = live.current;
    if (now.frame) return;
    let drawn = performance.now();
    const next = (time: number) => {
      now.frame = 0;
      const { mouse, give } = now;
      const follows = Math.abs(mouse.x - give.x) > 0.004 || Math.abs(mouse.y - give.y) > 0.004;
      const [turn, frames] = LIFE[shows[now.road.cars[Math.round(now.pos)]!]!.key];
      const awake = document.hasFocus() && moving && now.seen;
      if (now.busy || follows || time - drawn > 1000 / frames - 4) {
        const gone = Math.min(0.1, (time - drawn) / 1000);
        const easing = 1 - Math.exp(-gone * 7);
        give.x += (mouse.x - give.x) * easing;
        give.y += (mouse.y - give.y) * easing;
        if (awake)
          now.spin = now.spin.map((spin, i) =>
            i === now.road.cars[Math.round(now.pos)] ? spin + gone * (turn || 1) : spin,
          );
        draw();
        drawn = time;
      }
      if (now.busy || follows || awake) now.frame = requestAnimationFrame(next);
    };
    now.frame = requestAnimationFrame(next);
  }, [draw, moving]);

  const move = useCallback(
    (pos: number) => {
      const now = live.current;
      const time = performance.now();
      const gone = Math.min(0.1, (time - now.time) / 1000);
      if (gone > 0.001) {
        now.speed += ((pos - now.pos) / gone - now.speed) * 0.5;
        now.time = time;
      }
      now.pos = pos;
      now.busy = true;
      setShow(now.road.cars[Math.round(pos)]!);
      wake();
    },
    [wake],
  );

  const stand = useCallback(() => {
    const now = live.current;
    now.road = rest(now.road);
    Object.assign(now, { pos: now.road.at, speed: 0, busy: false });
    setShow(now.road.cars[now.road.at]!);
    draw();
    wake();
    // The two on either side are ready to be seen before they are asked for.
    for (const way of [-1, 1])
      stage.current
        ?.querySelectorAll<HTMLImageElement>(`img[data-of="${now.road.cars[now.road.at + way]}"]`)
        .forEach((img) => void img.decode().catch(() => {}));
  }, [draw, wake]);

  const turnTo = useCallback(
    (next: Road) => {
      const now = live.current;
      const rolling = Math.abs(now.speed) > 0.05 || now.pos !== Math.round(now.pos);
      drive.current?.stop();
      now.touched = true;
      now.enter = 1;
      now.road = next;
      if (!moving) return stand();
      if (now.pos === next.at) return stand();
      if (!rolling) now.time = performance.now();
      drive.current = animate(now.pos, next.at, {
        ...(rolling
          ? { type: 'spring', bounce: 0, visualDuration: 0.75, velocity: now.speed }
          : { duration: TURN, ease: ease.flight }),
        onUpdate: move,
        onComplete: stand,
      });
    },
    [move, moving, stand],
  );
  const step = useCallback(
    (way: Way) => turnTo(go(live.current.road, way, live.current.pos)),
    [turnTo],
  );
  const pick = (to: number) => turnTo(gear(live.current.road, to, live.current.pos));

  useEffect(() => {
    const now = live.current;
    draw();
    const sizes = new ResizeObserver(draw);
    sizes.observe(stage.current!);
    const view = new IntersectionObserver(([entry]) => {
      now.seen = entry!.isIntersecting;
      if (now.seen) wake();
    });
    view.observe(stage.current!);
    const back = () => wake();
    window.addEventListener('focus', back);
    return () => {
      sizes.disconnect();
      view.disconnect();
      window.removeEventListener('focus', back);
      drive.current?.stop();
      cancelAnimationFrame(now.frame);
      now.frame = 0;
    };
  }, [draw, wake]);

  // The first world opens out of the dark; left alone, the coin then shows that it turns.
  useEffect(() => {
    if (!ready) return;
    const now = live.current;
    if (!moving) {
      stand();
      return;
    }
    let hint: ReturnType<typeof setTimeout>;
    const arrival = animate(now.enter, 1, {
      delay: 0.25,
      duration: ARRIVE,
      ease: ease.flight,
      onUpdate: (enter: number) => {
        if (now.touched) return;
        Object.assign(now, { enter, busy: true });
        wake();
      },
      onComplete: () => {
        if (now.touched) return;
        now.enter = 1;
        stand();
        hint = setTimeout(() => {
          if (now.touched || !document.hasFocus()) return;
          drive.current = animate(0, [0, HINT.far, 0], {
            duration: 1.8,
            times: [0, 0.5, 1],
            ease: ease.sine,
            onUpdate: move,
            onComplete: stand,
          });
        }, HINT.after);
      },
    });
    return () => {
      clearTimeout(hint);
      arrival.stop();
    };
  }, [move, moving, ready, stand, wake]);

  // The arrow keys, two fingers sideways on a trackpad, and the mouse the layers give to.
  useEffect(() => {
    const root = stage.current!;
    const press = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
      // Further down the page the arrows belong to what is there.
      if (root.getBoundingClientRect().bottom < root.clientHeight / 2) return;
      if (event.key === 'ArrowRight') step(1);
      else if (event.key === 'ArrowLeft') step(-1);
    };
    let swipe = STILL;
    const wheel = (event: WheelEvent) => {
      const { deltaX, deltaY, deltaMode, timeStamp, ctrlKey } = event;
      if (ctrlKey || Math.abs(deltaX) <= Math.abs(deltaY)) return;
      event.preventDefault();
      swipe = feel(swipe, deltaX * (deltaMode ? 30 : 1), timeStamp);
      if (swipe.way) step(swipe.way);
    };
    const follow = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !moving) return;
      live.current.mouse = {
        x: (event.clientX / root.clientWidth) * 2 - 1,
        y: (event.clientY / root.clientHeight) * 2 - 1,
      };
      wake();
    };
    window.addEventListener('keydown', press);
    root.addEventListener('wheel', wheel, { passive: false });
    root.addEventListener('pointermove', follow);
    return () => {
      window.removeEventListener('keydown', press);
      root.removeEventListener('wheel', wheel);
      root.removeEventListener('pointermove', follow);
    };
  }, [moving, step, wake]);

  // Turned by hand, with a finger or the mouse, and let go.
  useEffect(() => {
    const root = stage.current!;
    let pull: { id: number; x: number; from: number; on: boolean } | undefined;
    let quiet: ReturnType<typeof setTimeout>;
    const down = (event: PointerEvent) => {
      if (event.button || pull || (event.target as Element).closest('a, button')) return;
      pull = { id: event.pointerId, x: event.clientX, from: live.current.pos, on: false };
    };
    const drag = (event: PointerEvent) => {
      if (event.pointerId !== pull?.id) return;
      const far = event.clientX - pull.x;
      const now = live.current;
      if (!pull.on) {
        if (Math.abs(far) < NUDGE) return;
        drive.current?.stop();
        root.setPointerCapture(pull.id);
        root.dataset.held = '';
        Object.assign(pull, { on: true, x: event.clientX, from: now.pos });
        Object.assign(now, { speed: 0, time: performance.now(), touched: true, enter: 1 });
        now.road = hold(now.road, now.pos);
        return;
      }
      const { at } = now.road;
      move(at + clamp(pull.from - far / (root.clientWidth * REACH) - at, 1));
      clearTimeout(quiet);
      quiet = setTimeout(() => (now.speed = 0), 90);
    };
    const up = (event: PointerEvent) => {
      if (event.pointerId !== pull?.id) return;
      const { on } = pull;
      pull = undefined;
      clearTimeout(quiet);
      if (!on) return;
      delete root.dataset.held;
      const now = live.current;
      const speed = event.type === 'pointercancel' ? 0 : now.speed;
      turnTo({ ...now.road, at: settle(now.pos, speed, now.road.at) });
    };
    root.addEventListener('pointerdown', down);
    root.addEventListener('pointermove', drag);
    root.addEventListener('pointerup', up);
    root.addEventListener('pointercancel', up);
    return () => {
      clearTimeout(quiet);
      root.removeEventListener('pointerdown', down);
      root.removeEventListener('pointermove', drag);
      root.removeEventListener('pointerup', up);
      root.removeEventListener('pointercancel', up);
    };
  }, [move, turnTo]);

  const { key: shown } = shows[show]!;
  const listed = list.has(shown);
  const title = ({ title: [one, two] }: Show) => `${one} ${two}`;
  return (
    <section
      ref={stage}
      id="top"
      className="iris-hero"
      aria-label={iris.hero}
      data-show={shows[show]!.key}
      data-ready={ready ? '' : undefined}
    >
      <div className="iris-worlds">
        {shows.map(({ key }, i) => (
          <div key={key} className="iris-world" data-iris="world" data-show={key}>
            <div className="iris-still">
              <img
                src={pictures('world', key).split(' ')[0]}
                srcSet={pictures('world', key)}
                sizes="(max-aspect-ratio: 1) 170vh, 110vw"
                width={1536}
                height={1024}
                alt=""
                draggable={false}
                data-of={i}
              />
            </div>
          </div>
        ))}
      </div>
      <span className="iris-round iris-edge" data-iris="edge" />
      <div className="iris-round" data-iris="coin">
        {shows.map(({ key }, i) => (
          <div key={key} className="iris-face" data-iris="face">
            <img
              src={pictures('disc', key).split(' ')[0]}
              srcSet={pictures('disc', key)}
              sizes="(max-aspect-ratio: 1) 110vw, 50vw"
              width={1000}
              height={1000}
              alt=""
              draggable={false}
              data-of={i}
            />
            {key === 'never' && (
              <>
                <span className="iris-hand" data-hour="" />
                <span className="iris-hand" data-iris="hand" />
              </>
            )}
          </div>
        ))}
        <span className="iris-dim" data-iris="dim" />
      </div>
      <div className="iris-casts">
        {shows.map(({ key, alt }, i) => (
          <img
            key={key}
            className="iris-cast"
            data-iris="cast"
            data-show={key}
            src={pictures('cast', key).split(' ')[0]}
            srcSet={pictures('cast', key)}
            sizes="(max-aspect-ratio: 1) 90vw, 45vw"
            width={casting[key][0]}
            height={casting[key][1]}
            alt={i === show ? alt : ''}
            draggable={false}
            data-of={i}
          />
        ))}
      </div>
      {shows.map(({ key }) => (
        <span key={key} className="iris-foot" data-iris="foot" data-show={key} />
      ))}

      <header className="iris-bar">
        <h1 className="sr-only">{iris.heading}</h1>
        <Link to="/exploration" className="iris-mark" aria-label={iris.toExploration}>
          <span />
          {iris.name}
        </Link>
        <nav aria-label={iris.menu}>
          {iris.nav.map(({ name, to }, i) => (
            <a key={name} href={`#${to}`} aria-current={i ? undefined : 'page'}>
              {name}
            </a>
          ))}
          <a href="#wall">{iris.list(list.size)}</a>
        </nav>
        <a href="#wall">{iris.search}</a>
      </header>

      <div className="iris-words">
        <div className="iris-stack iris-titles">
          {shows.map((one, i) => (
            <h2 key={one.key} data-iris="title" data-show={one.key} aria-hidden={i !== show}>
              <span className="sr-only">{title(one)}</span>
              {one.title.map((line) => (
                <span key={line} className="iris-line" aria-hidden>
                  {[...line].map((sign, k) =>
                    sign === ' ' ? (
                      ' '
                    ) : (
                      <span key={k} data-iris="letter">
                        {sign}
                      </span>
                    ),
                  )}
                </span>
              ))}
            </h2>
          ))}
        </div>
        <div className="iris-stack">
          {shows.map((one, i) => (
            <div key={one.key} data-iris="info" data-show={one.key} aria-hidden={i !== show}>
              <p className="iris-meta">{one.meta}</p>
              <p className="iris-story">{one.story}</p>
            </div>
          ))}
        </div>
        <div className="iris-actions">
          <a href="#episodes" className="iris-button" data-first="">
            {iris.watch}
          </a>
          <button
            type="button"
            className="iris-button"
            aria-pressed={listed}
            onClick={() => onList(shown)}
          >
            {listed ? iris.added : iris.add}
          </button>
        </div>
      </div>

      <div className="iris-picks" role="group" aria-label={iris.pick}>
        {shows.map((one, i) => (
          <button
            key={one.key}
            type="button"
            aria-label={title(one)}
            aria-pressed={i === show}
            onClick={() => pick(i)}
          >
            <img src={thumb(one.key)} width={168} height={168} alt="" draggable={false} />
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {iris.said(title(shows[show]!), show + 1)}
      </p>
    </section>
  );
}
