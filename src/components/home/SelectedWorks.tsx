import { useLayoutEffect } from 'react';
import type React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useReducedMotion } from 'motion/react';
import { Pill } from '@/components/kit/Actions';
import { flyToCase, landOnPrint, pendingReturn } from '@/components/work/CardFlight';
import { PhotoPrint } from '@/components/kit/PhotoPrint';
import { SectionHead } from '@/components/kit/SectionHead';
import { work } from '@/content/site';
import { useI18n } from '@/lib/i18n';

/** The angle each print swings to on hover, alternating; they rest straight. */
const HOVER_TILTS = [-3, 2.6];

/**
 * Figma "Selected Works", as "My works": the projects as photo prints pinned
 * to the dark board, three to a row on a wide screen, each held by one red
 * push pin. They rest straight and in line, so the list reads as one calm
 * grid; a print only swings, round its pin, when you point at it. A case study still being
 * written shows as a print with a handwritten note instead of a picture.
 */
/** The pieces of a print a flight moves: its photograph and its pin. */
function partsOf(link: Element) {
  const article = link.closest('article');
  return {
    image: article?.querySelector<HTMLImageElement>('.frame img') ?? null,
    pin: article?.querySelector<HTMLElement>('[data-fastener]') ?? null,
  };
}

export function SelectedWorks() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const reduced = useReducedMotion() ?? false;

  // Opening a case study: pin off, photo zooms to full screen, quick dip,
  // then the page changes. Modified clicks (new tab and so on) are left alone.
  const open =
    (to: string, photo: { src: string; srcSet?: string }) =>
    async (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (reduced || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const { image, pin } = partsOf(e.currentTarget);
      if (!image) return;
      e.preventDefault();
      await flyToCase({ to, photo, image, pin });
      navigate(to, { state: { fromWork: true } });
    };

  // Back from a case study by its own Back link: restore the scroll, then fly
  // the photo from full screen back into its print and press the pin in.
  useLayoutEffect(() => {
    const returnTo = (location.state as { returnTo?: string } | null)?.returnTo;
    const pending = pendingReturn();
    if (!returnTo || !pending || pending.to !== returnTo) return;
    window.scrollTo(0, pending.scrollY);
    const link = document.querySelector(`#work a[href="${returnTo}"]`);
    if (!link) return;
    const { image, pin } = partsOf(link);
    if (!image) return;
    void landOnPrint({ image, pin }).then(() =>
      // A reload must not replay the flight.
      navigate(location.pathname + location.hash, { replace: true, state: null }),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section id="work" aria-labelledby="work-title" className="wrap scroll-mt-6 py-(--section-pad)">
      <SectionHead
        id="work-title"
        title={t(work.title)}
        aside={
          <Pill to={work.cta.to} tone="primary" size="lg">
            {t(work.cta.label)}
          </Pill>
        }
      />

      {/* The rows sit as far apart as the columns: the row gap is the column
          gap less the room each print keeps above it for its pin. */}
      <ul className="mt-[calc(var(--head-gap)-22px)] grid gap-x-10 gap-y-[calc(2.5rem-30px)] md:grid-cols-2 lg:grid-cols-3">
        {work.items.map((item, i) => {
          const shared = {
            fastener: 'push-pin' as const,
            hoverTilt: HOVER_TILTS[i % HOVER_TILTS.length],
          };
          return (
            <li key={i}>
              {item.status === 'published' ? (
                <PhotoPrint
                  {...shared}
                  title={item.title}
                  meta={`${t(item.kind)} · ${item.year}`}
                  to={item.to}
                  onOpen={item.to ? open(item.to, item.cover) : undefined}
                  image={{
                    src: item.cover.src,
                    srcSet: item.cover.srcSet,
                    sizes: '(min-width: 64rem) 30vw, (min-width: 48rem) 44vw, 92vw',
                    width: item.cover.width,
                    height: item.cover.height,
                    alt: t(item.cover.alt),
                  }}
                />
              ) : (
                <PhotoPrint
                  {...shared}
                  title={t(item.title)}
                  meta={t(item.kind)}
                  pending={t(item.note)}
                />
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
