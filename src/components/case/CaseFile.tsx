import { use, useLayoutEffect, useRef, useState } from 'react';
import { animate, useReducedMotion } from 'motion/react';
import { caseStudyUi } from '@/content/site';
import { useI18n } from '@/lib/i18n';
import { CaseArrivalContext, useCase, type CaseImage } from './CaseContext';
import { ease } from '@/lib/motion';

/**
 * The cover of a case study, out in the universe (Brama, 2026-12-18): one pane
 * of glass, centred like the rest of the page: the title, what changed, the
 * facts, then the picture in a window sunk into the glass. The facts come from the frontmatter; only the
 * picture and its caption are given in the .mdx file. (Until then it was an
 * open kraft folder, Figma 71:954, with the print on a paper clip.)
 *
 * Arrival (Brama, 2026-12-03): the page waits under a dark, blurred veil; the
 * cover appears filling the screen and shrinks into its place while the veil
 * lifts. Nothing else on the page moves. Skipped under reduced motion.
 */
export function CaseFile({
  image,
  caption,
  start,
}: {
  image: CaseImage;
  caption?: string;
  /**
   * Set from the left, with the summary under what changed in place of the
   * subject (School Bus Tracker, Brama 2026-12-23).
   */
  start?: boolean;
}) {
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
    [caseStudyUi.subject, start ? undefined : entry.subject],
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
      <header
        ref={folder}
        className={`glass-pane relative ${start ? 'case-cover-start' : 'text-center'} ${arriving ? 'z-[56]' : ''}`}
      >
        <h1
          className={`pt-[clamp(0.5rem,2vw,1.5rem)] font-tall text-[clamp(3rem,1.8rem+4.2vw,6rem)] leading-[0.9] font-light text-balance uppercase ${start ? '' : 'mx-auto max-w-[16ch]'}`}
        >
          {entry.title}
        </h1>
        {entry.outcome ? (
          <p
            className={`mt-5 font-tall text-[clamp(1.5rem,1.2rem+0.8vw,2rem)] leading-tight text-balance text-sunlight ${start ? 'max-w-[40ch]' : 'mx-auto max-w-[32ch]'}`}
          >
            {entry.outcome}
          </p>
        ) : null}
        {start ? (
          <p className="mt-5 max-w-[40rem] text-[1.125rem] leading-relaxed">{entry.summary}</p>
        ) : null}
        <dl
          className={`mt-[clamp(2rem,4vw,3rem)] grid gap-x-6 gap-y-6 ${start ? 'grid-cols-2 md:grid-cols-4' : 'mx-auto max-w-[46rem] grid-cols-1 sm:grid-cols-3 sm:gap-x-8'}`}
        >
          {rows.map(([label, value]) =>
            value ? (
              <div key={label.en}>
                <dt className="text-[0.9375rem] text-starlight-quiet">{t(label)}</dt>
                <dd className="mt-1 text-[1rem] leading-snug font-medium">{value}</dd>
              </div>
            ) : null,
          )}
        </dl>

        <figure className="mt-[clamp(2rem,4vw,3rem)]">
          <div className="glass-window">
            <img
              src={image.src}
              srcSet={image.srcSet}
              sizes={image.sizes ?? '(min-width: 56rem) 54rem, 92vw'}
              width={image.width}
              height={image.height}
              alt={image.alt}
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
          </div>
          {caption ? (
            <figcaption className="mt-3 text-[0.9375rem] text-starlight-quiet">
              {caption}
            </figcaption>
          ) : null}
        </figure>
      </header>
    </>
  );
}
