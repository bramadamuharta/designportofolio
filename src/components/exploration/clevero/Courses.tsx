import type { CSSProperties } from 'react';
import { clevero, type Course, type FieldKey } from '@/content/explorations/clevero';
import { App } from './App';
import { shelfFor } from './shelf';
import { CourseMark } from './icons';
import { Lines, Picture } from './parts';

const { courses } = clevero;

const Front = ({ kind }: { kind: NonNullable<Course['front']> }) => {
  if (kind === 'jars') return <Picture name="jars" alt="" sizes={['37vw', '80vw']} />;
  if (kind === 'app') return <App />;
  return (
    <span className="clev-pots">
      <Picture name="ceramics" alt="" sizes={['31vw', '72vw']} />
      {courses.tags.map((tag) => (
        <span key={tag}>{tag}</span>
      ))}
    </span>
  );
};

/** The catalogue. Another field is another shelf: the old one goes, the new one is put out. */
export function Courses({
  field,
  onField,
}: {
  field: FieldKey;
  onField: (field: FieldKey) => void;
}) {
  const { front, rows } = shelfFor(field);
  return (
    <section id="courses" className="clev-courses" aria-labelledby="clev-courses">
      <h2 id="clev-courses" className="clev-title" data-enter="title">
        <Lines of={courses.title} />
      </h2>
      <div className="clev-filters" role="group" aria-label={courses.filterLabel}>
        {courses.fields.map(({ key, label }) => (
          <button key={key} type="button" aria-pressed={key === field} onClick={() => onField(key)}>
            {label}
          </button>
        ))}
      </div>
      <div className="clev-shelf" data-enter="shelf">
        <article key={front.name + field} className="clev-front" data-field={front.field}>
          <div className="clev-shown">
            <Front kind={front.front!} />
          </div>
          <h3 className="clev-name">{front.name}</h3>
          <p className="clev-text">{front.text}</p>
          <p className="clev-terms">
            <span>{front.size}</span> <b>{front.price}</b>
          </p>
        </article>
        <ul key={field} className="clev-rows" data-few={rows.length < 4 ? '' : undefined}>
          {rows.map(({ name, teacher, size, price, text, icon }, i) => (
            <li key={name} style={{ '--i': i } as CSSProperties}>
              <span className="clev-tile">
                <CourseMark name={icon} />
              </span>
              <div>
                <h3>{name}</h3>
                {rows.length < 4 ? <p>{text}</p> : null}
                <p>
                  {courses.with} {teacher}
                </p>
                <p>{size}</p>
              </div>
              <b>{price}</b>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
