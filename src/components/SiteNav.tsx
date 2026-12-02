import { useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { languageNames, nav, ui } from '@/content/site';
import { useI18n } from '@/lib/i18n';
import { Pill } from './kit/Actions';

/**
 * The site bar — Figma "Header": four plain links on the left, the two
 * actions on the right, no bar chrome behind them. `overlay` lays it over a
 * full-bleed hero picture instead of taking room above the page.
 *
 * Below the md breakpoint the links move into a full-screen sheet built on a
 * native <dialog>, which brings focus trapping, Esc to close and the inert
 * page behind it for free.
 */
export function SiteNav({ overlay = false }: { overlay?: boolean }) {
  const { t, language, toggleLanguage } = useI18n();
  const nextLanguage = language === 'id' ? 'en' : 'id';
  const sheet = useRef<HTMLDialogElement>(null);
  const { pathname, hash } = useLocation();

  // Close the sheet whenever the route changes (a link inside it was used).
  useEffect(() => {
    sheet.current?.close();
  }, [pathname, hash]);

  // NavLink only compares paths, so "/#experience" would be marked current on
  // every visit to the home page. A hash link is a plain Link, current only
  // when its own hash is.
  const item = (to: string, label: string, extra = '', onClick?: () => void) => {
    const base = `no-underline transition-colors duration-200 hover:text-accent ${extra}`;
    const [path, fragment] = to.split('#');
    if (fragment !== undefined) {
      const current = pathname === (path || '/') && hash === `#${fragment}`;
      return (
        <Link
          to={to}
          onClick={onClick}
          aria-current={current ? 'location' : undefined}
          className={`${base} ${current ? 'text-accent' : 'text-ink'}`}
        >
          {label}
        </Link>
      );
    }
    return (
      <NavLink
        to={to}
        end
        onClick={onClick}
        className={({ isActive }) => `${base} ${isActive ? 'text-accent' : 'text-ink'}`}
      >
        {label}
      </NavLink>
    );
  };

  const languageButton = (
    <button
      type="button"
      onClick={toggleLanguage}
      lang={nextLanguage}
      aria-label={`${t(ui.languageLabel)}: ${languageNames[nextLanguage]}`}
      className="min-h-11 px-1 text-[0.9375rem] text-muted transition-colors duration-200 hover:text-ink"
    >
      {nextLanguage.toUpperCase()}
    </button>
  );

  return (
    <header
      className={`wrap flex items-center justify-between gap-6 py-6 ${overlay ? 'absolute inset-x-0 top-0 z-30' : 'relative'}`}
    >
      <nav aria-label={t(ui.mainNav)} className="hidden md:block">
        <ul className="flex items-center gap-9 text-[0.9375rem]">
          {nav.links.map((link) => (
            <li key={link.to}>
              {item(link.to, t(link.label))}
            </li>
          ))}
        </ul>
      </nav>

      {/* On phones the name stands in for the links, so the bar still says
          whose site this is and still leads home. */}
      <NavLink to="/" className="font-title text-[1.375rem] leading-none no-underline md:hidden" aria-label={t(ui.home)}>
        Brama
      </NavLink>

      <div className="flex items-center gap-3">
        <div className="hidden md:block">{languageButton}</div>
        <div className="hidden md:block">
          <Pill href={nav.actions.linkedin.href}>{nav.actions.linkedin.label}</Pill>
        </div>
        <Pill href={nav.actions.cv.href} tone="lime">
          {t(nav.actions.cv.label)}
        </Pill>
        <button
          type="button"
          onClick={() => sheet.current?.showModal()}
          aria-haspopup="dialog"
          className="min-h-11 rounded-full bg-surface px-5 text-[0.875rem] font-bold md:hidden"
        >
          {t(ui.openMenu)}
        </button>
      </div>

      <dialog
        ref={sheet}
        aria-label={t(ui.mainNav)}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-ground p-0 text-ink backdrop:bg-ground md:hidden"
      >
        <div className="wrap flex h-full flex-col py-6">
          <div className="flex items-center justify-between">
            <NavLink to="/" className="font-title text-[1.375rem] leading-none no-underline" aria-label={t(ui.home)}>
              Brama
            </NavLink>
            <button
              type="button"
              onClick={() => sheet.current?.close()}
              className="min-h-11 rounded-full bg-surface px-5 text-[0.875rem] font-bold"
              autoFocus
            >
              {t(ui.closeMenu)}
            </button>
          </div>

          <nav aria-label={t(ui.mainNav)} className="mt-14">
            <ul className="flex flex-col gap-4">
              {nav.links.map((link) => (
                <li key={link.to}>
                  {item(link.to, t(link.label), 'font-title text-[2.75rem] leading-[1.1]', () =>
                    sheet.current?.close(),
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-auto flex flex-wrap items-center gap-3">
            <Pill href={nav.actions.linkedin.href}>{nav.actions.linkedin.label}</Pill>
            {languageButton}
          </div>
        </div>
      </dialog>
    </header>
  );
}
