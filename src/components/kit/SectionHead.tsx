import type { ReactNode } from 'react';

type SectionHeadProps = {
  /** Heading level; sections on a page are h2. */
  level?: 2 | 3;
  id?: string;
  /** The title in white. */
  title: ReactNode;
  /**
   * The slate line that carries the section's message. Reading only these
   * lines down a case study should tell the story.
   */
  line?: ReactNode;
  /**
   * The section's name in lime, set in sentence case at reading size — the
   * Figma eyebrow ("01 · CASE BRIEF") with the tiny tracked mono capitals and
   * the index number taken out (house rules). It is part of the heading, so a
   * screen reader hears "Case brief: Background".
   */
  kicker?: string;
  className?: string;
};

/**
 * Every section opens the same way: a big hand-lettered title and, under it,
 * one slate line. Patrick Hand for the title is the one face on the page that
 * is not the text face; the paper artefacts carry their own hands.
 */
export function SectionHead({ level = 2, id, title, line, kicker, className = '' }: SectionHeadProps) {
  const Heading = level === 2 ? 'h2' : 'h3';
  return (
    <header className={className}>
      <Heading id={id} className="font-title text-head leading-[1] tracking-[-0.01em] text-ink">
        {kicker ? (
          <span className="mb-3 block font-sans text-[1rem] leading-snug font-semibold tracking-normal text-accent">
            {kicker}
            <span className="sr-only">: </span>
          </span>
        ) : null}
        {title}
      </Heading>
      {line ? (
        <p className="mt-3 max-w-[38ch] font-title text-lead leading-[1.15] text-slate">{line}</p>
      ) : null}
    </header>
  );
}
