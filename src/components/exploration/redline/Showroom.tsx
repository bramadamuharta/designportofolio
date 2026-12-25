import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { animate, type AnimationPlaybackControls } from 'motion/react';
import { redline } from '@/content/explorations/redline';
import { ease } from '@/lib/motion';
import { Gears } from './Gears';
import { words } from './letters';
import { Car, Name, Room, Words } from './parts';
import { gear, go, hold, open, rest, settle, type Road, type Way } from './road';
import { edge, floorEdge, level, lights, line, raise, sign, spacing } from './show';
import { feel, STILL } from './swipe';

/** A drive from one car to the next, and the first one into the empty room, s. */
const DRIVE = 1.9;
const ARRIVE = 1.9;
/** How far off the first car starts, in slots: as far as any other that is still to come. */
const OUTSIDE = -1;
/** Where the wall meets the floor in the pictures of the rooms. */
const WALL = 0.53333;
/** How bright a room is before its lights come on. */
const DIM = 0.42;
/** A press that moves less than this is not a pull, px. */
const NUDGE = 6;

/** How far a car's name is up and its room lit (show.ts). */
type Show = { up: number; lit: number };
const DARK: Show = { up: 0, lit: 0 };

const clamp = (value: number, most: number) => Math.min(most, Math.max(-most, value));

/**
 * Five cars in five rooms, one at a time. One number moves all of it: `pos`, the place on
 * the road, in slots (road.ts). While it changes, `draw` writes the transforms itself; React
 * only hears of it when another car is the nearest, and when one stands.
 */
export function Showroom({ moving, ready }: { moving: boolean; ready: boolean }) {
  const [road, setRoad] = useState<Road>(() => open(0));
  const [near, setNear] = useState(0);
  const [parked, setParked] = useState(false);
  const stage = useRef<HTMLElement>(null);
  const live = useRef({
    road,
    pos: 0,
    enter: moving ? OUTSIDE : 0,
    speed: 0,
    pitch: 0,
    time: 0,
    shows: new Map<number, Show>(),
    frame: 0,
    drawn: 0,
  });
  const drive = useRef<AnimationPlaybackControls>(undefined);

  /** Puts everything where it belongs; true while something is still on its way up. */
  const draw = useCallback(
    (gone: number) => {
      const root = stage.current;
      if (!root) return false;
      const now = live.current;
      const wide = root.clientWidth;
      const slots = Object.keys(now.road.cars).map(Number);
      const all = (name: string, within: Element = root) => [
        ...within.querySelectorAll<HTMLElement>(`[data-${name}]`),
      ];
      const part = (name: string, slot: number) =>
        root.querySelector<HTMLElement>(`[data-part="${name}"][data-slot="${slot}"]`);
      const put = (element: HTMLElement, transform: string) => {
        element.style.transform = transform;
      };
      const seen = (element: HTMLElement, on: boolean) => {
        element.style.visibility = on ? '' : 'hidden';
        return on;
      };

      // The edge between the two rooms in the picture: the one in front wipes over the other.
      const front = Math.ceil(now.pos);
      const wall = front === now.pos ? 1 : edge(now.pos - front + 1);
      const under =
        root.clientHeight - part('room', front)!.querySelector('img')!.clientHeight * WALL;
      const slant = ((floorEdge(wall) - wall) * wide) / under;
      const slide = (wall - 1) * wide;
      all('seam').forEach((seam, i) => {
        if (!seen(seam, wall > 0 && wall < 1)) return;
        seam.dataset.car = redline.cars[now.road.cars[front]!]!.key;
        put(seam, `matrix(1, 0, ${i ? slant : 0}, 1, ${wall * wide}, 0)`);
      });

      let rising = false;
      for (const slot of slots) {
        const off = now.pos - slot + (slot === 0 ? now.enter : 0);
        const far = Math.abs(off);
        const show = now.shows.get(slot) ?? DARK;
        const next = moving
          ? { up: raise(show.up, far, gone), lit: lights(show.lit, far, gone) }
          : { up: 1, lit: 1 };
        now.shows.set(slot, next);
        rising ||= next.up !== show.up || next.lit !== show.lit;

        const room = part('room', slot);
        const car = part('car', slot);
        const name = part('name', slot);
        if (!room || !car || !name) continue;

        const wiped = slot === front;
        if (seen(room, wiped ? wall > 0 : slot === front - 1 && wall < 1)) {
          all('window', room).forEach((pane, i) => {
            const [x, lean] = wiped ? [slide, i ? slant : 0] : [0, 0];
            put(pane, `matrix(1, 0, ${lean}, 1, ${x}, 0)`);
            all('still', pane).forEach((still) =>
              put(still, `matrix(1, 0, ${-lean}, 1, ${-x}, 0)`),
            );
          });
          all('lit', room).forEach((lit) => {
            lit.style.opacity = String(DIM + (1 - DIM) * next.lit);
          });
        }

        if (seen(name, next.up > 0)) {
          const count = words[redline.cars[now.road.cars[slot]!]!.key].cells.length;
          all('letter', name).forEach((letter, i) => {
            const down = (1 - level(next.up, i % count, count)) * 104;
            put(letter, `translate3d(0, ${i < count ? down : -down}%, 0)`);
          });
          const badge = all('sign', name)[0]!;
          const turned = sign(next.up);
          const sunk = 1 - level(next.up, (count - 1) / 2, count);
          const down = (1 - turned) * badge.clientHeight * 2 + sunk * name.clientHeight;
          put(
            badge,
            `perspective(${badge.clientHeight * 9}px) translate3d(0, ${down}px, 0) rotateY(${(turned - 1) * 84}deg)`,
          );
        }

        if (!seen(car, far < 1)) continue;
        const body = all('body', car)[0]!;
        const long = body.clientWidth;
        const x = off * spacing(long / wide) * wide;
        put(car, `translate3d(${x}px, 0, 0)`);
        put(body, `rotate(${now.pitch}deg)`);
        all('tail', car)[0]!.style.opacity = String(Math.min(1, far * 7));
        const speed = Math.abs(now.speed) * wide;
        all('rim', body).forEach((rim) => {
          const radius = Number(rim.dataset.rim) * long;
          const [disc, blur] = rim.children as unknown as [HTMLElement, HTMLElement];
          rim.style.opacity = String(Math.min(1, far * 60));
          put(disc, `rotate(${x / radius}rad)`);
          // The eye no longer follows the spokes from about a fifth of a turn a frame.
          blur.style.opacity = String(Math.min(0.85, Math.max(0, speed / radius / 14 - 0.25)));
        });
      }
      now.shows.forEach((_, slot) => {
        if (!slots.includes(slot)) now.shows.delete(slot);
      });

      const near = Math.round(now.pos);
      const { up } = now.shows.get(near)!;
      const far = Math.abs(now.pos - near + (near === 0 ? now.enter : 0));
      all('said').forEach((element, i) => {
        // The name and its paint first, then each fact with what it is.
        const shown = moving ? line(up, far, i < 2 ? i : 2 + Math.floor((i - 2) / 2)) : 1;
        put(element, `translate3d(0, ${(1 - shown) * 110}%, 0)`);
      });
      return rising;
    },
    [moving],
  );

  /** Draws from here on, for as long as something moves; at rest nothing is drawn at all. */
  const wake = useCallback(() => {
    const now = live.current;
    if (now.frame) return;
    now.drawn = performance.now();
    const next = () => {
      const time = performance.now();
      const gone = Math.min(0.1, (time - now.drawn) / 1000);
      now.drawn = time;
      const rising = draw(gone);
      now.frame = rising || now.speed || now.pitch ? requestAnimationFrame(next) : 0;
    };
    now.frame = requestAnimationFrame(next);
  }, [draw]);

  /** The place on the road, and with it how fast it goes and how hard it brakes. */
  const move = useCallback(
    (pos: number, held = false) => {
      const now = live.current;
      const time = performance.now();
      const gone = Math.min(0.1, (time - now.time) / 1000);
      if (gone > 0.001) {
        const speed = (pos - now.pos) / gone;
        // A braking car goes down at the nose, one that pulls away at the back.
        const push = held ? 0 : clamp((now.speed - speed) / gone / 20, 0.3);
        now.pitch += (push - now.pitch) * 0.2;
        now.speed += (speed - now.speed) * 0.5;
        now.time = time;
      }
      now.pos = pos;
      setNear(Math.round(pos));
      wake();
    },
    [wake],
  );

  const change = useCallback((next: Road) => {
    live.current.road = next;
    setRoad(next);
  }, []);

  /** What there is to do once a car stands. */
  const stand = useCallback(() => {
    const now = live.current;
    Object.assign(now, { pos: now.road.at, speed: 0, pitch: 0 });
    change(rest(now.road));
    setNear(now.road.at);
    setParked(true);
    wake();
  }, [change, wake]);

  const driveTo = useCallback(
    (next: Road) => {
      const now = live.current;
      const rolling = Math.abs(now.speed) > 0.01 || now.pos !== Math.round(now.pos);
      drive.current?.stop();
      change(next);
      if (!moving) return stand();
      if (now.pos === next.at) return;
      setParked(false);
      if (!rolling) now.time = performance.now();
      drive.current = animate(now.pos, next.at, {
        ...(rolling
          ? { type: 'spring', bounce: 0, visualDuration: 0.8, velocity: now.speed }
          : { duration: DRIVE, ease: ease.roll }),
        onUpdate: (pos: number) => move(pos),
        onComplete: stand,
      });
    },
    [change, move, moving, stand],
  );

  const step = useCallback(
    (way: Way) => driveTo(go(live.current.road, way, live.current.pos)),
    [driveTo],
  );
  const shift = useCallback(
    (car: number) => driveTo(gear(live.current.road, car, live.current.pos)),
    [driveTo],
  );

  // What React has just put in is placed before it is seen.
  useLayoutEffect(() => {
    draw(0);
  }, [draw, road]);
  useEffect(() => {
    const sizes = new ResizeObserver(() => draw(0));
    sizes.observe(stage.current!);
    return () => sizes.disconnect();
  }, [draw]);
  useEffect(() => {
    const now = live.current;
    return () => {
      drive.current?.stop();
      cancelAnimationFrame(now.frame);
      now.frame = 0;
    };
  }, []);

  // The first car drives in once the lights of its room are on.
  useEffect(() => {
    if (!ready) return;
    const now = live.current;
    if (!moving) {
      now.enter = 0;
      draw(0);
      return;
    }
    let before = now.enter;
    let time = performance.now();
    const arrival = animate(now.enter, 0, {
      delay: 0.55,
      duration: ARRIVE,
      ease: ease.expo,
      onUpdate: (enter: number) => {
        now.enter = enter;
        const at = performance.now();
        if (!drive.current) now.speed = (enter - before) / Math.max(0.004, (at - time) / 1000);
        [before, time] = [enter, at];
        wake();
      },
      onComplete: () => {
        now.enter = 0;
        if (!drive.current) now.speed = 0;
        wake();
        setParked(true);
      },
    });
    return () => arrival.stop();
  }, [draw, moving, ready, wake]);

  // The arrow keys, and two fingers on a trackpad or a mouse's wheel.
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
      if (event.key === 'ArrowRight') step(1);
      else if (event.key === 'ArrowLeft') step(-1);
    };
    let swipe = STILL;
    const turn = (event: WheelEvent) => {
      if (event.ctrlKey) return;
      event.preventDefault();
      const { deltaX, deltaY, deltaMode, timeStamp } = event;
      // Fingers to the right push the cars to the right.
      const far = Math.abs(deltaX) > Math.abs(deltaY) ? -deltaX : deltaY;
      swipe = feel(swipe, far * (deltaMode ? 30 : 1), timeStamp);
      if (swipe.way) step(swipe.way);
    };
    const root = stage.current!;
    window.addEventListener('keydown', press);
    root.addEventListener('wheel', turn, { passive: false });
    return () => {
      window.removeEventListener('keydown', press);
      root.removeEventListener('wheel', turn);
    };
  }, [step]);

  // Pulled along with a finger or the mouse, and let go.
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
        Object.assign(now, { speed: 0, pitch: 0, time: performance.now() });
        change(hold(now.road, now.pos));
        setParked(false);
        return;
      }
      const { at } = now.road;
      move(at + clamp(pull.from + far / root.clientWidth - at, 1), true);
      clearTimeout(quiet);
      quiet = setTimeout(() => {
        Object.assign(now, { speed: 0, pitch: 0 });
        wake();
      }, 90);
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
      const to = settle(now.pos, speed, now.road.at);
      if (to === now.pos) return stand();
      driveTo({ ...now.road, at: to });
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
  }, [change, driveTo, move, stand, wake]);

  const { cars } = redline;
  const now = road.cars[near] ?? road.cars[road.at]!;
  const going = road.cars[road.at]!;
  const slots = Object.keys(road.cars)
    .map(Number)
    .sort((a, b) => a - b)
    .map((slot) => ({ slot, car: cars[road.cars[slot]!]! }));
  return (
    <main
      ref={stage}
      className="red-stage"
      aria-label={redline.showroom}
      data-motion={moving ? '' : undefined}
      data-ready={ready ? '' : undefined}
      data-parked={parked ? '' : undefined}
    >
      <div className="red-rooms">
        {slots.map(({ slot, car }) => (
          <div key={slot} className="red-slot" data-slot={slot} data-part="room">
            <Room car={car.key} />
          </div>
        ))}
      </div>
      <span className="red-seam" data-seam="" />
      <span className="red-seam" data-seam="" data-on="floor" />
      {slots.map(({ slot, car }) => (
        <div key={slot} className="red-slot" data-slot={slot} data-part="name">
          <Name car={car.key} />
        </div>
      ))}
      <span className="red-scrim" />
      <span className="red-dark" />
      <span className="red-strip" />
      <div className="red-cars">
        {slots.map(({ slot, car }) => (
          <div key={slot} className="red-slot" data-slot={slot} data-part="car">
            <Car car={car.key} alt={slot === near ? redline.alt(car.name, car.paint) : undefined} />
          </div>
        ))}
      </div>

      <Words car={cars[now]!} />
      <Link className="red-back" to="/exploration" aria-label={redline.toExploration} />
      <button
        type="button"
        className="red-arrow"
        data-way="-1"
        aria-label={redline.previous}
        onClick={() => step(-1)}
      >
        <svg viewBox="0 0 14 36" aria-hidden="true">
          <path d="M14 0 0 18 14 36" />
        </svg>
      </button>
      <button
        type="button"
        className="red-arrow"
        data-way="1"
        aria-label={redline.next}
        onClick={() => step(1)}
      >
        <svg viewBox="0 0 14 36" aria-hidden="true">
          <path d="M0 0 14 18 0 36" />
        </svg>
      </button>
      <Gears gear={going} moving={moving} onGear={shift} />
      <p className="sr-only" aria-live="polite">
        {parked ? redline.standing(cars[going]!.name, going + 1) : ''}
      </p>
    </main>
  );
}
