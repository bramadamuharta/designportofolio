import { useLayoutEffect, useMemo, useRef, useSyncExternalStore, type MouseEvent } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useReducedMotion } from 'motion/react';
import { BottomNav } from '@/components/universe/BottomNav';
import { flyToCase, landOnPrint, pendingReturn } from '@/components/work/CardFlight';
import { Deck } from '@/components/works/Deck';
import { FilterBar } from '@/components/works/FilterBar';
import { SpaceBackdrop } from '@/components/works/SpaceBackdrop';
import { WorkCard } from '@/components/works/WorkCard';
import { WorksColumns } from '@/components/works/WorksColumns';
import { copiesFor, readFilters, writeFilters, type Filters } from '@/components/works/stack';
import { work, worksPage, type WorkItem } from '@/content/site';
import { useDocumentTitle } from '@/lib/document-title';
import { useI18n } from '@/lib/i18n';

type Published = Extract<WorkItem, { status: 'published' }>;

/** The corners of a card's picture, which the flight starts from and lands on. */
const CORNERS = '18px';

/** A screen too low for the deck and the bars, like a phone on its side. */
const low = window.matchMedia('(height < 32rem)');
/** A phone: only the Grid, and no View to choose (Brama, 2026-12-18). */
const phone = window.matchMedia('(width < 40rem)');
const watch = (query: MediaQueryList) => (listener: () => void) => {
  query.addEventListener('change', listener);
  return () => query.removeEventListener('change', listener);
};
const onLow = watch(low);
const onPhone = watch(phone);

/**
 * All works, out in the universe (Brama, 2026-12-17): large cards of glass
 * over the same sky as the home page, as a deck to scroll through (List) or in
 * two columns (Grid), filtered by platform. View and platform are kept in the
 * address. Works still being written show under All only: they have no
 * platform yet.
 */
export function Works() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { state, pathname, search } = useLocation();
  const [params, setParams] = useSearchParams();
  const reduced = useReducedMotion() ?? false;
  const tooLow = useSyncExternalStore(onLow, () => low.matches);
  const onAPhone = useSyncExternalStore(onPhone, () => phone.matches);
  const main = useRef<HTMLElement>(null);
  const opening = useRef(false);
  const asked = readFilters(params);
  const filters: Filters = onAPhone ? { ...asked, view: 'grid' } : asked;
  const { view, platform } = filters;

  useDocumentTitle(t(worksPage.heading));

  // Back from a case by its own Back link: the same place, and the photograph
  // shrinks into its card.
  const returnTo = (state as { returnTo?: string } | null)?.returnTo;
  const back = returnTo ? pendingReturn() : null;
  const startAt = back && back.to === returnTo ? back.scrollY : null;
  useLayoutEffect(() => {
    if (!returnTo) return;
    const done = () => navigate(pathname + search, { replace: true, state: null });
    // In the deck a work can be there twice: land on the one in front.
    const link = `a[href="${returnTo}"]`;
    const image = (
      main.current?.querySelector(`[data-front] ${link}`) ?? main.current?.querySelector(link)
    )
      ?.closest('article')
      ?.querySelector<HTMLElement>('[data-cover]');
    if (startAt === null || !image) done();
    else void landOnPrint({ image, pin: null, corners: CORNERS }).then(done);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const open = (item: Published) => async (event: MouseEvent<HTMLAnchorElement>) => {
    if (!item.to || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (opening.current) return;
    opening.current = true;
    const image = event.currentTarget
      .closest('article')
      ?.querySelector<HTMLElement>('[data-cover]');
    if (image && !reduced) {
      await flyToCase({
        to: item.to,
        photo: item.cover,
        image,
        pin: null,
        corners: CORNERS,
        search,
      });
    }
    navigate(item.to, { state: { from: 'works' } });
  };

  const asDeck = view === 'list' && !reduced && !tooLow;

  const cards = useMemo(() => {
    const shown = work.items
      .map((item, i) => ({ item, key: item.status === 'published' ? item.title : `next-${i}` }))
      .filter(
        ({ item }) =>
          platform === 'all' || (item.status === 'published' && item.types.includes(platform)),
      );
    return Array.from({ length: asDeck ? copiesFor(shown.length) : 1 }, (_, copy) =>
      shown.map(({ item, key }, i) => ({
        key: `${key}-${copy}`,
        repeat: copy > 0,
        node: (
          <WorkCard
            item={item}
            eager={i < 2}
            repeat={copy > 0}
            onOpen={item.status === 'published' ? open(item) : () => {}}
          />
        ),
      })),
    ).flat();
    // `open` only reads refs and the address.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [platform, search, reduced, asDeck]);

  const change = (next: Filters) => {
    if (next.view === view && next.platform === platform) return;
    window.scrollTo(0, 0);
    // A phone's Grid is not a choice: the address keeps the view asked for.
    setParams(writeFilters(onAPhone ? { ...next, view: asked.view } : next), { replace: true });
  };

  return (
    <div className="works-space isolate min-h-dvh font-epilogue text-starlight">
      <SpaceBackdrop />
      <main ref={main} id="main">
        <h1 className="works-title" data-over={asDeck ? 'deck' : 'columns'}>
          {t(worksPage.heading)}
        </h1>
        {asDeck ? (
          <Deck key={platform} cards={cards} startAt={startAt} />
        ) : (
          <WorksColumns
            key={`${view}-${platform}`}
            cards={cards}
            layout={view === 'grid' || tooLow ? 'grid' : 'column'}
            startAt={startAt}
          />
        )}
      </main>
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-col items-center gap-3 p-(--margin)">
        <div className="pointer-events-auto">
          <FilterBar filters={filters} onChange={change} chooseView={!onAPhone} />
        </div>
        <BottomNav className="pointer-events-auto max-sm:w-full" />
      </div>
    </div>
  );
}
