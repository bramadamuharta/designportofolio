import { useRef, type CSSProperties, type PointerEvent, type ReactNode } from 'react';

/** What stands in a button: its words and an arrow. */
export function Label({ children, arrow = true }: { children: ReactNode; arrow?: boolean }) {
  return (
    <>
      <span>{children}</span>
      {arrow && (
        <svg viewBox="0 0 16 16" width={16} height={16} aria-hidden="true" className="heat-arrow">
          <path d="M3 13 13 3M5 3h8v8" />
        </svg>
      )}
    </>
  );
}

export const Lines = ({ of }: { of: readonly string[] }) =>
  of.map((line, i) => (
    <span key={line} className="heat-line">
      {line}
      {i < of.length - 1 ? ' ' : null}
    </span>
  ));

/**
 * Letters with warmth in them (`className` says which picture of it). They are cold at
 * first, warm up with the page, and once more under the pointer.
 */
export function HeatLetters({ of, className }: { of: readonly string[]; className: string }) {
  const spot = useRef<HTMLSpanElement>(null);
  const follow = (event: PointerEvent<HTMLSpanElement>) => {
    const { left, top } = event.currentTarget.getBoundingClientRect();
    spot.current!.style.setProperty('--x', `${event.clientX - left}px`);
    spot.current!.style.setProperty('--y', `${event.clientY - top}px`);
    spot.current!.dataset.on = '';
  };
  const layer = (kind: string) =>
    of.map((line, i) => (
      <span key={line} className={kind} style={{ '--i': i } as CSSProperties}>
        {line}
        {i < of.length - 1 ? ' ' : null}
      </span>
    ));
  return (
    <span
      className={`heat-letters ${className}`}
      onPointerMove={follow}
      onPointerLeave={() => delete spot.current!.dataset.on}
    >
      <span className="heat-cold">{layer('heat-line')}</span>
      <span aria-hidden="true" className="heat-warmth">
        {layer('heat-line')}
      </span>
      <span ref={spot} aria-hidden="true" className="heat-spot">
        {layer('heat-line')}
      </span>
    </span>
  );
}
