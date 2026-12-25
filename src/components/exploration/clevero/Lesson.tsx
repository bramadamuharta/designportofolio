import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { clevero } from '@/content/explorations/clevero';
import { makeBoard } from './board';
import { Cup, HANDLE } from './Cup';
import { clock, follow, LENGTH, nextStop, PACE, stageOf, stages, TURN } from './drawing';
import { Lines, Pencil, Picture } from './parts';

const { lesson } = clevero;
const drawings = ['sketch', 'outline', 'colour'] as const;
/** So much of the handle, drawn by hand, is all of it. */
const ENOUGH = 0.96;
/** How long the jump to one of the three stages takes, s. */
const JUMP = 0.9;
/** Between two pictures while it plays, ms: a film's own pace. A hand gets every frame. */
const GAP = 30;

/**
 * The free lesson. It plays when it is first seen, stops at the handle and waits there for
 * the visitor's own hand (or for play). What is on the sheet follows from the second it
 * is at, which is kept outside React: it changes with every frame.
 */
export function Lesson({ moving }: { moving: boolean }) {
  const player = useRef<HTMLDivElement>(null);
  const sheet = useRef<SVGSVGElement>(null);
  const handle = useRef<SVGPathElement>(null);
  const bar = useRef<HTMLInputElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  /** The lesson itself: its second, how to draw it, and the hand that holds the pencil. */
  const self = useRef({
    at: 0,
    frame: 0,
    draw: undefined as ReturnType<typeof makeBoard> | undefined,
    hand: null as null | { x: number; y: number; points: [number, number][] },
    tip: { x: 0, y: 0 },
    begun: false,
  });
  const [playing, setPlaying] = useState(false);
  const [turn, setTurn] = useState(false);
  const [stage, setStage] = useState(-1);
  const [mine, setMine] = useState(false);
  const over = stage === 2;

  const show = (second: number) => {
    const it = self.current;
    it.at = second;
    it.tip = it.draw!(second);
    bar.current!.value = String(second);
    bar.current!.style.setProperty('--at', String(second / LENGTH));
    time.current!.textContent = clock(second);
    setStage(stageOf(second));
  };
  const stop = () => {
    cancelAnimationFrame(self.current.frame);
    setPlaying(false);
  };
  /** Goes on to `to` at so many of the lesson's seconds in one of ours. */
  const run = (to: number, pace: number) => {
    const it = self.current;
    cancelAnimationFrame(it.frame);
    setTurn(false);
    let last = 0;
    const step = (now: number) => {
      last ||= now;
      if (pace === PACE && now - last < GAP) {
        it.frame = requestAnimationFrame(step);
        return;
      }
      const next = it.at + ((now - last) / 1000) * pace;
      last = now;
      const there = pace > 0 ? next >= to : next <= to;
      show(there ? to : next);
      if (!there) {
        it.frame = requestAnimationFrame(step);
        return;
      }
      setPlaying(false);
      setTurn(to === TURN.from);
    };
    it.frame = requestAnimationFrame(step);
  };
  const play = () => {
    const it = self.current;
    it.begun = true;
    if (it.at >= LENGTH) {
      setMine(false);
      show(0);
    }
    if (!moving) {
      // Nothing plays by itself: each press shows the next stage.
      show([...stages, LENGTH].find((s) => s > it.at)!);
      setTurn(false);
      return;
    }
    setPlaying(true);
    run(nextStop(it.at), PACE);
  };
  const jumpTo = (second: number) => {
    const it = self.current;
    it.begun = true;
    stop();
    setTurn(false);
    if (!moving || it.at === second) show(second);
    else run(second, (second - it.at) / JUMP);
  };

  useEffect(() => {
    const it = self.current;
    it.draw = makeBoard(sheet.current!);
    const line = handle.current!;
    const length = line.getTotalLength();
    const points = Array.from({ length: 41 }, (_, i): [number, number] => {
      const { x, y } = line.getPointAtLength((i / 40) * length);
      return [x, y];
    });
    it.hand = { x: 0, y: 0, points };
    show(moving ? 0 : TURN.from);
    setTurn(!moving);
    if (!moving) return;
    // Plays when it is first seen, and never on while nobody looks.
    let resume = false;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (entry!.isIntersecting && (!it.begun || resume)) {
          resume = false;
          play();
        } else if (!entry!.isIntersecting && player.current!.dataset.playing === '') {
          resume = true;
          stop();
        }
      },
      { threshold: 0.45 },
    );
    watcher.observe(player.current!);
    return () => {
      watcher.disconnect();
      cancelAnimationFrame(it.frame);
    };
    // The lesson is set up once; what it calls reads everything from refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moving]);

  const onSheet = (event: PointerEvent) =>
    new DOMPoint(event.clientX, event.clientY).matrixTransform(
      sheet.current!.getScreenCTM()!.inverse(),
    );
  const take = (event: PointerEvent<SVGGElement>) => {
    if (!turn) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const it = self.current;
    const { x, y } = onSheet(event);
    // Held anywhere, the pencil keeps its place in the hand.
    it.hand = { ...it.hand!, x: x - it.tip.x, y: y - it.tip.y };
  };
  const drag = (event: PointerEvent<SVGGElement>) => {
    if (!turn || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const it = self.current;
    const { x, y } = onSheet(event);
    const span = TURN.to - TURN.from;
    const done = follow(
      it.hand!.points,
      (it.at - TURN.from) / span,
      x - it.hand!.x,
      y - it.hand!.y,
    );
    show(TURN.from + done * span);
    if (done < ENOUGH) return;
    setMine(true);
    setTurn(false);
    if (moving) {
      setPlaying(true);
      run(LENGTH, PACE);
    } else show(TURN.to);
  };

  const label = playing ? lesson.pause : over ? lesson.again : lesson.play;
  return (
    <section id="lesson" className="clev-lesson" aria-labelledby="clev-lesson">
      <h2 id="clev-lesson" className="clev-title" data-enter="title">
        <Lines of={lesson.title} />
      </h2>
      <p className="clev-lead" data-enter="rise">
        {lesson.text}
      </p>
      <div
        ref={player}
        className="clev-player"
        data-enter="rise"
        data-playing={playing ? '' : undefined}
        data-turn={turn ? '' : undefined}
      >
        <div className="clev-sheet-of-paper">
          <span className="sr-only">{lesson.alt}</span>
          <Cup ref={sheet} id="lesson">
            <path className="clev-guide" d={HANDLE} />
            <g
              className="clev-hold"
              onPointerDown={take}
              onPointerMove={drag}
              data-turn={turn ? '' : undefined}
            >
              <path ref={handle} className="clev-reach" d={HANDLE} />
              <Pencil width={218} />
            </g>
          </Cup>
          <p className="clev-say" aria-live="polite">
            {turn ? (
              <span>
                <Lines of={lesson.turn} />
              </span>
            ) : mine && over ? (
              <span>
                <Lines of={lesson.done} />
              </span>
            ) : null}
          </p>
          <span className="clev-face">
            <Picture name="nadia" alt="" sizes={['13vw', '26vw']} />
          </span>
        </div>
        <div className="clev-controls">
          <button type="button" aria-label={label} onClick={playing ? stop : play}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={playing ? 'M6.5 3v18M17.5 3v18' : 'M6 3.5v17L20 12Z'} />
            </svg>
          </button>
          <input
            ref={bar}
            type="range"
            min={0}
            max={LENGTH}
            step={1}
            defaultValue={0}
            aria-label={lesson.seek}
            onInput={(event) => {
              self.current.begun = true;
              stop();
              const second = Number(event.currentTarget.value);
              show(second);
              setTurn(second >= TURN.from && second < TURN.to);
            }}
          />
          <p>
            <span ref={time}>{clock(0)}</span> {lesson.of} {clock(LENGTH)}
          </p>
        </div>
      </div>
      <div className="clev-plan" data-enter="rise">
        <h3>{lesson.course}</h3>
        <ol>
          {lesson.list.map(({ name, length, state }, i) => (
            <li key={name} aria-current={i === 2 ? 'true' : undefined}>
              <b>{name}</b> <span>{state ? `${length}, ${state}` : length}</span>
              {state ? (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={i === 2 ? 'M5 2v20l16-10Z' : 'm3 12.5 6.5 6.5L21 6'} />
                </svg>
              ) : null}
            </li>
          ))}
        </ol>
      </div>
      <ul className="clev-stages">
        {lesson.stages.map(({ name, text }, i) => (
          <li key={name} data-enter="rise" style={{ '--i': i } as CSSProperties}>
            <button type="button" aria-pressed={stage === i} onClick={() => jumpTo(stages[i]!)}>
              <span className="clev-tile">
                <Cup id={drawings[i]!} stage={drawings[i]!} />
              </span>
              <span>
                <b>{name}</b> <span>{text}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
