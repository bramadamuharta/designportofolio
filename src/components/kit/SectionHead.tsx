import type { ReactNode } from 'react';

type SectionHeadProps = {
  /** Heading level; sections on a page are h2. */
  level?: 2 | 3;
  id?: string;
  /** The title in white. */
  title: ReactNode;
  /** The title's second half in slate — on its own line (`stack`) or the same one. */
  soft?: ReactNode;
  layout?: 'stack' | 'inline';
  /** Size: `display` for sections, `giant` for the footer's closing line. */
  size?: 'display' | 'giant';
  /**
   * The slate line that carries the section's message (case studies). Reading
   * only these lines down a case study should tell the story.
   */
  line?: ReactNode;
  /**
   * The section's name in the accent yellow, set in sentence case at reading size — the
   * Figma eyebrow ("01 · CASE BRIEF") with the tiny tracked mono capitals and
   * the index number taken out (house rules). It is part of the heading, so a
   * screen reader hears "Case brief: Background".
   */
  kicker?: string;
  /** Sits on the far side of the title, bottom-aligned: a call to action or a range. */
  aside?: ReactNode;
  className?: string;
};

/**
 * Every section opens the same way — Figma's section header: a very large
 * title in Caveat, white, with its second half in slate, and on the far side
 * one action or one fact. On a phone the aside drops under the title.
 */
export function SectionHead({
  level = 2,
  id,
  title,
  soft,
  layout = 'stack',
  size = 'display',
  line,
  kicker,
  aside,
  className = '',
}: SectionHeadProps) {
  const Heading = level === 2 ? 'h2' : 'h3';
  const sizeClass =
    size === 'giant'
      ? 'text-giant leading-[0.92] tracking-[-0.01em]'
      : 'text-display leading-none tracking-[-0.01em]';

  return (
    <header
      className={`flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between ${className}`}
    >
      <div>
        <Heading id={id} className={`font-display font-normal text-balance text-ink ${sizeClass}`}>
          {kicker ? (
            <span className="mb-4 block font-sans text-[1rem] leading-snug font-semibold tracking-normal text-accent">
              {kicker}
              <span className="sr-only">: </span>
            </span>
          ) : null}
          {title}
          {soft ? (
            <>
              {layout === 'stack' ? <br /> : ' '}
              <span className="text-slate">{soft}</span>
            </>
          ) : null}
        </Heading>
        {line ? (
          <p className="mt-4 max-w-[38ch] font-title text-lead leading-[1.15] text-slate">{line}</p>
        ) : null}
      </div>
      {aside ? <div className="shrink-0 sm:pb-3">{aside}</div> : null}
    </header>
  );
}
