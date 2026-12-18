import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useReducedMotion } from 'motion/react';
import { caseStudyUi } from '@/content/site';
import { useI18n } from '@/lib/i18n';
import type { CaseImage, CaseVideo } from './CaseContext';

/**
 * One design decision of the solution, on its own pane of glass the width of
 * the page's column (Brama, 2026-12-18): the decision as a title, a few
 * sentences and the finding it answers, centred, then its screens in windows
 * of glass under them. Every block is built the same way, so the chapter reads
 * as one series.
 */
export function SolutionBlock({
  title,
  solves,
  videos,
  image,
  children,
}: {
  title: string;
  /** The finding(s) this decision answers, e.g. "Insight 6". */
  solves?: string;
  videos?: (CaseVideo & { caption?: string })[];
  image?: CaseImage & { caption?: string };
  children: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <article className="glass-pane text-center">
      <div className="mx-auto max-w-[38rem] pt-[clamp(0.5rem,1.5vw,1rem)]">
        <h3 className="font-tall text-[clamp(1.75rem,1.3rem+1.2vw,2.25rem)] leading-[1.05] font-bold text-balance uppercase">
          {title}
        </h3>
        <div className="mt-4 [&_p]:my-0 [&_p]:text-[1.0625rem] [&_p]:text-starlight-quiet [&_p+p]:mt-4">
          {children}
        </div>
        {solves ? (
          <p className="glass-tile mt-5 inline-block px-3 py-1 text-[0.875rem] font-semibold text-sunlight">
            {t(caseStudyUi.solves)} {solves}
          </p>
        ) : null}
      </div>

      <div className="mt-[clamp(2rem,4vw,2.75rem)] flex items-start justify-center gap-[clamp(0.75rem,3vw,2rem)]">
        {videos?.map((video) => (
          <figure
            key={video.src}
            className={`w-full ${video.width > video.height ? 'max-w-[46rem]' : 'max-w-[19rem]'}`}
          >
            <ScreenVideo video={video} />
            {video.caption ? (
              <figcaption className="mt-3 px-1 text-[0.875rem] text-starlight-quiet">
                {video.caption}
              </figcaption>
            ) : null}
          </figure>
        ))}
        {image ? (
          <figure className="w-full max-w-[40rem]">
            <div className="glass-window">
              <img
                src={image.src}
                srcSet={image.srcSet}
                sizes={image.sizes ?? '(min-width: 64rem) 40rem, 90vw'}
                width={image.width}
                height={image.height}
                alt={image.alt}
                loading="lazy"
                decoding="async"
              />
            </div>
            {image.caption ? (
              <figcaption className="mt-3 px-1 text-[0.875rem] text-starlight-quiet">
                {image.caption}
              </figcaption>
            ) : null}
          </figure>
        ) : null}
      </div>
    </article>
  );
}

/**
 * A silent screen recording. Loads nothing until it nears the screen, plays
 * while it is on screen, and always has a real Pause/Play button. Under
 * reduced motion it waits on its poster until the visitor presses Play.
 */
export function ScreenVideo({ video }: { video: CaseVideo }) {
  const { t } = useI18n();
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion() ?? false;
  // Paused by the visitor's own choice once they make one; until then, paused
  // only under reduced motion (derived, so it follows the setting if it changes).
  const [choice, setChoice] = useState<boolean | null>(null);
  const userPaused = choice ?? reduced;
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && !userPaused) void el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [userPaused]);

  const toggle = () => {
    const el = ref.current;
    if (!el) return;
    if (el.paused) {
      setChoice(false);
      void el.play().catch(() => {});
    } else {
      setChoice(true);
      el.pause();
    }
  };

  return (
    <div className="glass-window relative">
      <video
        ref={ref}
        src={video.src}
        poster={video.poster}
        width={video.width}
        height={video.height}
        muted
        loop
        playsInline
        preload="none"
        aria-label={video.label}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="bg-white"
      />
      <button
        type="button"
        onClick={toggle}
        className="space-glass space-button absolute right-2 bottom-2 cursor-pointer px-3 py-1.5 text-[0.9375rem]"
      >
        {playing ? t(caseStudyUi.pause) : t(caseStudyUi.play)}
        <span className="sr-only">: {video.label}</span>
      </button>
    </div>
  );
}
