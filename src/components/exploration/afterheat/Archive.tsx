import { useState, type CSSProperties } from 'react';
import { afterheat } from '@/content/explorations/afterheat';
import { Label, Lines } from './parts';

/** The older work: its years open in place, each colder than the one before. */
export function Archive() {
  const [open, setOpen] = useState(false);
  const { archive } = afterheat;
  return (
    <div className="heat-archive">
      <h3 className="heat-type" data-enter="cool">
        <Lines of={archive.title} />
      </h3>
      <p className="heat-lead">{archive.text}</p>
      <button
        type="button"
        className="heat-button"
        data-tone="outline"
        aria-expanded={open}
        aria-controls="heat-years"
        onClick={() => setOpen(!open)}
      >
        <Label>{open ? archive.close : archive.open}</Label>
      </button>
      <dl id="heat-years" className="heat-years" aria-label={archive.label} hidden={!open}>
        {archive.years.map(({ year, names }, i) => (
          <div key={year} style={{ '--i': i } as CSSProperties}>
            <dt>{year}</dt>
            <dd className="heat-type">
              {names.map((name) => (
                <span key={name}>{name} </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
