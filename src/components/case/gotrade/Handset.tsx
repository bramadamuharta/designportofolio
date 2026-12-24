import type { ReactNode } from 'react';
import { useScale } from '../play';
import { Notch } from '../tracker/parts';
import { SCREEN } from './scenes';
import '../tracker/tracker.css';
import './gotrade.css';

/**
 * The phone Gotrade's screens stand in, for all three of its case studies:
 * `screen` in it and anything that stands before it on top. It is a picture,
 * not an app to press; without a `label` it is hidden from screen readers, for
 * where the words beside it say the same.
 */
export function Handset({
  label,
  screen,
  className = '',
  children,
}: {
  label?: string;
  screen: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  const { frame } = useScale(SCREEN.width);
  return (
    <div
      className={`bb-device ${className}`}
      data-ui
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      <i className="bb-key" />
      <i className="bb-key" />
      <i className="bb-key" />
      <i className="bb-key" />
      <div ref={frame} className="bb-frame">
        <div className="gt-app">
          {screen}
          <Notch />
        </div>
      </div>
      {children}
    </div>
  );
}

/** One of Brama's screens, in the app's own points. */
export function Screen({ src, height = SCREEN.height }: { src: string; height?: number }) {
  return (
    <img src={src} width={SCREEN.width} height={height} alt="" loading="lazy" decoding="async" />
  );
}
