import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type PointerEvent,
  type Ref,
} from 'react';
import { animate, type AnimationPlaybackControls } from 'motion/react';
import { nefton } from '@/content/explorations/nefton';
import { ease } from '@/lib/motion';
import { cast, FACES, named, offsetOf, spun, who, type Face } from './faces';
import { Band, Button } from './parts';

const { mixer } = nefton;
const parts = ['hair', 'eyes', 'mouth'] as const;
const sizes = ['31vw', '68vw'] as const;

type Reel = {
  /** Goes to a place on the reel, in seconds. */
  go(to: number, duration: number): void;
  /** Where it is, or is on its way to. */
  readonly goal: number;
};

/** One row of six, without an end: dragged with a hand, stepped by its arrows, or spun. */
function Strip({
  part,
  label,
  start,
  moving,
  onRest,
  ref,
}: {
  part: (typeof parts)[number];
  label: string;
  start: number;
  moving: boolean;
  onRest: () => void;
  ref: Ref<Reel>;
}) {
  const row = useRef<HTMLDivElement>(null);
  const at = useRef(start);
  const goal = useRef(start);
  const run = useRef<AnimationPlaybackControls | null>(null);
  const hand = useRef<{ x: number; from: number; seen: [time: number, x: number][] } | null>(null);

  const draw = useCallback((to: number) => {
    at.current = to;
    [...row.current!.children].forEach((cell, i) => {
      const off = offsetOf(i, to);
      const { style } = cell as HTMLElement;
      style.setProperty('--off', off.toFixed(4));
      // Out of sight on any screen: it does not have to be drawn.
      style.visibility = Math.abs(off) > 2.4 ? 'hidden' : 'visible';
    });
  }, []);

  const go = useCallback(
    (to: number, duration: number) => {
      run.current?.stop();
      goal.current = to;
      if (!moving) {
        draw(to);
        onRest();
        return;
      }
      run.current = animate(at.current, to, {
        duration,
        ease: duration > 1 ? ease.expo : ease.quint,
        onUpdate: draw,
        onComplete: onRest,
      });
    },
    [draw, moving, onRest],
  );

  useImperativeHandle(ref, () => ({
    go,
    get goal() {
      return goal.current;
    },
  }));
  useEffect(() => {
    draw(at.current);
    return () => run.current?.stop();
  }, [draw]);

  /** Px from one of the cast to the next. */
  const pitch = () => (row.current!.firstElementChild as HTMLElement).offsetWidth * (500 / 440);
  const take = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    run.current?.stop();
    event.currentTarget.setPointerCapture(event.pointerId);
    hand.current = {
      x: event.clientX,
      from: at.current,
      seen: [[event.timeStamp, event.clientX]],
    };
  };
  const pull = ({ clientX, timeStamp }: PointerEvent) => {
    const held = hand.current;
    if (!held) return;
    held.seen = [...held.seen.filter(([time]) => timeStamp - time < 90), [timeStamp, clientX]];
    draw(held.from - (clientX - held.x) / pitch());
  };
  const letGo = ({ timeStamp }: PointerEvent) => {
    const held = hand.current;
    if (!held) return;
    hand.current = null;
    const [first, last] = [held.seen[0]!, held.seen.at(-1)!];
    // Held still before it was let go, it is not thrown.
    const still = timeStamp - last[0] > 90;
    const speed = still ? 0 : (last[1] - first[1]) / Math.max(16, last[0] - first[0]);
    go(Math.round(at.current - (speed * 260) / pitch()), 0.7);
  };

  return (
    <div className="nef-reel" data-part={part} role="group" aria-label={label}>
      <div
        ref={row}
        className="nef-strip"
        aria-hidden="true"
        onPointerDown={take}
        onPointerMove={pull}
        onPointerUp={letGo}
        onPointerCancel={letGo}
      >
        {cast.map((name) => (
          <Band key={name} who={name} part={part} sizes={sizes} />
        ))}
      </div>
      {([-1, 1] as const).map((way) => (
        <button
          key={way}
          type="button"
          className="nef-arrow"
          data-way={way}
          aria-label={`${label}, ${way < 0 ? mixer.before : mixer.next}`}
          onClick={() => go(Math.round(goal.current) + way, 0.6)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={way < 0 ? 'M14.5 5.5 8 12l6.5 6.5' : 'M9.5 5.5 16 12l-6.5 6.5'} />
          </svg>
        </button>
      ))}
    </div>
  );
}

/** Three reels of hair, eyes and mouths; what stands in the capsule is one new face. */
export function Mixer({
  moving,
  face,
  onFace,
  onSpend,
}: {
  moving: boolean;
  face: Face;
  onFace: (face: Face) => void;
  onSpend: () => void;
}) {
  const reels = useRef<(Reel | null)[]>([]);
  const stage = useRef<HTMLDivElement>(null);
  const [kept, setKept] = useState<ReadonlySet<string>>(new Set());
  const [start] = useState(face);
  const mine = kept.has(named(face));
  const names = face.map((at) => nefton.who[who(at)].name) as [string, string, string];

  // The face is said once all three have come to where they are going.
  const rested = useRef(0);
  const settle = useCallback(() => {
    clearTimeout(rested.current);
    rested.current = window.setTimeout(() => {
      onFace(reels.current.map((reel) => reel!.goal) as [number, number, number]);
    }, 60);
  }, [onFace]);
  useEffect(() => () => clearTimeout(rested.current), []);

  const spin = useCallback(() => {
    reels.current.forEach((reel, i) => reel!.go(spun(reel!.goal, 1 + i), 1.5 + i * 0.5));
  }, []);

  // Seen for the first time they turn a round of their own, and stop where they stood.
  useEffect(() => {
    if (!moving) return;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry!.isIntersecting) return;
        seen.disconnect();
        reels.current.forEach((reel, i) => reel!.go(reel!.goal + 6 * (i + 1), 1.6 + i * 0.45));
      },
      { threshold: 0.45 },
    );
    seen.observe(stage.current!);
    return () => seen.disconnect();
  }, [moving]);

  return (
    <section id="make" className="nef-make" aria-labelledby="nef-make">
      <h2 id="nef-make" className="nef-title" data-enter="title">
        {mixer.title}
      </h2>
      <div ref={stage} className="nef-stage" data-kept={mine ? '' : undefined}>
        <span className="nef-mould" />
        {parts.map((part, i) => (
          <Strip
            key={part}
            ref={(reel) => {
              reels.current[i] = reel;
            }}
            part={part}
            label={mixer.reels[i]!}
            start={start[i]!}
            moving={moving}
            onRest={settle}
          />
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {mixer.says(...names)}
      </p>
      <p className="nef-actions">
        <Button tone="ink" onClick={spin}>
          {mixer.spin}
        </Button>
        <Button
          tone="ink"
          disabled={mine}
          onClick={() => {
            setKept(new Set([...kept, named(face)]));
            onSpend();
          }}
        >
          {mine ? mixer.kept : mixer.keep}
        </Button>
      </p>
      <p className="nef-note">
        {kept.size > 0 ? mixer.yours(kept.size, FACES) : mixer.note(FACES)}
      </p>
    </section>
  );
}
