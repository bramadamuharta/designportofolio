import { useEffect, useRef, type CSSProperties } from 'react';
import { pointAt } from './orbits';
import { Star } from './parts';
import { turnSky } from './stars';

type Body = {
  /** Where it is when the page has opened, degrees clockwise from the right. */
  at: number;
  size: number;
  colour: 'sun' | 'white' | 'pink' | 'sky';
  planet?: true;
};
/** An orbit: its radius on the wide page, how fast it turns (degrees a second), who is on it. */
type Ring = { radius: number; speed: number; bodies: Body[] };

const skies = {
  hero: [
    { radius: 380, speed: 0, bodies: [] },
    {
      radius: 500,
      speed: 2,
      bodies: [
        { at: -14, size: 33, colour: 'sun' },
        { at: 193, size: 16, colour: 'sky', planet: true },
        { at: 80, size: 20, colour: 'pink' },
        { at: 128, size: 28, colour: 'pink' },
      ],
    },
    {
      radius: 644,
      speed: 1.5,
      bodies: [
        { at: -13, size: 30, colour: 'pink', planet: true },
        { at: -57, size: 12, colour: 'sun', planet: true },
        { at: 195, size: 28, colour: 'pink' },
        { at: 234, size: 20, colour: 'white' },
        { at: 62, size: 26, colour: 'sun' },
        { at: 126, size: 14, colour: 'sky', planet: true },
      ],
    },
    {
      radius: 800,
      speed: 1,
      bodies: [
        { at: 214, size: 52, colour: 'sun' },
        { at: -31, size: 36, colour: 'white' },
        { at: 24, size: 22, colour: 'pink' },
        { at: 160, size: 24, colour: 'white' },
      ],
    },
    { radius: 960, speed: 0, bodies: [] },
  ],
  close: [
    { radius: 420, speed: 0, bodies: [] },
    {
      radius: 560,
      speed: 1.6,
      bodies: [
        { at: -22, size: 30, colour: 'sun' },
        { at: 202, size: 27, colour: 'sky' },
        { at: 262, size: 14, colour: 'sun', planet: true },
        { at: 90, size: 24, colour: 'sun' },
      ],
    },
    {
      radius: 720,
      speed: 1.1,
      bodies: [
        { at: 211, size: 52, colour: 'pink' },
        { at: -32, size: 40, colour: 'sun' },
        { at: 30, size: 24, colour: 'pink' },
        { at: 158, size: 20, colour: 'sky', planet: true },
      ],
    },
    { radius: 900, speed: 0, bodies: [] },
  ],
} satisfies Record<string, Ring[]>;

/** The night sky behind a section: orbits, and the stars and planets on them. */
export function Sky({ name, moving }: { name: keyof typeof skies; moving: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => (moving ? turnSky(root.current!) : undefined), [moving]);
  return (
    <div ref={root} className="clev-sky" data-sky={name} aria-hidden="true">
      {(skies[name] as Ring[]).map(({ radius, speed, bodies }) => (
        <div key={radius} className="clev-orbit" style={{ '--r': radius } as CSSProperties}>
          {bodies.map(({ at, size, colour, planet }) => {
            const [x, y] = pointAt(radius, at);
            return (
              <span
                key={at}
                data-start={at}
                data-speed={speed}
                data-colour={colour}
                data-planet={planet ? '' : undefined}
                style={{ '--s': size, '--x': x.toFixed(1), '--y': y.toFixed(1) } as CSSProperties}
              >
                {planet ? null : <Star />}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}
