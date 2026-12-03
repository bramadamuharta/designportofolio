import { createContext, use } from 'react';
import type { CaseStudy } from '@/content';

/**
 * The case study being read. The page provides it, so blocks written in the
 * .mdx body (the case file cover, the next-case bar) read the frontmatter
 * instead of repeating it in prose.
 */
export const CaseContext = createContext<CaseStudy | null>(null);

export function useCase(): CaseStudy {
  const entry = use(CaseContext);
  if (!entry) throw new Error('Case study blocks must render inside a case study page.');
  return entry;
}

/**
 * Called by the cover once its arrival animation has finished (or straight
 * away under reduced motion). Until then the page keeps everything but the
 * cover hidden, so nothing shows before the folder has settled.
 */
export const CaseArrivalContext = createContext<() => void>(() => {});

/** A picture handed to a case block from the .mdx file (imported, never a string path). */
export type CaseImage = {
  src: string;
  srcSet?: string;
  sizes?: string;
  width: number;
  height: number;
  alt: string;
};

/** A screen recording handed to a case block from the .mdx file. */
export type CaseVideo = {
  src: string;
  poster: string;
  width: number;
  height: number;
  /** What the recording shows, for screen readers. */
  label: string;
};
