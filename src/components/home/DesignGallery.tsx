import { Link } from 'react-router-dom';
import { Pill } from '@/components/kit/Actions';
import { SectionHead } from '@/components/kit/SectionHead';
import { shots, type Shot } from '@/content/playground';
import { gallery } from '@/content/site';
import { useI18n } from '@/lib/i18n';

/** Shots per row: enough to overrun a 1920px screen at 400px a shot. */
const PER_ROW = 7;
/** The angle a shot swings to on hover, alternating; they rest straight. */
const HOVER_TILTS = [-1.4, 1.2];

/**
 * Figma "Design Gallery": two rows of the Playground's shots printed on paper,
 * running off both edges of the screen. The shots rest straight and in line,
 * as one calm band; one swings only when you point at it, and each one opens
 * the Playground. The marquee motion comes later; here the rows rest, offset
 * as in the design.
 *
 * Each shot is announced once: the first row carries the real links, and the
 * second row (a repeat in another order) is hidden from assistive tech and
 * from the tab order.
 */
export function DesignGallery() {
  const { t, language } = useI18n();
  if (shots.length === 0) return null;

  const fill = (start: number) =>
    Array.from({ length: PER_ROW }, (_, i) => shots[(start + i) % shots.length] as Shot);

  // The second row starts halfway through the list, so the rows never pair up.
  const rows = [fill(0), fill(Math.ceil(shots.length / 2))];

  return (
    <section aria-labelledby="gallery-title" className="overflow-clip py-(--section-pad)">
      <SectionHead
        id="gallery-title"
        className="wrap"
        layout="inline"
        title={t(gallery.title[0])}
        soft={t(gallery.title[1])}
        aside={
          <Pill to={gallery.cta.to} tone="lime" size="lg" arrow>
            {t(gallery.cta.label)}
          </Pill>
        }
      />

      <div className="mt-10 flex flex-col gap-6 sm:gap-8">
        {rows.map((row, r) => (
          <ul
            key={r}
            aria-hidden={r > 0 || undefined}
            className={`flex w-max gap-6 sm:gap-8 ${r === 0 ? '-ml-[clamp(5rem,11vw,10rem)]' : '-ml-[clamp(1.5rem,2.8vw,2.5rem)]'}`}
          >
            {row.map((shot, i) => {
              // Only the first appearance of a shot in the first row is real.
              const real = r === 0 && i < shots.length;
              return (
                <li key={`${r}-${i}`} className="shrink-0">
                  <Link
                    to={gallery.cta.to}
                    tabIndex={real ? undefined : -1}
                    aria-hidden={real ? undefined : true}
                    className="print block w-[clamp(15rem,9rem+19vw,25rem)] p-[9px] no-underline transition-[rotate,translate] duration-300 ease-[cubic-bezier(.22,1,.36,1)] motion-safe:hover:-translate-y-1.5 motion-safe:hover:rotate-(--hover-tilt) motion-safe:focus-visible:-translate-y-1.5 motion-safe:focus-visible:rotate-(--hover-tilt)"
                    style={{ ['--hover-tilt' as string]: `${HOVER_TILTS[i % HOVER_TILTS.length]}deg` }}
                  >
                    <img
                      src={shot.src}
                      srcSet={shot.srcSet}
                      sizes="(min-width: 48rem) 400px, 240px"
                      width={shot.width}
                      height={shot.height}
                      alt={real ? shot.alt[language] : ''}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[4/3] w-full rounded-[1px] object-cover"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        ))}
      </div>
    </section>
  );
}
