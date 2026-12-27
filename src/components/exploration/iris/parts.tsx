import { useEffect, useState, type RefObject } from 'react';
import { iris, type Key } from '@/content/explorations/iris';

/** A title in its own lettering, as on its poster (the faces are in iris.css). */
export function Lettering({ of, children }: { of: Key; children: string }) {
  return (
    <span className="iris-lettering" data-type={of}>
      {children}
    </span>
  );
}

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}.${String(seconds % 60).padStart(2, '0')}`;

/** Starts it, and says how far it is; pressed again it stops. */
export function Watch({
  label,
  playing,
  onPlay,
}: {
  label: string;
  playing: boolean;
  onPlay: (playing: boolean) => void;
}) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setSeconds((now) => now + 1), 1000);
    return () => {
      clearInterval(timer);
      setSeconds(0);
    };
  }, [playing]);
  return (
    <button type="button" className="iris-button" data-first="" onClick={() => onPlay(!playing)}>
      {playing ? iris.playing(clock(seconds)) : label}
    </button>
  );
}

/** Calls `onSeen` once, when a good part of it is on the screen. */
export function useFirstSeen(element: RefObject<HTMLElement | null>, onSeen: () => void) {
  useEffect(() => {
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry!.isIntersecting) return;
        watcher.disconnect();
        onSeen();
      },
      { rootMargin: '-35% 0px' },
    );
    watcher.observe(element.current!);
    return () => watcher.disconnect();
  }, [element, onSeen]);
}
