import { use, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { animate, useReducedMotion } from 'motion/react';
import { caseStudyUi } from '@/content/site';
import { useI18n } from '@/lib/i18n';
import { KRAFT, KRAFT_EDGE, KRAFT_TAB, kraftBoard } from '@/components/work/CaseFolder';
import { CaseArrivalContext, useCase, type CaseImage } from './CaseContext';
import { ease } from '@/lib/motion';

/**
 * The cover of a case study — Figma "Open case folder (summary)" (71:954): the
 * kraft folder lying open, the case sheet on the left with the file's facts,
 * one print clipped on the right. The facts come from the frontmatter; only
 * the picture and its caption are given in the .mdx file.
 *
 * Changes from Figma (house rules): no "CASE FILE No. 01" (index numbers), the
 * labels are Archivo in sentence case instead of mono capitals, and the
 * one-line outcome is handwritten in red under the facts (case study v2).
 *
 * Arrival (Brama, 2026-12-03): the page waits under a dark, blurred veil; the
 * folder appears filling the screen and shrinks into its place while the veil
 * lifts — the Back animation played forwards. Nothing else on the page moves.
 * Skipped under reduced motion.
 */

/**
 * The open folder's board: darker at its outer edges and dipping into the fold
 * down the middle, where the two halves meet.
 */
const openBoard = `linear-gradient(90deg, ${KRAFT_EDGE}, ${KRAFT} 4%, ${KRAFT} 44%, var(--kraft-fold) 49.2%, ${KRAFT} 50.8%, ${KRAFT} 96%, ${KRAFT_EDGE})`; // taste-skill-ignore: shading of the kraft fold

export function CaseFile({ image, caption }: { image: CaseImage; caption?: string }) {
  const entry = useCase();
  const { t } = useI18n();
  const reduced = useReducedMotion() ?? false;
  const folder = useRef<HTMLElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const [arriving, setArriving] = useState(!reduced);
  const arrived = use(CaseArrivalContext);

  useLayoutEffect(() => {
    const el = folder.current;
    if (reduced || !el) {
      setArriving(false);
      arrived();
      return;
    }
    const root = document.documentElement;
    const overflow = root.style.overflow;
    // The folder grows past the page while it is large: no scrollbars meanwhile.
    root.style.overflow = 'hidden';

    // Fill the screen: centre the folder on the viewport, scaled to cover it.
    const r = el.getBoundingClientRect();
    const scale = Math.max(window.innerWidth / r.width, window.innerHeight / r.height) * 1.04;
    const dx = window.innerWidth / 2 - (r.left + r.width / 2);
    const dy = window.innerHeight / 2 - (r.top + r.height / 2);
    const full = `translate(${dx}px, ${dy}px) scale(${scale})`;
    el.style.transformOrigin = '50% 50%';
    el.style.transform = full;
    el.style.opacity = '0';

    let stopped = false;
    const running: { stop: () => void }[] = [];
    const finish = () => {
      el.style.transform = '';
      el.style.opacity = '';
      el.style.transformOrigin = '';
      root.style.overflow = overflow;
    };
    void (async () => {
      const appear = animate(el, { opacity: [0, 1] }, { duration: 0.35, delay: 0.3 });
      running.push(appear);
      await appear;
      if (stopped) return;
      const shrink = animate(
        el,
        { transform: [full, 'translate(0px, 0px) scale(1)'] },
        { duration: 1.1, ease: ease.flight },
      );
      const lift = veil.current
        ? animate(
            veil.current,
            { opacity: [1, 0] },
            { duration: 0.7, delay: 0.45, ease: ease.standard },
          )
        : null;
      running.push(shrink, ...(lift ? [lift] : []));
      await Promise.all([shrink, lift]);
      if (stopped) return;
      finish();
      setArriving(false);
      arrived();
    })();

    return () => {
      stopped = true;
      running.forEach((a) => a.stop());
      finish();
    };
  }, [reduced, arrived]);

  const rows = [
    [caseStudyUi.subject, entry.subject],
    [caseStudyUi.role, entry.role],
    [caseStudyUi.client, entry.client],
    [
      caseStudyUi.duration,
      entry.duration ? `${entry.duration}, ${entry.year}` : String(entry.year),
    ],
    [caseStudyUi.platform, entry.platform],
    [caseStudyUi.tools, entry.tools?.join(', ')],
  ] as const;

  return (
    <>
      {arriving ? (
        <div
          ref={veil}
          aria-hidden="true"
          className="fixed inset-0 z-[55] bg-ground/70 backdrop-blur-md"
        />
      ) : null}
      {/* isolate: its own stacking context, so the back of the paper clip
          (negative z-index) goes behind the folder board but not behind the
          page's ground. */}
      <header ref={folder} className={`relative isolate pt-[2.125rem] ${arriving ? 'z-[56]' : ''}`}>
        {/* The tab, as on the folders of the Works page (on the back cover, just
            right of the fold); the board covers its foot. */}
        {entry.tags[0] ? (
          <div
            className="absolute top-0 left-[clamp(0.875rem,2.2vw,1.875rem)] flex h-12 min-w-[11rem] items-start rounded-t-[8px] px-5 pt-2.5 lg:left-[calc(50%+1.75rem)]"
            style={{ backgroundColor: KRAFT_TAB }}
          >
            <span className="text-[0.875rem] leading-none font-semibold text-kraft-ink">
              {entry.tags[0]}
            </span>
          </div>
        ) : null}

        {/* Stacked (phones) the folder is one flat board; open side by side
            (lg) it dips into the fold. */}
        <div
          className="relative grid rounded-[10px] [background-image:var(--flat)] shadow-letter lg:grid-cols-2 lg:[background-image:var(--open)]" /* taste-skill-ignore: the kraft folder is paper, it lifts off the ground */
          style={{ '--flat': kraftBoard, '--open': openBoard } as CSSProperties}
        >
          {/* The crease: darker on one side of the fold, a catch of light on the other. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-10 -translate-x-1/2 lg:block"
            style={{
              backgroundImage:
                'linear-gradient(90deg, transparent, rgb(74 58 28 / 0.12) 40%, rgb(74 58 28 / 0.28) 49%, rgb(255 246 222 / 0.35) 52%, transparent)', // token-ignore: drawn shading of the fold; taste-skill-ignore: the fold of the kraft folder
            }}
          />

          <div className="p-[clamp(0.875rem,2.2vw,1.875rem)] lg:pr-[clamp(1.75rem,3vw,3rem)]">
            <div className="paper rounded-[2px] px-[clamp(1.25rem,2.6vw,2.25rem)] py-[clamp(1.5rem,2.6vw,2rem)]">
              <h1 className="font-hand text-[clamp(2.5rem,1.7rem+2.8vw,3.75rem)] leading-[0.95] text-balance text-paper-ink">
                {entry.title}
              </h1>

              <dl className="mt-[clamp(1.5rem,3vw,2.25rem)]">
                {rows.map(([label, value]) =>
                  value ? (
                    <div
                      key={label.en}
                      className="grid items-baseline gap-1 border-b border-paper-ink/15 py-3 first:pt-0 sm:grid-cols-[minmax(5.5rem,9.5rem)_1fr] sm:gap-4" /* taste-skill-ignore: ruled form on the case sheet */
                    >
                      <dt className="text-small font-semibold text-paper-ink-soft">{t(label)}</dt>
                      <dd className="text-[1rem] leading-snug font-medium text-paper-ink">
                        {value}
                      </dd>
                    </div>
                  ) : null,
                )}
              </dl>

              {entry.outcome ? (
                <p className="mt-6 -rotate-1 font-hand text-[clamp(1.5rem,1.2rem+0.8vw,1.875rem)] leading-tight text-evidence">
                  {entry.outcome}
                </p>
              ) : null}
            </div>
          </div>

          {/* The print fills the right half and hangs from the folder's top
              edge on a paper clip centred on it, which grips the edge: its
              outer loop runs behind the folder board, its inner loop lies over
              the print (drawn twice: behind the board and in front). */}
          <figure className="relative self-start px-[clamp(0.875rem,2.2vw,1.875rem)] pb-[clamp(1.5rem,3vw,2.5rem)] lg:pt-4 lg:pl-[clamp(1.75rem,3vw,3rem)]">
            <div className="relative">
              <PaperClip part="back" />
              <div className="print -rotate-1 p-[2.2%] pb-4">
                <img
                  src={image.src}
                  srcSet={image.srcSet}
                  sizes={image.sizes ?? '(min-width: 64rem) 46vw, 92vw'}
                  width={image.width}
                  height={image.height}
                  alt={image.alt}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  className="block h-auto w-full rounded-[2px] bg-paper"
                />
                {caption ? (
                  <figcaption className="mt-3 px-1 text-small font-medium text-print-ink-soft">
                    {caption}
                  </figcaption>
                ) : null}
              </div>
              <PaperClip part="front" />
            </div>
          </figure>
        </div>
      </header>
    </>
  );
}

/** The paper clip's wire: inner prong, the bend over the top, outer loop. */
const WIRE = 'M10 30v41a5.5 5.5 0 0 0 11 0V14.5a8.5 8.5 0 0 0-17 0V75a11.5 11.5 0 0 0 23 0V25';
/** Only what lies in front of the print: the inner loop and the bend over the top. */
const FRONT = 'M10 30v41a5.5 5.5 0 0 0 11 0V14.5a8.5 8.5 0 0 0-17 0';

/**
 * The clip over the folder's top edge, drawn as `src/assets/fasteners/paper-clip.svg`
 * (same wire, same strokes) in two layers: `back` (the whole wire) sits behind
 * the folder board with a negative z-index, so the board hides the outer loop
 * below the edge; `front` (inner loop + the bend) lies over the print. Centred
 * on the print, its top above the edge. Shown where the folder opens side by
 * side (lg).
 */
function PaperClip({ part }: { part: 'back' | 'front' }) {
  const d = part === 'back' ? WIRE : FRONT;
  return (
    <svg
      aria-hidden="true"
      width={45}
      height={132}
      viewBox="0 0 30 88"
      fill="none"
      className={`pointer-events-none absolute -top-[3.125rem] left-[calc(50%-22px)] hidden rotate-[3deg] lg:block ${part === 'front' ? 'z-10' : '-z-10'}`}
    >
      <path
        d={d}
        stroke="var(--steel-dark)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity=".35"
        transform="translate(1.2 1.6)"
      />
      <path
        d={d}
        stroke="var(--steel)"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={d}
        stroke="var(--steel-light)"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
        transform="translate(-.5 -.4)"
      />
    </svg>
  );
}
