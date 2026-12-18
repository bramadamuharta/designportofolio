import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useReducedMotion } from 'motion/react';
import { ShotFilters } from '@/components/playground/ShotFilters';
import { ShotGlobe } from '@/components/playground/ShotGlobe';
import { ShotList } from '@/components/playground/ShotList';
import { ShotViewer } from '@/components/playground/ShotViewer';
import type { Globe } from '@/components/playground/globe';
import { readFilters, writeFilters, type Filters } from '@/components/playground/sphere';
import { BottomNav } from '@/components/universe/BottomNav';
import { SpaceBackdrop } from '@/components/works/SpaceBackdrop';
import type { Drift } from '@/components/works/drift';
import { playground, shots, type Shot } from '@/content/playground';
import { useDocumentTitle } from '@/lib/document-title';
import { centreOf } from '@/lib/flip';
import { useI18n } from '@/lib/i18n';

/**
 * Exploration: every design shot as a tile of one huge globe, out in the same
 * space as the home page and the works (Brama, 2026-12-17). It is larger than
 * the screen and turns under the hand; the List shows the same shots on a page.
 * View and category are kept in the address.
 */
export function Playground() {
  const { t } = useI18n();
  const reduced = useReducedMotion() ?? false;
  const [params, setParams] = useSearchParams();
  const [flat, setFlat] = useState(false);
  const usual = reduced ? 'list' : 'grid';
  const asked = readFilters(params, usual);
  const filters: Filters = flat ? { ...asked, view: 'list' } : asked;
  const { view, category } = filters;
  /**
   * The view on the screen, a moment behind the one asked for: the old one fades
   * out first, then the new one fades in (Brama, 2026-12-18), while the planets
   * behind fly out or in. At once under reduced motion.
   */
  const [shown, setShown] = useState(view);
  const leaving = !reduced && shown !== view;
  const current = reduced ? view : shown;
  const [open, setOpen] = useState<Shot | null>(null);
  const globe = useRef<Globe | null>(null);
  const drift = useRef<Drift | null>(null);

  useDocumentTitle(t(playground.title));

  const visible = useMemo(
    () => (category === 'all' ? shots : shots.filter((shot) => shot.category === category)),
    [category],
  );

  /** The button to give the focus back to; a click on the globe has none. */
  const button = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (open || !button.current) return;
    document.querySelector<HTMLElement>(`[data-shot="${button.current}"] button`)?.focus();
    button.current = null;
  }, [open]);

  const show = (shot: Shot, cell?: number) => {
    if (!open) button.current = cell === undefined ? shot.id : null;
    else if (button.current) button.current = shot.id;
    globe.current?.take(shots.indexOf(shot), cell);
    setOpen(shot);
  };
  const boxOf = useCallback((shot: Shot) => {
    if (globe.current) return globe.current.window();
    const card = document.querySelector<HTMLElement>(`[data-shot="${shot.id}"] [data-window]`);
    card?.scrollIntoView({ block: 'nearest' });
    return card ? centreOf(card.getBoundingClientRect()) : null;
  }, []);

  return (
    <div data-view={current} className="works-space isolate min-h-dvh font-epilogue text-starlight">
      <SpaceBackdrop drift={drift} bare={view === 'grid'} />
      <main id="main">
        {/* Shown in neither view (Brama, 2026-12-18): the lit link names the page. */}
        <h1 className="works-title" data-over="deck">
          {t(playground.title)}
          <span className="sr-only">, {t(playground.intro)}</span>
        </h1>
        <div
          key={current}
          className={leaving ? 'view-out' : 'view-in'}
          onAnimationEnd={(event) => {
            if (leaving && event.target === event.currentTarget) setShown(view);
          }}
        >
          {current === 'grid' ? (
            <ShotGlobe
              shots={visible}
              globe={globe}
              still={reduced}
              onOpen={show}
              onTurn={({ yaw, pitch }) => drift.current?.look(yaw, pitch)}
              onFail={() => setFlat(true)}
            />
          ) : (
            <ShotList key={category} shots={visible} taken={open} onOpen={show} />
          )}
        </div>
      </main>
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-col items-center gap-3 p-(--margin)">
        <div className="pointer-events-auto">
          <ShotFilters
            filters={filters}
            onChange={(next) => {
              if (next.view === 'grid') setFlat(false);
              if (next.view === 'list') window.scrollTo(0, 0);
              setParams(writeFilters(next, usual), { replace: true });
            }}
          />
        </div>
        <BottomNav className="pointer-events-auto max-sm:w-full" />
      </div>
      {open ? (
        <ShotViewer
          shots={visible}
          shot={open}
          boxOf={boxOf}
          onChange={show}
          onClosed={() => {
            globe.current?.putBack();
            setOpen(null);
          }}
        />
      ) : null}
    </div>
  );
}
