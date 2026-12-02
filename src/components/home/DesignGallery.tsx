import { Pill } from '@/components/kit/Actions';
import { SectionHead } from '@/components/kit/SectionHead';
import { gallery, type Picture } from '@/content/site';
import { useI18n } from '@/lib/i18n';

/** Figma tilts for each shot in a row; the second row runs them backwards. */
const TILTS = [1.6, -1.2, 0.8, -1.5, 1.2, -0.9, 1.4];
/** Shots per row: enough to overrun a 1920px screen at 400px a shot. */
const PER_ROW = 7;

/**
 * Figma "Design Gallery": two rows of design shots printed on paper, running
 * off both edges of the screen. In phase 3 the rows drift in opposite
 * directions as a marquee; here they rest, offset as in the design.
 *
 * Each shot is announced once: the first row carries the real list, and any
 * repeat needed to fill the rows is hidden from assistive tech.
 */
export function DesignGallery() {
  const { t } = useI18n();
  const shots = gallery.shots;
  if (shots.length === 0) return null;

  const fill = (offset: number) =>
    Array.from({ length: PER_ROW }, (_, i) => shots[(i + offset) % shots.length] as Picture);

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
            className={`flex w-max gap-6 sm:gap-8 ${r === 0 ? '-ml-[clamp(5rem,11vw,10rem)]' : '-ml-[clamp(1.5rem,2.8vw,2.5rem)]'}`}
          >
            {row.map((shot, i) => {
              const repeat = r > 0 || i >= shots.length;
              const tilt = TILTS[(r === 0 ? i : TILTS.length - 1 - i) % TILTS.length] ?? 0;
              return (
                <li key={`${r}-${i}`} aria-hidden={repeat || undefined} className="shrink-0">
                  <figure
                    className="print tilt w-[clamp(15rem,9rem+19vw,25rem)] p-[9px]"
                    style={{ ['--tilt' as string]: `${tilt}deg` }}
                  >
                    <img
                      src={shot.src}
                      srcSet={shot.srcSet}
                      sizes="(min-width: 48rem) 400px, 240px"
                      width={shot.width}
                      height={shot.height}
                      alt={repeat ? '' : t(shot.alt)}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[4/3] w-full rounded-[1px] object-cover"
                    />
                  </figure>
                </li>
              );
            })}
          </ul>
        ))}
      </div>
    </section>
  );
}
