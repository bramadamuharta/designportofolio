import { useEffect, useRef, type CSSProperties } from 'react';
import { nefton } from '@/content/explorations/nefton';
import { eth } from './eth';
import type { Character } from './faces';
import { Ring } from './parts';

const { hero, who } = nefton;
const sizes = ['19vw', '52vw'] as const;
const small = ['19vw', '31vw'] as const;
const living = ['orangutan', 'mandrill', 'tarsier'] as const;

/** "One of one": its three Os are lived in, and they lean toward the mouse. */
export function Hero({
  moving,
  onStands,
  onOpen,
}: {
  moving: boolean;
  /** The three pictures can be shown. */
  onStands: () => void;
  onOpen: (who: Character) => void;
}) {
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const pictures = [...title.current!.querySelectorAll('img')];
    void Promise.allSettled(pictures.map((img) => img.decode())).then(onStands);
  }, [onStands]);

  useEffect(() => {
    if (!moving || !window.matchMedia('(hover: hover)').matches) return;
    const section = title.current!.parentElement!;
    const lean = ({ clientX, clientY }: PointerEvent) => {
      const { width, height } = section.getBoundingClientRect();
      section.style.setProperty('--lean', (clientX / width - 0.5).toFixed(3));
      section.style.setProperty('--nod', (clientY / height - 0.5).toFixed(3));
    };
    section.addEventListener('pointermove', lean);
    return () => section.removeEventListener('pointermove', lean);
  }, [moving]);

  return (
    <section id="top" className="nef-hero">
      <h1 ref={title} className="nef-one">
        <span className="sr-only">{hero.title}</span>
        <span className="nef-word" aria-hidden="true">
          <Ring
            who="orangutan"
            size={[256, 372]}
            stroke={24}
            width={274}
            tone="peach"
            sizes={sizes}
            first
          />
          <b>ne</b>
        </span>
        <span className="nef-word" aria-hidden="true">
          <Ring
            who="mandrill"
            size={[256, 312]}
            stroke={24}
            width={262}
            tone="orange"
            sizes={small}
            first
          />
          <b>f</b>
        </span>
        <span className="nef-word" aria-hidden="true">
          <Ring
            who="tarsier"
            size={[256, 372]}
            stroke={24}
            width={268}
            tone="burnt"
            sizes={small}
            first
          />
          <b>ne</b>
        </span>
      </h1>
      <ul className="nef-living">
        {living.map((key, i) => (
          <li key={key} style={{ '--i': i } as CSSProperties}>
            <a href="#trending" onClick={() => onOpen(key)}>
              <strong>{who[key].name}</strong> {eth(who[key].price)} ETH
            </a>
          </li>
        ))}
      </ul>
      <p className="nef-lead">
        {hero.lead[0]} <br />
        {hero.lead[1]}
      </p>
      <p className="nef-actions">
        <a href="#trending" className="nef-button" data-tone="orange">
          {nefton.explore}
        </a>
        <a href="#make" className="nef-button" data-tone="dark">
          {nefton.make}
        </a>
      </p>
    </section>
  );
}
