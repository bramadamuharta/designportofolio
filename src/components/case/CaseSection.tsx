import type { ReactNode } from 'react';
import { SectionHead } from '@/components/kit/SectionHead';

type CaseSectionProps = {
  /** Anchor for the case index, e.g. "brief". */
  id: string;
  /** The section's name, which the case index lists too: "Case brief". */
  kicker: string;
  /** "Background". */
  title: string;
  /** The slate line carrying the section's message. Reading only these tells the story. */
  line: string;
  children: ReactNode;
};

/**
 * The first chapter sits closer to the cover folder than chapters sit to each
 * other (`header+&`), so the folder reads as the page's opening.
 *
 * One chapter of a case study (Figma 71:941 / case study v2): kicker, title
 * and slate message line, then the chapter's blocks. `data-case-section` is
 * what the sticky case index reads, so a section is listed there as soon as it
 * exists in the .mdx file.
 */
export function CaseSection({ id, kicker, title, line, children }: CaseSectionProps) {
  return (
    <section
      id={id}
      tabIndex={-1}
      data-case-section={kicker}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-28 pt-[clamp(5rem,9vw,9rem)] outline-none xl:ml-[13.5rem] [header+&]:pt-[clamp(3rem,5vw,4.5rem)]"
    >
      <SectionHead id={`${id}-title`} kicker={kicker} title={title} line={line} />
      <div className="mt-[clamp(2rem,4vw,3.5rem)]">{children}</div>
    </section>
  );
}
