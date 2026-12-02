import type { CSSProperties, ElementType, ReactNode } from 'react';
import { Tape } from './Fastener';

type PaperProps = {
  as?: ElementType;
  /** Ruled lines; `no-margin` drops the red margin line. */
  ruled?: boolean | 'no-margin';
  /** Pitch of the ruled lines in px; handwriting set on it uses the same leading. */
  rule?: number;
  /** Where the first rule falls, in px from the top. */
  ruleStart?: number;
  /** Position of the red margin line, in px from the left. */
  marginX?: number;
  /** Degrees. */
  tilt?: number;
  /** A strip of washi tape across the top edge. */
  taped?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
};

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
  className = '',
  style,
  children,
}: PaperProps) {
  const vars = {
    '--rule': `${rule}px`,
    '--rule-start': `${ruleStart}px`,
    '--margin-x': `${marginX}px`,
    '--tilt': `${tilt}deg`,
    ...style,
  } as CSSProperties;

  return (
    <Tag
      className={`paper tilt ${className}`}
      data-ruled={ruled === 'no-margin' ? 'no-margin' : ruled ? '' : undefined}
      style={vars}
    >
      {taped ? <Tape className="-top-5 left-[calc(50%-77px)] rotate-4" /> : null}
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
    <Tag className={`hand ${soft ? 'text-paper-ink-soft' : 'text-paper-ink'} ${className}`}>{children}</Tag>
  );
}
