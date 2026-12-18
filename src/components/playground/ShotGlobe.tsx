import { useEffect, useRef, useState, type RefObject } from 'react';
import { playground, shots as all, type Shot } from '@/content/playground';
import { useI18n } from '@/lib/i18n';
import type { Globe } from './globe';
import type { Turn } from './sphere';

/**
 * The globe of shots (globe.ts, which loads on its own with three.js), filling
 * the screen. The picture itself is a canvas; every shot is also a real button
 * for the keyboard and screen readers, and focusing one turns the globe to it.
 */
export function ShotGlobe({
  shots,
  globe,
  still,
  onOpen,
  onTurn,
  onFail,
}: {
  shots: readonly Shot[];
  /** Filled with the running globe, for the page to take cards off it. */
  globe: RefObject<Globe | null>;
  still: boolean;
  onOpen: (shot: Shot, cell?: number) => void;
  onTurn: (turn: Turn) => void;
  /** No WebGL: the page shows the list instead. */
  onFail: () => void;
}) {
  const { t, language } = useI18n();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const told = useRef({ onOpen, onTurn, onFail });
  useEffect(() => {
    told.current = { onOpen, onTurn, onFail };
  });

  useEffect(() => {
    const element = canvas.current!;
    let made: Globe | null = null;
    let gone = false;
    const observer = new ResizeObserver(() =>
      made?.resize(Math.max(1, element.clientWidth), Math.max(1, element.clientHeight)),
    );
    import('./globe')
      .then(({ createGlobe }) =>
        gone
          ? null
          : createGlobe(element, all, {
              coarse: matchMedia('(pointer: coarse)').matches,
              still,
              onOpen: (shot, cell) => told.current.onOpen(all[shot]!, cell),
              onTurn: (turn) => told.current.onTurn(turn),
            }),
      )
      .then((running) => {
        if (!running) return;
        if (gone) return running.dispose();
        made = running;
        globe.current = running;
        observer.observe(element);
        setReady(true);
      })
      .catch(() => {
        if (!gone) told.current.onFail();
      });
    return () => {
      gone = true;
      observer.disconnect();
      globe.current = null;
      made?.dispose();
      setReady(false);
    };
  }, [globe, still]);

  useEffect(() => {
    if (ready) globe.current?.deal(shots.map((shot) => all.indexOf(shot)));
  }, [ready, shots, globe]);

  return (
    <>
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="fixed inset-0 size-full cursor-grab touch-none select-none"
      />
      <ul className="sr-only" aria-label={t(playground.globeLabel)}>
        {shots.map((shot) => (
          <li key={shot.id} data-shot={shot.id}>
            <button
              type="button"
              onFocus={(event) => {
                // Only for the keyboard: after a click the globe stays as it is.
                if (event.currentTarget.matches(':focus-visible'))
                  globe.current?.face(all.indexOf(shot));
              }}
              onBlur={() => globe.current?.unlight()}
              onClick={() => onOpen(shot)}
            >
              {t(playground.open)} {shot.title}, {shot.alt[language]}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
