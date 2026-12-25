import { useRef, type PointerEvent } from 'react';
import { lumen } from '@/content/explorations/lumen';
import { Picture } from './parts';

const { markets } = lumen;

const Light = () => <span className="lumen-glow" aria-hidden="true" />;

/** The four markets on dark panes. A soft light follows the mouse across all of them. */
export function Markets() {
  const panes = useRef<HTMLUListElement>(null);
  const light = ({ pointerType, clientX, clientY }: PointerEvent) => {
    if (pointerType !== 'mouse') return;
    for (const pane of panes.current!.children as HTMLCollectionOf<HTMLElement>) {
      const { left, top } = pane.getBoundingClientRect();
      (pane.lastElementChild as HTMLElement).style.transform =
        `translate(${clientX - left}px, ${clientY - top}px)`;
    }
  };

  return (
    <section id="markets" className="lumen-markets" aria-labelledby="lumen-markets">
      <h2 id="lumen-markets" className="lumen-title" data-enter="title">
        {markets.title}
      </h2>
      <ul ref={panes} onPointerMove={light} data-enter="panes">
        <li className="lumen-pane" data-market="gold">
          <Picture name="gold" alt={markets.gold.alt} sizes={['42vw', '80vw']} />
          <h3>{markets.gold.name}</h3>
          <p>{markets.gold.text}</p>
          <p className="lumen-value">
            <b>{markets.gold.value}</b> <span>{markets.gold.note}</span>
          </p>
          <Light />
        </li>
        {markets.others.map(({ picture, name, text, value, note, alt }) => (
          <li key={name} className="lumen-pane">
            <Picture name={picture} alt={alt} sizes={['14vw', '30vw']} className="lumen-thing" />
            <h3>{name}</h3>
            <p>{text}</p>
            <p className="lumen-value">
              <b>{value}</b> <span>{note}</span>
            </p>
            <Light />
          </li>
        ))}
      </ul>
    </section>
  );
}
