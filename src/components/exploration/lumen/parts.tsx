import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { lumen } from '@/content/explorations/lumen';
import { MARK, NAME } from './mark';
import { picture, type PictureName } from './pictures';

export function Picture({
  name,
  alt,
  sizes,
  first = false,
  className = `lumen-${name}`,
}: {
  name: PictureName;
  alt: string;
  /** Its width on a wide page and on a tall one. */
  sizes: readonly [wide: string, tall: string];
  /** On the first screen: fetched at once. */
  first?: boolean;
  className?: string;
}) {
  return (
    <img
      {...picture(name)}
      alt={alt}
      sizes={`(min-width: 64rem) ${sizes[0]}, ${sizes[1]}`}
      className={className}
      loading={first ? 'eager' : 'lazy'}
      fetchPriority={first ? 'high' : 'auto'}
      decoding="async"
      draggable={false}
    />
  );
}

/** A title's lines; each comes up out of the dark on its own. */
export const Lines = ({ of }: { of: readonly string[] }) =>
  of.map((line, i) => (
    <span key={line} className="lumen-line" style={{ '--i': i } as CSSProperties}>
      <span>
        {line}
        {i < of.length - 1 ? ' ' : null}
      </span>
    </span>
  ));

export const Logo = () => (
  <svg viewBox="0 0 148 32" role="img" aria-label={lumen.name} className="lumen-logo">
    <path d={MARK} />
    <path d={NAME} />
  </svg>
);

/** What a crystal is once it is drawn: it only has to be let go of. */
export type Drawn = { dispose(): void };

/**
 * Loads a crystal when its canvas comes near and draws it there. Until it stands, and
 * wherever it cannot (no WebGL, reduced motion), the still picture is what is seen.
 */
export function useCrystal<T extends Drawn>(
  canvas: RefObject<HTMLCanvasElement | null>,
  moving: boolean,
  load: (canvas: HTMLCanvasElement) => Promise<T>,
) {
  const [state, setState] = useState<'waiting' | 'live' | 'still'>('waiting');
  const crystal = useRef<T | null>(null);
  const start = useRef(load);
  useEffect(() => {
    start.current = load;
  });

  useEffect(() => {
    const place = canvas.current;
    if (!moving || !place) return;
    let gone = false;
    const fail = () => {
      if (!gone) setState('still');
    };
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry!.isIntersecting) return;
        near.disconnect();
        start.current(place).then((made) => {
          if (gone) return made.dispose();
          crystal.current = made;
          setState('live');
        }, fail);
      },
      { rootMargin: '60% 0px' },
    );
    near.observe(place);
    place.addEventListener('webglcontextlost', fail);
    return () => {
      gone = true;
      near.disconnect();
      place.removeEventListener('webglcontextlost', fail);
      crystal.current?.dispose();
      crystal.current = null;
      setState('waiting');
    };
  }, [canvas, moving]);

  return { state: moving ? state : ('still' as const), crystal };
}
