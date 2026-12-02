import { useState } from 'react';
import { Hand, Paper } from '@/components/kit/Paper';
import { SiteNav } from '@/components/SiteNav';
import { hero } from '@/content/site';
import { useI18n } from '@/lib/i18n';

/**
 * Figma "Hero": a full-bleed photograph of Brama's world, the bar laid over
 * it, and a lined note pinned in the corner that says who this is. The note's
 * first line is the page's h1 — the picture leads, the note names it.
 *
 * The index under the picture is a row of real buttons, so the photographs can
 * be stepped through by hand; the timed rotation and the parallax come with the
 * motion layer (phase 3).
 */
export function HomeHero() {
  const { t, language } = useI18n();
  const [current, setCurrent] = useState(0);
  const photo = hero.photos[current] ?? hero.photos[0];
  const total = hero.photos.length;

  return (
    <section aria-labelledby="hero-title" className="relative isolate flex min-h-[100svh] flex-col overflow-clip">
      {photo ? (
        <img
          key={photo.src}
          src={photo.src}
          srcSet={photo.srcSet}
          sizes="100vw"
          width={photo.width}
          height={photo.height}
          alt={t(photo.alt)}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 -z-20 size-full object-cover"
        />
      ) : null}
      {/* Neutral scrim so the bar and the scroll line read on any photograph:
          dark at the top for the bar, into the page ground at the bottom. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(10_13_20/0.75)_0%,rgb(10_13_20/0.2)_35%,rgb(10_13_20/0.35)_60%,rgb(10_13_20)_100%),linear-gradient(rgb(10_13_20/0.22),rgb(10_13_20/0.22))]" /* taste-skill-ignore: neutral scrim over a photograph */
      />

      <SiteNav overlay />

      <div className="wrap relative mt-auto flex flex-col gap-10 pt-40 pb-8 lg:flex-row lg:items-end lg:justify-between lg:pb-0">
        {/* The note sits over the picture's lower right on a wide screen and
            under it, still overlapping, on a phone. */}
        <Paper
          ruled
          rule={26}
          ruleStart={46}
          marginX={36}
          tilt={3}
          taped="-top-[18px] left-[37%]"
          tapeWidth={94}
          tapeRotate={-5}
          className="order-1 w-full max-w-[360px] self-end pt-[29px] pr-5 pb-4 pl-[49px] [--shadow-letter:0_17px_17px_rgb(0_0_0/0.5),0_1.5px_1px_rgb(0_0_0/0.4)] lg:order-2 lg:mb-[75px]"
        >
          <Hand as="h1" className="text-[1.25rem]" >
            <span id="hero-title">{t(hero.greeting)}</span>
          </Hand>
          <Hand className="text-[1.25rem]">{t(hero.belief)}</Hand>
        </Paper>

        {total > 1 ? (
          <div className="order-2 flex items-center gap-1 self-start rounded-full bg-ground/60 px-2.5 lg:order-1 lg:mb-[51px] lg:self-end">
            {hero.photos.map((p, i) => (
              <button
                key={p.src}
                type="button"
                onClick={() => setCurrent(i)}
                aria-pressed={i === current}
                aria-label={hero.photoOf[language](i + 1, total)}
                className="group grid h-10 w-7 place-items-center"
              >
                <span
                  className={`block h-0.5 w-full transition-colors duration-200 ${i === current ? 'bg-accent' : 'bg-ink/35 group-hover:bg-ink/70'}`}
                />
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <a
        href="#work"
        className="mx-auto mt-6 flex flex-col items-center gap-2.5 pb-3 text-[clamp(1.0625rem,0.9rem+0.5vw,1.3125rem)] text-ink no-underline lg:mt-0"
      >
        {t(hero.scroll)}
        <svg aria-hidden="true" width="22" height="30" viewBox="0 0 22 30" fill="none" className="text-ink">
          <path
            d="M11.5 1.5c-.6 6.5.4 13.6-.3 20.6M3.5 17.6c2.6 2.4 5 5.4 7.6 9.4 2.2-3.7 4.6-6.8 7.6-9.8"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </a>
    </section>
  );
}
