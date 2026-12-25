import { useEffect, useRef, type CSSProperties } from 'react';
import { clevero, type FieldKey } from '@/content/explorations/clevero';
import { Lines, Pencil, Picture } from './parts';
import { drawPart, over, putAt, smooth } from './pencil';
import { Sky } from './Sky';

/** The pencil's line: in from the edge of the page, once round, and up. */
const LINE =
  'M0 212C14 206 28 190 36 150 48 96 94 76 106 110 118 150 58 164 40 128 20 84 60 60 86 0';
const DRAWING = { wait: 500, ms: 1700 };

/** What stands in the round mark of a lesson: to play, part way, finished. */
const Mark = ({ kind }: { kind: 'play' | 'part' | 'done' }) => (
  <svg viewBox="0 0 48 48" aria-hidden="true" className="clev-state" data-kind={kind}>
    <circle cx="24" cy="24" r={kind === 'part' ? 20 : 24} />
    {kind === 'play' && <path d="M19 16v17l14-8.5Z" />}
    {kind === 'part' && <circle cx="24" cy="24" r="20" pathLength={12} strokeDasharray="7 12" />}
    {kind === 'done' && <path d="m15 24.5 6.5 6.5L33 17.5" />}
  </svg>
);

export function Hero({
  moving,
  ready,
  onField,
}: {
  moving: boolean;
  ready: boolean;
  /** One of the cards was chosen: the catalogue below opens on its field. */
  onField: (field: FieldKey) => void;
}) {
  const line = useRef<SVGPathElement>(null);
  const pencil = useRef<SVGGElement>(null);
  const { hero } = clevero;

  useEffect(() => {
    if (!moving) return;
    const draw = (part: number, tilt = 0) => {
      const { x, y } = drawPart(line.current!, part);
      putAt(pencil.current!, x, y, ` rotate(${tilt.toFixed(2)})`);
    };
    draw(0);
    if (!ready) return;
    const { wait, ms } = DRAWING;
    return over(wait + ms, (t) => {
      const part = Math.max(0, (t * (wait + ms) - wait) / ms);
      draw(smooth(part), Math.sin(part * 26) * 5 * (1 - part));
    });
  }, [moving, ready]);

  return (
    <section id="top" className="clev-hero" aria-labelledby="clev-title">
      <Sky name="hero" moving={moving && ready} />
      <svg viewBox="0 0 320 400" aria-hidden="true" className="clev-scribble">
        <path
          ref={line}
          className="clev-line-drawn"
          d={LINE}
          pathLength={1}
          transform="translate(0 170)"
        />
        <g transform="translate(0 170)">
          <Pencil ref={pencil} width={211} />
        </g>
      </svg>
      <Picture first name="cap" alt="" sizes={['15vw', '27vw']} />
      <div className="clev-intro">
        <h1 id="clev-title" className="clev-title">
          <Lines of={hero.title} />
        </h1>
        <p className="clev-lead">
          <Lines of={hero.text} />
        </p>
        <div className="clev-actions">
          <a href="#courses" className="clev-button" data-tone="sun">
            {hero.browse}
          </a>
          <a href="#lesson" className="clev-button" data-tone="white">
            {hero.try}
          </a>
        </div>
      </div>
      <ul className="clev-fields">
        {hero.cards.map(({ field, name, text, lesson, state, mark }, i) => (
          <li key={field} style={{ '--i': i } as CSSProperties}>
            <a href="#courses" onClick={() => onField(field)} data-field={field}>
              <span className="clev-card">
                <span className="clev-student">
                  <Picture first name={field} alt="" sizes={['30vw', '72vw']} />
                </span>
                <span className="clev-now">
                  <Mark kind={mark} />
                  <span>
                    <b>{lesson}</b> <span>{state}</span>
                  </span>
                </span>
              </span>
              <strong className="clev-name">{name}</strong>{' '}
              <span className="clev-text">{text}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
