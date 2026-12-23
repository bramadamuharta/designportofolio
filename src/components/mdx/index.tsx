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
import { Day } from '@/components/case/Day';
import {
  Beside,
  FadingStars,
  Findings,
  HandOffs,
  Obstacle,
  Decisions,
  Methods,
  Weighed,
  Ending,
  InAndOut,
  Places,
  Relay,
  Results,
} from '@/components/case/Story';

/**
 * Components available inside every .mdx file without an import, plus the
 * element overrides that give Markdown output the same typography as the rest
 * of the site.
 */
export const mdxComponents: MDXComponents = {
  h2: (props) => (
    <h2
      className="mt-16 mb-4 text-center font-tall text-[clamp(2.25rem,1.6rem+2vw,3.25rem)] leading-none font-light uppercase"
      {...props}
    />
  ),
  h3: (props) => (
    <h3
      className="mt-14 mb-4 text-center font-tall text-[clamp(1.75rem,1.4rem+1vw,2.25rem)] leading-tight font-bold uppercase"
      {...props}
    />
  ),
  // The page reads down one centred column (Brama, 2026-12-18).
  p: (props) => (
    <p className="mx-auto my-5 max-w-[38rem] text-center text-lg/relaxed text-ink" {...props} />
  ),
  ul: (props) => <ul className="my-5 list-disc space-y-2 pl-6 text-lg/relaxed" {...props} />,
  ol: (props) => <ol className="my-5 list-decimal space-y-2 pl-6 text-lg/relaxed" {...props} />,
  blockquote: (props) => (
    <blockquote className="my-8 border-l-2 border-sunlight pl-5 text-xl/relaxed" {...props} />
  ),
  // Markdown's rule renders as space: a break in the text, with no line drawn.
  hr: () => <div role="separator" className="h-14" />,
  a: (props) => (
    <a
      className="underline decoration-starlight-quiet underline-offset-4 hover:decoration-starlight"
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
  Beside,
  Relay,
  Findings,
  Places,
  HandOffs,
  Day,
  Obstacle,
  Decisions,
  Methods,
  Weighed,
  Ending,
  InAndOut,
  FadingStars,
  Results,
};
