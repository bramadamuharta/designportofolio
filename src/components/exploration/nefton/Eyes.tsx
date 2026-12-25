import { useEffect, useRef } from 'react';
import { nefton } from '@/content/explorations/nefton';
import { lookAt } from './look';
import { Picture } from './parts';

const { before } = nefton;

/** Wink from very near: the eyes go after the mouse, or after the last tap. */
export function Eyes({ moving }: { moving: boolean }) {
  const band = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!moving) return;
    const eyes = [...band.current!.querySelectorAll<HTMLElement>('.nef-pupil')];
    const look = ({ clientX, clientY }: PointerEvent) => {
      const places = eyes.map((eye) => eye.parentElement!.getBoundingClientRect());
      eyes.forEach((eye, i) => {
        const { x, y, width, height } = places[i]!;
        const [dx, dy] = lookAt(clientX - x - width / 2, clientY - y - height / 2);
        eye.style.transform = `translate(${(dx * 36).toFixed(1)}%, ${(dy * 24).toFixed(1)}%)`;
      });
    };
    const listen = (on: boolean) => {
      const say = on ? window.addEventListener : window.removeEventListener;
      say('pointermove', look, { passive: true });
      say('pointerdown', look, { passive: true });
    };
    // Only while they can be seen.
    const seen = new IntersectionObserver(([entry]) => listen(entry!.isIntersecting));
    seen.observe(band.current!);
    return () => {
      seen.disconnect();
      listen(false);
    };
  }, [moving]);

  return (
    <section id="before" className="nef-before" aria-labelledby="nef-before">
      <h2 id="nef-before" className="nef-title" data-enter="title">
        {before.title}
      </h2>
      <div ref={band} className="nef-near" data-enter="eyes" role="img" aria-label={before.alt}>
        <div>
          <Picture name="eyes" sizes={['100vw', '165vw']} />
          <span className="nef-eye">
            <span className="nef-pupil" />
          </span>
          <span className="nef-eye">
            <span className="nef-pupil" />
          </span>
        </div>
      </div>
      <ul>
        {before.facts.map(({ title, text }) => (
          <li key={title}>
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
