import type { CSSProperties, ElementType, ReactNode } from 'react';
import { Tape } from './Fastener';

type PaperProps = {
  as?: ElementType;
  /** Ruled lines; `no-margin` drops the red margin line. */
  ruled?: boolean | 'no-margin';
  /** Pitch of the ruled lines in px; handwriting set on it uses the same leading. */
  rule?: number | string;
  /** Where the first rule falls, from the top (px number or CSS length). */
  ruleStart?: number | string;
  /** Position of the red margin line from the left (px number or CSS length). */
  marginX?: number | string;
  /** Degrees. */
  tilt?: number;
  /** A strip of washi tape across the top edge; a string places it (classes). */
  taped?: boolean | string;
  tapeWidth?: number;
  /** Degrees. */
  tapeRotate?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
};

const len = (v: number | string) => (typeof v === 'number' ? `${v}px` : v);

/**
 * A sheet of paper: the letter on the About call to action, the intro note in
 * the hero. Cream ground, navy ink, optional ruled lines and margin line, a
 * real shadow because it really lifts off the page. taste-skill-ignore
 */
export function Paper({
  as: Tag = 'div',
  ruled = false,
  rule = 46,
  ruleStart = 118,
  marginX = 78,
  tilt = 0,
  taped = false,
  tapeWidth,
  tapeRotate = 4,
  className = '',
  style,
  children,
}: PaperProps) {
  const vars = {
    '--rule': len(rule),
    '--rule-start': len(ruleStart),
    '--margin-x': len(marginX),
    '--tilt': `${tilt}deg`,
    ...style,
  } as CSSProperties;

  return (
    <Tag
      className={`paper tilt ${className}`}
      data-ruled={ruled === 'no-margin' ? 'no-margin' : ruled ? '' : undefined}
      style={vars}
    >
      {taped ? (
        <Tape
          width={tapeWidth}
          rotate={tapeRotate}
          className={typeof taped === 'string' ? taped : '-top-5 left-[calc(50%-77px)]'}
        />
      ) : null}
      {children}
    </Tag>
  );
}

/**
 * Handwriting set on a ruled sheet. The leading comes from the sheet's
 * `--rule`, so every line lands on a rule. `soft` is the second voice — the
 * lighter ink Figma uses for the afterthought.
 */
export function Hand({
  as: Tag = 'p',
  soft = false,
  className = '',
  children,
}: {
  as?: ElementType;
  soft?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Tag className={`hand ${soft ? 'text-paper-ink-soft' : 'text-paper-ink'} ${className}`}>
      {children}
    </Tag>
  );
}
