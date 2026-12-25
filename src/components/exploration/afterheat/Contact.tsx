import { useContext, useEffect, useReducer, useRef, useState, type KeyboardEvent } from 'react';
import { afterheat } from '@/content/explorations/afterheat';
import { COOL, Glass, LiveContext } from './Glass';
import { hold, idle } from './hold';
import { Label, Lines } from './parts';

/** Holding for less than this was a tap, ms. */
const TAP = 260;
/** How long the hand takes to warm up, and to cool, ms. */
const WARMING = 2000;
const COOLING = 3200;
/** How long it stays warm once let go, ms. */
const RESTS = 3600;

/** The end: the same hand, gone cold, and a button that warms it up again while held. */
export function Contact() {
  const live = useContext(LiveContext);
  const [{ phase, held }, send] = useReducer(hold, idle);
  const [started, setStarted] = useState(false);
  const pressed = useRef(0);
  const { contact, start } = afterheat;
  const hot = phase === 'warming' || phase === 'warm';

  useEffect(() => {
    // Without the painted picture there is nothing to wait for.
    if (live) return;
    if (phase === 'warming') send('hot');
    if (phase === 'cooling') send('cold');
  }, [live, phase]);
  useEffect(() => {
    if (phase !== 'warm' || held) return;
    const timer = setTimeout(() => send('rest'), RESTS);
    return () => clearTimeout(timer);
  }, [phase, held]);

  const press = () => {
    pressed.current = performance.now();
    send('press');
  };
  const letGo = () => {
    if (!pressed.current) return;
    send(performance.now() - pressed.current < TAP ? 'tap' : 'release');
    pressed.current = 0;
  };
  const isPress = ({ key }: KeyboardEvent) => key === ' ' || key === 'Enter';
  const label = phase === 'warm' ? 'warm' : phase === 'warming' ? 'warming' : 'cold';

  return (
    <section id="contact" className="heat-contact" aria-labelledby="heat-contact" data-warms>
      <Glass
        name="hand"
        alt={contact.alt}
        sizes={['70vw', '116vw']}
        warmth={hot ? 1 : COOL}
        pace={(hot ? WARMING : COOLING) / (1 - COOL)}
        onHot={() => send('hot')}
        onCold={() => send('cold')}
      />
      <h2 id="heat-contact" className="heat-type" data-warm={phase === 'warm' ? '' : undefined}>
        <span>
          <Lines of={contact.cold} />
        </span>
        <span aria-hidden="true">
          <Lines of={contact.warm} />
        </span>
      </h2>
      <p className="heat-lead">{contact.text}</p>
      <div className="heat-actions">
        <button
          type="button"
          className="heat-button"
          aria-live="polite"
          onClick={() => setStarted(true)}
        >
          <Label>{started ? contact.started : start}</Label>
        </button>
        <button
          type="button"
          className="heat-button heat-hold"
          data-tone="outline"
          data-phase={phase}
          aria-live="polite"
          onPointerDown={(event) => event.button === 0 && press()}
          onPointerUp={letGo}
          onPointerLeave={letGo}
          onPointerCancel={letGo}
          onBlur={letGo}
          onContextMenu={(event) => event.preventDefault()}
          onKeyDown={(event) => {
            if (!isPress(event)) return;
            event.preventDefault();
            if (!event.repeat) press();
          }}
          onKeyUp={(event) => {
            if (!isPress(event)) return;
            event.preventDefault();
            letGo();
          }}
          // A screen reader's own press comes as a click and nothing else.
          onClick={(event) => {
            if (event.detail) return;
            send('press');
            send('tap');
          }}
        >
          <Label arrow={false}>{contact.hold[label]}</Label>
        </button>
      </div>
    </section>
  );
}
