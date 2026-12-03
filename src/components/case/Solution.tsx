import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useReducedMotion } from 'motion/react';
import { caseStudyUi } from '@/content/site';
import { useI18n } from '@/lib/i18n';
import type { CaseImage, CaseVideo } from './CaseContext';

/**
 * One design decision of the resolution (case study v2): the decision as a
 * title, the clue it answers, a few sentences, and the screens beside it on
 * prints. Blocks alternate sides down the page (`flip`).
 */
export function SolutionBlock({
  title,
  solves,
  videos,
  image,
  flip = false,
  children,
}: {
  title: string;
  /** The clue(s) this decision answers, e.g. "Clue 6". */
  solves?: string;
  videos?: (CaseVideo & { caption?: string })[];
  image?: CaseImage & { caption?: string };
  flip?: boolean;
  children: ReactNode;
}) {
  const { t } = useI18n();
  // A desktop recording needs room to be read: it takes the wider column.
  const landscape = videos?.some((v) => v.width > v.height) ?? false;
  const cols = landscape
    ? flip
      ? 'lg:grid-cols-[3fr_2fr]'
      : 'lg:grid-cols-[2fr_3fr]'
    : 'lg:grid-cols-2';
  return (
    <article
      className={`grid items-center gap-x-[clamp(2rem,5vw,5rem)] gap-y-10 py-[clamp(2.5rem,5vw,4.5rem)] ${cols}`}
    >
      <div className={flip ? 'lg:order-2' : ''}>
        {solves ? (
          <p
            /* taste-skill-ignore: a cross-reference to the clue board, not an eyebrow */ className="inline-block -rotate-2 rounded-[2px] bg-paper px-3 py-1 text-[0.875rem] font-semibold text-evidence"
          >
            {t(caseStudyUi.solves)} {solves}
          </p>
        ) : null}
        <h3 className="mt-4 font-title text-[clamp(1.875rem,1.5rem+1.2vw,2.5rem)] leading-[1.05] text-balance text-ink">
          {title}
        </h3>
        <div className="[&_p]:text-muted">{children}</div>
      </div>

      <div
        className={`flex items-start justify-center gap-[clamp(0.75rem,2vw,1.5rem)] ${flip ? 'lg:order-1' : ''}`}
      >
        {videos?.map((video) => (
          <figure
            key={video.src}
            className={`print w-full p-2 pb-3 ${video.width > video.height ? 'max-w-[46rem]' : 'max-w-[19rem]'}`}
          >
            <ScreenVideo video={video} />
            {video.caption ? (
              <figcaption className="mt-2 px-1 text-small font-medium text-print-ink-soft">
                {video.caption}
              </figcaption>
            ) : null}
          </figure>
        ))}
        {image ? (
          <figure className="print w-full max-w-[34rem] p-[2.5%] pb-3">
            <img
              src={image.src}
              srcSet={image.srcSet}
              sizes={image.sizes ?? '(min-width: 64rem) 34rem, 90vw'}
              width={image.width}
              height={image.height}
              alt={image.alt}
              loading="lazy"
              decoding="async"
              className="block h-auto w-full"
            />
            {image.caption ? (
              <figcaption className="mt-2 px-1 text-small font-medium text-print-ink-soft">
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
    <div className="relative">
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
        className="block h-auto w-full rounded-[2px] bg-white"
      />
      <button
        type="button"
        onClick={toggle}
        className="absolute right-2 bottom-2 cursor-pointer rounded-full bg-paper-ink/85 px-3 py-1.5 text-[0.8125rem] font-semibold text-print focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {playing ? t(caseStudyUi.pause) : t(caseStudyUi.play)}
        <span className="sr-only">: {video.label}</span>
      </button>
    </div>
  );
}
