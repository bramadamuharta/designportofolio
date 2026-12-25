import { useRef, useState } from 'react';
import { lumen } from '@/content/explorations/lumen';
import { Picture, useCrystal } from './parts';

const { end } = lumen;

/** The end: a real switch, whose knob is the crystal. */
export function Switch({ moving }: { moving: boolean }) {
  const [on, setOn] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const control = useRef<HTMLButtonElement>(null);
  const { state, crystal } = useCrystal(canvas, moving, async (place) => {
    const { makeKnob } = await import('./knob');
    // Pressed while the glass was still on its way, it comes in where it should stand.
    const { current: button } = control;
    return makeKnob(place, button!, () => button!.ariaChecked === 'true');
  });
  const turn = () => {
    setOn(!on);
    crystal.current?.turn(!on);
  };
  return (
    <section className="lumen-end" aria-labelledby="lumen-end" data-on={on ? '' : undefined}>
      <h2 id="lumen-end" className="lumen-display" data-enter="title">
        {end.title}
      </h2>
      <button
        ref={control}
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={end.control}
        className="lumen-switch"
        data-crystal={state}
        onClick={turn}
      >
        <Picture name="switch-off" alt="" sizes={['100vw', '120vw']} className="lumen-off" />
        <Picture name="switch-on" alt="" sizes={['100vw', '120vw']} className="lumen-on" />
        <canvas ref={canvas} aria-hidden="true" />
      </button>
      <p className="lumen-lead">{end.text}</p>
      <div className="lumen-actions">
        <a href="#loss" className="lumen-button" data-tone="quiet">
          {lumen.practise}
        </a>
        <a href="#devices" className="lumen-button">
          {lumen.getApp}
        </a>
      </div>
    </section>
  );
}
