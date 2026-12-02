import { Pill } from '@/components/kit/Actions';
import { fastenerKinds } from '@/components/kit/Fastener';
import { PhotoPrint } from '@/components/kit/PhotoPrint';
import { SectionHead } from '@/components/kit/SectionHead';
import { work } from '@/content/site';
import { useI18n } from '@/lib/i18n';

/** The angle each print swings to on hover, alternating; they rest straight. */
const HOVER_TILTS = [-1.4, 1.2];

/**
 * Figma "Selected Works": the projects as photo prints pinned to the dark
 * board, two to a row, each held by a different fastener. They rest straight
 * and in line, so the list reads as one calm grid; a print only swings when
 * you point at it. Figma's handwritten
 * "No. 01" corner notes are left off: index numbering is a house-rule ban and
 * the order carries no meaning here.
 */
export function SelectedWorks() {
  const { t } = useI18n();

  return (
    <section id="work" aria-labelledby="work-title" className="wrap scroll-mt-6 py-(--section-pad)">
      <SectionHead
        id="work-title"
        title={t(work.title[0])}
        soft={t(work.title[1])}
        aside={
          <Pill to={work.cta.to} tone="lime" size="lg" arrow>
            {t(work.cta.label)}
          </Pill>
        }
      />

      <ul className="mt-14 grid gap-x-16 gap-y-16 md:grid-cols-2 md:gap-y-[88px]">
        {work.items.map((item, i) => (
          <li key={item.title}>
            <PhotoPrint
              title={item.title}
              meta={`${t(item.kind)} · ${item.year}`}
              fastener={fastenerKinds[i % fastenerKinds.length]}
              hoverTilt={HOVER_TILTS[i % HOVER_TILTS.length]}
              to={item.to}
              image={{
                src: item.cover.src,
                srcSet: item.cover.srcSet,
                sizes: '(min-width: 48rem) 44vw, 92vw',
                width: item.cover.width,
                height: item.cover.height,
                alt: t(item.cover.alt),
              }}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
