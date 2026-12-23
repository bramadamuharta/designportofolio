import { useEffect, useLayoutEffect, useRef, useState } from 'react';

/** Where a prototype stands in its scenes. */
type Now<N> = { name: N; beat: number };
type Played<N> = Now<N> & {
  /** The beat before this one, which the move to it starts from. */
  from: Now<N>;
  /** Goes up each time a scene starts, so its first screen is a fresh one. */
  round: number;
};

/**
 * Plays a scene of a prototype (tracker, stock) beat after beat, over and over,
 * while `playing`. Told another scene, it goes on from where it was. Under
 * reduced motion a scene starts on the beat it rests on.
 */
export function usePlay<N extends string, B extends { for: number }>(
  scenes: Record<N, { rest: number; beats: readonly B[] }>,
  name: N,
  playing: boolean,
  reduced: boolean,
) {
  const scene = scenes[name];
  const start = reduced ? scene.rest : 0;
  const [state, setState] = useState<Played<N>>(() => {
    const now = { name, beat: start };
    return { ...now, from: now, round: 0 };
  });
  // Another scene starts from its first beat, set while rendering.
  let shown = state;
  if (state.name !== name) {
    shown = onTo(state, name, start);
    setState(shown);
  }
  const index = shown.beat;
  const beat = scene.beats[index]!;

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(
      () => setState((now) => onTo(now, name, (index + 1) % scene.beats.length)),
      beat.for,
    );
    return () => clearTimeout(timer);
  }, [playing, name, index, scene, beat]);

  const { from, round } = shown;
  return { beat, index, round, before: scenes[from.name].beats[from.beat]! };
}

function onTo<N>(played: Played<N>, name: N, beat: number): Played<N> {
  const again = name !== played.name || beat < played.beat;
  const from = { name: played.name, beat: played.beat };
  return { name, beat, from, round: played.round + (again ? 1 : 0) };
}

/** Keeps `--scale` at the size of the frame against the app's own points, `width` across. */
export function useScale(width: number) {
  const frame = useRef<HTMLDivElement>(null);
  const [small, setSmall] = useState(false);
  useLayoutEffect(() => {
    const el = frame.current!;
    const fit = () => {
      el.style.setProperty('--scale', String(el.clientWidth / width));
      setSmall(el.clientWidth < 560);
    };
    const watch = new ResizeObserver(fit);
    fit();
    watch.observe(el);
    return () => watch.disconnect();
  }, [width]);
  return { frame, small };
}
