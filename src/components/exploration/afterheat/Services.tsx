import { useState, type PointerEvent } from 'react';
import { afterheat } from '@/content/explorations/afterheat';
import { Glass } from './Glass';

type Key = (typeof afterheat.services.items)[number]['key'];

/** The five things the studio does: the chosen one is hot, and its picture warms up. */
export function Services() {
  const { title, first, items } = afterheat.services;
  const [chosen, setChosen] = useState<Key>(first);
  const now = items.find(({ key }) => key === chosen)!;
  const point = (event: PointerEvent, key: Key) => {
    if (event.pointerType === 'mouse') setChosen(key);
  };
  return (
    <section id="services" className="heat-services" aria-labelledby="heat-services">
      <div>
        <h2 id="heat-services" className="heat-small-title">
          {title}
        </h2>
        <ul>
          {items.map(({ key, name }) => (
            <li key={key}>
              <button
                type="button"
                className="heat-type"
                aria-pressed={key === chosen}
                onClick={() => setChosen(key)}
                onPointerEnter={(event) => point(event, key)}
              >
                {name}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="heat-service" aria-live="polite">
        <Glass name={now.picture} alt="" sizes={['39vw', '90vw']} />
        <div key={chosen} className="heat-service-words">
          <h3 className="heat-name">{now.name}</h3>
          <p>{now.text}</p>
        </div>
      </div>
    </section>
  );
}
