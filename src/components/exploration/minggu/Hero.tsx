import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { minggu } from '@/content/explorations/minggu';
import { blink } from './cat';
import { swash, word } from './letters';
import { Label, Lines, Picture } from './parts';

/** Between two blinks of his own, ms. */
const BLINKS = 6200;
/** How long his answer stands, ms. */
const ANSWER = 3600;

/**
 * The first screen: Oyen comes up from under the table, in front of the word. The room is
 * one photograph; `booth` covers him in it until his cut-out has taken his place, and
 * his cup (`mug`) stands in front of both.
 */
export function Hero({ reduced }: { reduced: boolean }) {
  const root = useRef<HTMLElement>(null);
  const lids = useRef<HTMLDivElement>(null);
  const [pets, setPets] = useState(0);
  const [answering, setAnswering] = useState(false);
  const { hero } = minggu;

  useEffect(() => {
    if (reduced) return;
    let seen = false;
    const watcher = new IntersectionObserver(([entry]) => (seen = entry!.isIntersecting));
    watcher.observe(root.current!);
    const timer = setInterval(() => {
      if (seen && !document.hidden) blink(lids.current!);
    }, BLINKS);
    return () => {
      watcher.disconnect();
      clearInterval(timer);
    };
  }, [reduced]);

  useEffect(() => {
    if (!pets) return;
    const timer = setTimeout(() => setAnswering(false), ANSWER);
    return () => clearTimeout(timer);
  }, [pets]);

  const pet = () => {
    if (!reduced) blink(lids.current!, true);
    setPets(pets + 1);
    setAnswering(true);
  };
  const note = answering ? hero.answers[(pets - 1) % hero.answers.length]! : hero.note;

  return (
    <section ref={root} id="top" className="minggu-hero" aria-labelledby="minggu-title">
      <div className="minggu-scene">
        <Picture first name="room" alt="" sizes={['112vw', '237vw']} />
        <Picture first name="booth" alt="" sizes={['44vw', '93vw']} />
      </div>
      <span className="minggu-dusk" aria-hidden="true" />
      <svg viewBox={`0 0 ${word.width} ${word.height}`} aria-hidden="true" className="minggu-word">
        {word.letters.map((d, i) => (
          <path key={i} d={d} style={{ '--i': i } as CSSProperties} />
        ))}
      </svg>
      <svg
        viewBox={`0 0 ${swash.width} ${swash.height}`}
        preserveAspectRatio="none"
        aria-hidden="true"
        className="minggu-swash"
      >
        <path d={swash.d} />
      </svg>
      <div className="minggu-scene">
        <div className="minggu-well">
          <div className="minggu-cat">
            <Picture first name="oyen" alt={hero.alt} sizes={['41vw', '86vw']} />
            <div className="minggu-lids">
              <div ref={lids}>
                <Picture first name="lids" alt="" sizes={['102vw', '216vw']} className="" />
              </div>
            </div>
          </div>
        </div>
        <Picture first name="mug" alt="" sizes={['16vw', '34vw']} />
        <Picture key={pets} first name="steam" alt="" sizes={['10vw', '20vw']} />
        <button type="button" className="minggu-pet" aria-label={hero.pet} onClick={pet} />
      </div>
      <div className="minggu-copy">
        <h1 id="minggu-title" className="minggu-title">
          <Lines of={hero.title} />
        </h1>
        <p className="minggu-lead">{hero.text}</p>
        <a href="#close" className="minggu-button" data-tone="cherry">
          <Label>{minggu.bookTable}</Label>
        </a>
      </div>
      <p className="minggu-note minggu-hand" aria-live="polite">
        <span key={answering ? pets : 0} className="minggu-written">
          <Lines of={note} />
        </span>
      </p>
    </section>
  );
}
