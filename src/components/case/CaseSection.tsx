import type { ReactNode } from 'react';

type CaseSectionProps = {
  /** Anchor for the flight path, e.g. "background". */
  id: string;
  /** The chapter's short name, which the flight path lists: "Research". */
  kicker: string;
  /** "Research & insights". */
  title: string;
  /** The line carrying the chapter's message. Reading only these tells the story. */
  line: string;
  children: ReactNode;
};

/**
 * One chapter of a case study, out in the universe (Brama, 2026-12-18): each
 * chapter is a planet passed on the way out, Earth first; the planet itself
 * shows behind the page and in the flight path, so the heading carries only
 * the title and the line with the chapter's message. Under them every block
 * keeps the same width (the page's column) and the same gap (`.case-body`).
 * `data-case-section` is what the flight path and the planets behind read.
 */
export function CaseSection({ id, kicker, title, line, children }: CaseSectionProps) {
  return (
    <section
      id={id}
      tabIndex={-1}
      data-case-section={kicker}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-16 pt-[clamp(6rem,12vw,11rem)] outline-none [header+&]:pt-[clamp(4rem,7vw,6rem)]"
    >
      <h2
        id={`${id}-title`}
        className="mx-auto max-w-[18ch] text-center font-tall text-[clamp(3rem,1.5rem+5vw,6rem)] leading-[0.9] font-light text-balance uppercase"
      >
        {title}
      </h2>
      <p className="mx-auto mt-5 max-w-[30ch] text-center font-tall text-[clamp(1.375rem,1.2rem+0.5vw,1.75rem)] leading-[1.2] text-balance text-starlight-quiet">
        {line}
      </p>
      <div className="case-body mt-[clamp(3rem,5vw,4rem)]">{children}</div>
    </section>
  );
}
