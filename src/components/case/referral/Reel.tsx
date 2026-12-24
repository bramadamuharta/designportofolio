import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { useReducedMotion } from 'motion/react';
import { timingOf, type Film } from './films';

/**
 * Plays a film on the parts inside it (`data-part`), over and over while
 * `playing`, and stops where it is when not. Under reduced motion it stands on
 * its last frame until the visitor presses Play.
 */
export function Reel({
  film,
  playing,
  children,
}: {
  film: Film;
  playing: boolean;
  children: ReactNode;
}) {
  const reduced = useReducedMotion() ?? false;
  const stage = useRef<HTMLDivElement>(null);
  const reel = useRef<Animation[]>([]);

  useLayoutEffect(() => {
    const animations = film.tracks.map((track, i) => {
      const part = stage.current!.querySelector(`[data-part="${track.part}"]`)!;
      const animation = part.animate(track.frames as Keyframe[], timingOf(film, i));
      // Once ended, a move that a later one covers is thrown away by the browser, and
      // would be missing from the next round: the card was pressed before it was in its list.
      animation.persist();
      animation.pause();
      animation.currentTime = reduced ? film.length : 0;
      return animation;
    });
    reel.current = animations;
    // They all end together, and play() starts one that has ended from the top.
    animations[0]!.onfinish = () => animations.forEach((animation) => animation.play());
    return () => animations.forEach((animation) => animation.cancel());
  }, [film, reduced]);

  useEffect(() => {
    if (!playing) return;
    const animations = reel.current;
    let on = true;
    // Not before its pictures are in; one that can't be shown is no reason to wait.
    const pictures = [...stage.current!.querySelectorAll('img')];
    void Promise.allSettled(pictures.map((picture) => picture.decode())).then(() => {
      if (on) animations.forEach((animation) => animation.play());
    });
    return () => {
      on = false;
      animations.forEach((animation) => animation.pause());
    };
  }, [playing, film, reduced]);

  return (
    <div ref={stage} className="rf-reel">
      {children}
    </div>
  );
}
