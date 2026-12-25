import { useEffect, useRef, useState } from 'react';
import { minggu } from '@/content/explorations/minggu';
import { purr } from './cat';
import { Lines, Picture } from './parts';

const { oyen } = minggu;
/** How long he is heard, ms. */
const PURR = 2200;

/** Oyen lets himself fall onto his own name, which gives under him; then he sleeps. */
export function Manager({ reduced }: { reduced: boolean }) {
  const cat = useRef<HTMLDivElement>(null);
  const [strokes, setStrokes] = useState(0);
  const [heard, setHeard] = useState(false);

  useEffect(() => {
    if (!strokes) return;
    const timer = setTimeout(() => setHeard(false), PURR);
    return () => clearTimeout(timer);
  }, [strokes]);

  const stroke = () => {
    if (!reduced) purr(cat.current!);
    setStrokes(strokes + 1);
    setHeard(true);
  };

  return (
    <section id="oyen" className="minggu-manager" aria-labelledby="minggu-oyen">
      <div className="minggu-copy" data-enter="rise">
        <h2 id="minggu-oyen" className="minggu-title">
          {oyen.title}
        </h2>
        <p className="minggu-text">{oyen.text}</p>
      </div>
      <p className="minggu-hand minggu-terms" data-enter="write">
        <span className="minggu-written">
          <Lines of={oyen.note} />
        </span>
      </p>
      <div className="minggu-bed" data-enter="bed">
        <span className="minggu-title" aria-hidden="true">
          {oyen.name}
        </span>
        <div className="minggu-fall">
          <div className="minggu-breath">
            <div ref={cat}>
              <Picture name="nap" alt={oyen.alt} sizes={['64vw', '69vw']} />
            </div>
          </div>
        </div>
        <button type="button" className="minggu-pet" aria-label={oyen.pet} onClick={stroke} />
        <span className="minggu-hand minggu-purr" aria-live="polite">
          {heard ? (
            <span key={strokes} className="minggu-written">
              {oyen.purr}
            </span>
          ) : null}
        </span>
      </div>
    </section>
  );
}
