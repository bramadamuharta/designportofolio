import { useEffect, useRef } from 'react';
import { lumen } from '@/content/explorations/lumen';
import { Lines, Picture, useCrystal } from './parts';

const { hero } = lumen;

/** The first screen. The price runs into the glass and leaves it as four markets. */
export function Hero({ moving, onStands }: { moving: boolean; onStands: () => void }) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { state } = useCrystal(canvas, moving, async (place) => {
    const [{ makeBeams }] = await Promise.all([import('./beams'), document.fonts.ready]);
    const { current: hero } = section;
    return makeBeams(place, hero!, () => hero!.closest('[data-ready]') !== null);
  });
  useEffect(() => {
    if (state !== 'waiting') onStands();
  }, [state, onStands]);

  return (
    <section
      ref={section}
      id="top"
      className="lumen-hero"
      aria-labelledby="lumen-hero"
      data-crystal={state}
    >
      <div className="lumen-light">
        <Picture
          name="light"
          alt={hero.alt}
          sizes={['100vw', '160vw']}
          first
          className="lumen-still"
        />
        <canvas ref={canvas} aria-hidden="true" />
        <ul>
          {hero.beams.map(({ name, value }) => (
            <li key={name}>
              {name} <span>{value}</span>
            </li>
          ))}
        </ul>
      </div>
      <h1 id="lumen-hero" className="lumen-display">
        <Lines of={hero.title} />
      </h1>
      <p className="lumen-lead">{hero.text}</p>
      <div className="lumen-actions">
        <a href="#devices" className="lumen-button">
          {lumen.getApp}
        </a>
        <a href="#loss" className="lumen-button" data-tone="quiet">
          {lumen.practise}
        </a>
      </div>
    </section>
  );
}
