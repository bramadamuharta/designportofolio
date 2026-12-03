import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Pill } from '@/components/kit/Actions';
import { CaseFolder, PendingCover } from '@/components/work/CaseFolder';
import pushPin from '@/assets/fasteners/push-pin.svg';
import { closeIntoFolder, openFolder, pendingClose } from '@/components/work/FolderOpen';
import { SiteNav } from '@/components/SiteNav';
import { work, workTypes, worksPage, type WorkItem, type WorkType } from '@/content/site';
import { useI18n } from '@/lib/i18n';

type Filter = WorkType | 'all';
type Published = Extract<WorkItem, { status: 'published' }>;

const keyOf = (item: WorkItem, i: number) =>
  item.status === 'published' ? item.title : `pending-${i}`;
const matches = (item: WorkItem, filter: Filter) =>
  filter === 'all' || (item.status === 'published' && item.types.includes(filter));

/**
 * All works (Figma "Works", 71:854) as case files, three to a row on a wide
 * screen. The page opens on tabs by type instead of a headline (Brama,
 * 2026-12-03); the heading is kept for screen readers. Works still being
 * written show under All only, since they have no type yet.
 */
export function Works() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const reduced = useReducedMotion() ?? false;
  const id = useId();
  const returnTo = (location.state as { returnTo?: string } | null)?.returnTo;
  const back = returnTo ? pendingClose() : null;
  const [filter, setFilter] = useState<Filter>(() => (back?.filter as Filter | undefined) ?? 'all');
  const list = useRef<HTMLUListElement>(null);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const opening = useRef(false);

  useEffect(() => {
    const previous = document.title;
    document.title = `${t(worksPage.heading)} — Brama Damuharta`;
    return () => {
      document.title = previous;
    };
  }, [t]);

  // Back from a case study by its own Back link: restore the scroll, then
  // close the book into its folder in the grid.
  useLayoutEffect(() => {
    if (!back || back.to !== returnTo) return;
    window.scrollTo(0, back.scrollY);
    const folder = list.current
      ?.querySelector(`a[href="${returnTo}"]`)
      ?.closest('article')
      ?.querySelector<HTMLElement>('[data-folder]');
    const done = () => navigate(location.pathname, { replace: true, state: null });
    if (!folder) {
      done();
      return;
    }
    void closeIntoFolder({ folder, reduced }).then(done);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Only types that some work carries become tabs.
  const options = useMemo<Array<{ value: Filter; label: string; count: number }>>(
    () => [
      { value: 'all', label: t(worksPage.all), count: work.items.length },
      ...(Object.keys(workTypes) as WorkType[])
        .map((type) => ({
          value: type as Filter,
          label: t(workTypes[type]),
          count: work.items.filter((item) => matches(item, type)).length,
        }))
        .filter((o) => o.count > 0),
    ],
    [t],
  );

  const shown = useMemo(
    () =>
      work.items
        .map((item, i) => ({ item, key: keyOf(item, i) }))
        .filter(({ item }) => matches(item, filter)),
    [filter],
  );

  // Tabs: arrows, Home and End move between them and select at once.
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const last = options.length - 1;
    const next = {
      ArrowRight: i === last ? 0 : i + 1,
      ArrowLeft: i === 0 ? last : i - 1,
      Home: 0,
      End: last,
    }[e.key as 'ArrowRight'];
    if (next === undefined) return;
    e.preventDefault();
    setFilter(options[next]!.value);
    tabs.current[next]?.focus();
  };

  const open = (item: Published) => async (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!item.to || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (opening.current) return;
    opening.current = true;
    const folder = e.currentTarget.closest('article')?.querySelector<HTMLElement>('[data-folder]');
    if (folder) {
      await openFolder({
        folder,
        reduced,
        flight: {
          to: item.to,
          label: t(item.kind),
          cover: item.cover,
          filter,
        },
      });
    }
    navigate(item.to, { state: { from: 'works' } });
  };

  return (
    // The same charcoal wood as the home page (Brama, 2026-12-03).
    <div className="wood min-h-dvh">
      <SiteNav />
      <main id="main" className="wrap pt-[clamp(2.5rem,5vw,5rem)] pb-(--section-pad)">
        <h1 className="sr-only">{t(worksPage.heading)}</h1>

        {/* Back home on the left, the tabs on the right. The current tab is
            a slip of paper pinned to the board; the others are plain text. */}
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-6">
          <Pill to="/" tone="white" className="-ml-1">
            ← {t(worksPage.backHome)}
          </Pill>

          <div
            role="tablist"
            aria-label={t(worksPage.filterLabel)}
            className="flex flex-wrap items-center gap-x-2 gap-y-3"
          >
            {options.map((o, i) => {
              const on = o.value === filter;
              return (
                <button
                  key={o.value}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  id={`${id}-tab-${o.value}`}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-controls={`${id}-panel`}
                  tabIndex={on ? 0 : -1}
                  onClick={() => setFilter(o.value)}
                  onKeyDown={(e) => onKey(e, i)}
                  className={`relative isolate cursor-pointer px-5 pt-4 pb-2.5 text-[clamp(1.0625rem,0.95rem+0.35vw,1.25rem)] font-semibold tracking-[-0.01em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent ${on ? 'text-paper-ink' : 'text-muted hover:text-ink'}`}
                >
                  {on ? (
                    <motion.span
                      layoutId={`${id}-slip`}
                      transition={{ duration: reduced ? 0 : 0.4, ease: [0.34, 1.3, 0.64, 1] }}
                      aria-hidden="true"
                      className="absolute inset-x-0 top-1.5 bottom-0 -z-10 -rotate-2 rounded-[2px] bg-paper shadow-(--shadow-print)"
                    >
                      <img
                        src={pushPin}
                        width={43}
                        height={46}
                        alt=""
                        className="pointer-events-none absolute -top-3 left-[calc(50%-11px)] w-[22px]"
                      />
                    </motion.span>
                  ) : null}
                  {o.label}
                  <sup className="ml-1 text-[0.6em] font-medium tabular-nums opacity-70">
                    {o.count}
                  </sup>
                </button>
              );
            })}
          </div>
        </div>

        <ul
          ref={list}
          id={`${id}-panel`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${filter}`}
          className="mt-[clamp(2.5rem,4vw,3.5rem)] grid gap-x-[clamp(1.5rem,3vw,2.625rem)] gap-y-[clamp(3rem,5vw,4.5rem)] md:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map(({ item, key }) => (
              <motion.li
                key={key}
                layout={!reduced}
                initial={{ opacity: 0, y: reduced ? 0 : 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reduced ? 0 : -8 }}
                transition={{ duration: reduced ? 0.15 : 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                {item.status === 'published' ? (
                  <CaseFolder
                    title={item.title}
                    meta={`${t(item.kind)} · ${item.year}`}
                    label={t(item.kind)}
                    to={item.to}
                    onOpen={item.to ? open(item) : undefined}
                    cover={
                      <img
                        src={item.cover.src}
                        srcSet={item.cover.srcSet}
                        sizes="(min-width: 64rem) 30vw, (min-width: 48rem) 44vw, 92vw"
                        width={item.cover.width}
                        height={item.cover.height}
                        alt={t(item.cover.alt)}
                        loading="lazy"
                        decoding="async"
                        className="size-full object-cover"
                      />
                    }
                  />
                ) : (
                  <CaseFolder
                    title={t(item.title)}
                    meta={t(item.kind)}
                    label={t(item.kind)}
                    cover={<PendingCover note={t(item.note)} />}
                  />
                )}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </main>
    </div>
  );
}
