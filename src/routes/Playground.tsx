import { useMemo, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { NavLink } from 'react-router-dom';
import { InfiniteCanvas } from '@/components/playground/InfiniteCanvas';
import { Lightbox } from '@/components/playground/Lightbox';
import { ShotList } from '@/components/playground/ShotList';
import { categories, playground, shots, type CategoryKey } from '@/content/playground';
import { languageNames, ui } from '@/content/site';
import { useI18n } from '@/lib/i18n';

type Filter = CategoryKey | 'all';
type View = 'canvas' | 'list';

/**
 * The Playground: every design shot on an endless canvas you drag around,
 * with a floating profile card and navigation on top (with the Canvas/List
 * switch) and a floating bar at the bottom to filter by category, All by
 * default.
 */
export function Playground() {
  const { t, language, toggleLanguage } = useI18n();
  const reduced = useReducedMotion() ?? false;
  const [filter, setFilter] = useState<Filter>('all');
  // Reduced motion opens on the plain list; the canvas is one tap away.
  const [chosenView, setView] = useState<View | null>(null);
  const view: View = chosenView ?? (reduced ? 'list' : 'canvas');
  const [open, setOpen] = useState<number | null>(null);

  const visible = useMemo(() => (filter === 'all' ? shots : shots.filter((s) => s.category === filter)), [filter]);
  const used = useMemo(
    () => (Object.keys(categories) as CategoryKey[]).filter((k) => shots.some((s) => s.category === k)),
    [],
  );
  const nextLanguage = language === 'id' ? 'en' : 'id';

  const chip = (active: boolean) =>
    `min-h-10 shrink-0 rounded-full px-3.5 text-[0.875rem] sm:px-4 font-bold whitespace-nowrap transition-colors duration-200 ${
      active ? 'bg-accent text-accent-ink' : 'text-ink hover:bg-ink/10'
    }`;

  return (
    <div className={view === 'canvas' ? 'h-dvh overflow-hidden' : 'min-h-dvh'}>
      <a
        href="#shots"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-5 focus:py-2.5 focus:text-ground"
      >
        {t(ui.skipToContent)}
      </a>

      {/* Floating profile card and navigation. It floats over the canvas, so it
          is the one surface here that casts a shadow. */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex flex-wrap items-start justify-between gap-3 p-[clamp(0.75rem,2vw,1.5rem)]">
        <div className="pointer-events-auto flex items-center gap-3 rounded-[14px] bg-surface py-2.5 pr-5 pl-2.5 shadow-[0_12px_30px_rgb(0_0_0/0.45)]" /* taste-skill-ignore: floats over the canvas */>
          <img
            src={playground.profile.avatar.src}
            width={playground.profile.avatar.width}
            height={playground.profile.avatar.height}
            alt=""
            className="size-11 rounded-full object-cover object-[50%_22%]"
          />
          <div className="min-w-0">
            <h1 className="text-[1rem] leading-tight font-bold">
              {t(playground.title)}
              <span className="sr-only">, {t(playground.intro)}</span>
            </h1>
            <p className="text-[0.875rem] leading-tight text-muted">
              {playground.profile.name} · {t(playground.profile.role)}
            </p>
          </div>
          {playground.profile.available ? (
            <p className="ml-1 hidden items-center gap-2 rounded-full bg-ground px-3 py-1.5 text-[0.8125rem] font-medium sm:flex">
              <span aria-hidden="true" className="size-2 rounded-full bg-accent" />
              {t(playground.profile.status)}
            </p>
          ) : null}
        </div>

        <nav
          aria-label={t(ui.mainNav)}
          className="pointer-events-auto flex items-center gap-1 rounded-full bg-surface p-1.5 shadow-[0_12px_30px_rgb(0_0_0/0.45)]" /* taste-skill-ignore: floats over the canvas */
        >
          <div role="group" aria-label={t(playground.viewLabel)} className="flex shrink-0 items-center gap-1">
            {(['canvas', 'list'] as const).map((v) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={chip(view === v)}>
                {t(playground[v === 'canvas' ? 'grid' : 'list'])}
              </button>
            ))}
          </div>
          <ul className="ml-1 flex items-center">
            {playground.nav.map((link) => (
              <li key={link.to} className={link.to === '/' ? '' : 'hidden md:block'}>
                <NavLink
                  to={link.to}
                  end
                  className="flex min-h-10 items-center rounded-full px-4 text-[0.875rem] text-ink no-underline transition-colors hover:bg-ink/10"
                >
                  {t(link.label)}
                </NavLink>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={toggleLanguage}
            lang={nextLanguage}
            aria-label={`${t(ui.languageLabel)}: ${languageNames[nextLanguage]}`}
            className="min-h-10 rounded-full px-3 text-[0.875rem] text-muted hover:text-ink"
          >
            {nextLanguage.toUpperCase()}
          </button>
        </nav>
      </header>

      <main id="shots">
        {visible.length === 0 ? (
          <p className="grid h-dvh place-items-center font-title text-[1.75rem] text-muted">{t(playground.empty)}</p>
        ) : view === 'canvas' ? (
          <InfiniteCanvas key={filter} shots={visible} onOpen={setOpen} reducedMotion={reduced} />
        ) : (
          <ShotList shots={visible} onOpen={setOpen} />
        )}
      </main>

      {/* Floating bar: category, All by default. */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center p-[clamp(0.75rem,2vw,1.5rem)]">
        <div
          className="pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-full bg-surface p-1.5 shadow-[0_12px_30px_rgb(0_0_0/0.45)] [scrollbar-width:none]" /* taste-skill-ignore: floats over the canvas */
        >
          <div role="group" aria-label={t(playground.filterLabel)} className="flex shrink-0 items-center gap-1">
            <button type="button" aria-pressed={filter === 'all'} onClick={() => setFilter('all')} className={chip(filter === 'all')}>
              {t(playground.all)}
            </button>
            {used.map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
                className={chip(filter === key)}
              >
                {t(categories[key])}
              </button>
            ))}
          </div>
        </div>
      </div>

      <Lightbox shots={visible} index={open} onChange={setOpen} />
    </div>
  );
}
