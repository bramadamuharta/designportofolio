import type { MDXComponents } from 'mdx/types';
import { Figure } from './Figure';
import { ImageCompare } from './ImageCompare';
import { Metric } from './Metric';
import { CaseFile } from '@/components/case/CaseFile';
import { CaseSection } from '@/components/case/CaseSection';
import { GoalCards, MethodChips, NoteList, ProblemCard, TapedPrint } from '@/components/case/Notes';
import { FlowSheet } from '@/components/case/FlowSheet';
import { ClueBoard } from '@/components/case/ClueBoard';
import { HmwBoard } from '@/components/case/HmwBoard';
import { EffortMatrix } from '@/components/case/EffortMatrix';
import { SolutionBlock } from '@/components/case/Solution';
import { Verdict } from '@/components/case/Verdict';

/**
 * Components available inside every .mdx file without an import, plus the
 * element overrides that give Markdown output the same typography as the rest
 * of the site.
 */
export const mdxComponents: MDXComponents = {
  h2: (props) => (
    <h2 className="mt-16 mb-4 text-2xl font-semibold tracking-tight sm:text-3xl" {...props} />
  ),
  h3: (props) => (
    <h3
      className="mt-14 mb-4 font-title text-[clamp(1.75rem,1.4rem+1vw,2.25rem)] leading-tight text-ink"
      {...props}
    />
  ),
  p: (props) => <p className="my-5 max-w-[66ch] text-lg/relaxed text-ink" {...props} />,
  ul: (props) => <ul className="my-5 list-disc space-y-2 pl-6 text-lg/relaxed" {...props} />,
  ol: (props) => <ol className="my-5 list-decimal space-y-2 pl-6 text-lg/relaxed" {...props} />,
  blockquote: (props) => (
    <blockquote className="my-8 border-l-2 border-accent pl-5 text-xl/relaxed italic" {...props} />
  ),
  // Markdown's rule renders as space: a break in the text, with no line drawn.
  hr: () => <div role="separator" className="h-14" />,
  a: (props) => (
    <a
      className="underline decoration-slate underline-offset-4 hover:decoration-accent"
      {...props}
    />
  ),
  // Markdown images cannot carry a size, so case studies use <Figure> instead
  // (src/content/case-studies.test.ts fails on one); this is only a fallback.
  img: (props) => (
    <img loading="lazy" decoding="async" className="my-8 w-full rounded-lg" {...props} />
  ),

  Figure,
  ImageCompare,
  Metric,
  CaseFile,
  CaseSection,
  GoalCards,
  ProblemCard,
  TapedPrint,
  NoteList,
  MethodChips,
  FlowSheet,
  ClueBoard,
  HmwBoard,
  EffortMatrix,
  SolutionBlock,
  Verdict,
};
