import { useEffect, useId, useRef, useState } from "react";
import { useSlide } from "@/lib/slide";
import { useReducedMotion } from "motion/react";
import { NavLink, useLocation } from "react-router-dom";
import { nav, profiles, ui } from "@/content/site";
import { useI18n } from "@/lib/i18n";
import { BrushFill, brushClasses, Pill } from "./kit/Actions";
import { LanguageSwitch } from "./LanguageSwitch";

/** Past this many pixels the bar starts to hide on the way down. */
const TOP_ZONE = 80;
/** Scroll that has to accumulate before the bar reacts, so a jitter does not flicker it. */
const THRESHOLD = 8;

/**
 * The bar's backdrop once the page has scrolled: a dark band whose lower edge
 * swells and dips like a hand-cut strip of paper under the links, then runs
 * straight under the buttons, with three thin translucent lines riding it.
 */
function WavyBackdrop() {
  const id = useId();
  const curve = (dy: number) =>
    `M0 ${72 + dy} C 180 ${94 + dy}, 360 ${58 + dy}, 560 ${74 + dy} S 820 ${84 + dy}, 920 ${84 + dy} L 1440 ${84 + dy}`;
  const lines = [
    { key: "accent", colour: "var(--accent)", dy: 7, width: 1.5, opacity: 0.7 },
    { key: "slate", colour: "var(--slate)", dy: 13, width: 1.25, opacity: 1 },
    { key: "ink", colour: "var(--ink)", dy: 19, width: 1, opacity: 0.35 },
  ];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 112"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[calc(100%+26px)] w-full"
    >
      <defs>
        {/* Each line fades out at its ends. taste-skill-ignore: line fade, as designed */}
        {lines.map((l) => (
          <linearGradient
            key={l.key}
            id={`${id}-${l.key}`}
            x1="0"
            x2="1"
            y1="0"
            y2="0"
          >
            <stop offset="0" stopColor={l.colour} stopOpacity="0" />
            <stop offset="0.3" stopColor={l.colour} stopOpacity="0.55" />
            <stop offset="0.7" stopColor={l.colour} stopOpacity="0.55" />
            <stop offset="1" stopColor={l.colour} stopOpacity="0" />
          </linearGradient>
        ))}
      </defs>
      <path d={`${curve(0)} L1440 0 L0 0 Z`} fill="rgb(20 25 37 / 0.96)" />
      {lines.map((l) => (
        <path
          key={l.key}
          d={curve(l.dy)}
          fill="none"
          stroke={`url(#${id}-${l.key})`}
          strokeWidth={l.width}
          vectorEffect="non-scaling-stroke"
          opacity={l.opacity}
        />
      ))}
    </svg>
  );
}

/**
 * The site bar — Figma "Header": three links on the left, the language switch
 * and two brush buttons on the right.
 *
 * It is fixed to the top and gets out of the way: scrolling down hides it,
 * scrolling up brings it back on its wavy backdrop. At the very top of the
 * page it sits bare over the hero (`overlay`) or over the page ground. It never
 * hides while it holds keyboard focus or the menu is open; under reduced
 * motion it appears and disappears without sliding.
 *
 * Below the md breakpoint the links move into a full-screen sheet built on a
 * native <dialog>, which brings focus trapping, Esc to close and the inert
 * page behind it for free.
 */
export function SiteNav({
  overlay = false,
  solid = false,
}: {
  overlay?: boolean;
  /** Keep the backdrop even at the top, for pages whose content moves under the bar. */
  solid?: boolean;
}) {
  const { t } = useI18n();
  const reduced = useReducedMotion() ?? false;
  const sheet = useRef<HTMLDialogElement>(null);
  const bar = useRef<HTMLElement>(null);
  const { pathname, hash } = useLocation();
  const [hidden, setHidden] = useState(false);
  const slide = useSlide();
  const [atTop, setAtTop] = useState(true);

  // Close the sheet whenever the route changes (a link inside it was used).
  useEffect(() => {
    sheet.current?.close();
  }, [pathname, hash]);

  useEffect(() => {
    let last = window.scrollY;
    let travelled = 0;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const delta = y - last;
      last = y;
      setAtTop(y < TOP_ZONE);
      if (y < TOP_ZONE) {
        travelled = 0;
        setHidden(false);
        return;
      }
      // Count travel in one direction; a change of direction starts over.
      travelled =
        Math.sign(delta) === Math.sign(travelled) ? travelled + delta : delta;
      // Only keyboard focus keeps the bar out: a mouse click on the language
      // switch leaves focus in the bar, and the bar must still hide after it.
      const active = document.activeElement;
      const holdsFocus =
        !!active &&
        (bar.current?.contains(active) ?? false) &&
        active.matches(":focus-visible");
      if (travelled > THRESHOLD && !holdsFocus) setHidden(true);
      if (travelled < -THRESHOLD) setHidden(false);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // A link is current on its own page and on any page under it
  // (/works/… stays on Works). The current one is in the accent yellow,
  // carries aria-current and sits on a short yellow brush underline.
  const item = (
    to: string,
    label: string,
    extra = "",
    onClick?: () => void,
  ) => (
    <NavLink
      to={to}
      end={to === "/"}
      onClick={(e) => {
        slide(to)(e);
        onClick?.();
      }}
      className={({ isActive }) =>
        `relative inline-block no-underline transition-colors duration-200 hover:text-accent ${isActive ? "text-accent" : "text-ink"} ${extra}`
      }
    >
      {({ isActive }) => (
        <>
          {label}
          {isActive ? (
            <svg
              aria-hidden="true"
              viewBox="0 0 60 6"
              preserveAspectRatio="none"
              className="absolute inset-x-0 -bottom-2 h-[5px] w-full text-accent"
            >
              <path
                d="M1 3.5C15 2 35 1.5 59 3"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          ) : null}
        </>
      )}
    </NavLink>
  );

  const motionClass = reduced
    ? ""
    : "transition-[translate] duration-300 ease-[cubic-bezier(.22,1,.36,1)]";

  return (
    <>
      <header
        ref={bar}
        onFocus={(e) => {
          if (e.target.matches(":focus-visible")) setHidden(false);
        }}
        // The bar stays put while the page under it slides (index.css).
        style={{ viewTransitionName: "site-bar" }}
        className={`fixed inset-x-0 top-0 z-40 isolate ${motionClass} ${hidden ? "-translate-y-[calc(100%+30px)]" : "translate-y-0"}`}
      >
        {atTop && !solid ? null : <WavyBackdrop />}
        <div className="wrap flex items-center justify-between gap-6 py-5">
          <div className="hidden md:block">
            <nav aria-label={t(ui.mainNav)}>
              <ul className="flex items-center gap-9 text-[0.9375rem]">
                {[{ to: "/", label: nav.home }, ...nav.links].map((link) => (
                  <li key={link.to}>{item(link.to, t(link.label))}</li>
                ))}
              </ul>
            </nav>
          </div>

          {/* On phones Home stands in for the links; the rest are in the menu. */}
          <div className="md:hidden">{item("/", t(nav.home))}</div>

          <div className="flex items-center gap-3">
            <div className="hidden md:block">
              <LanguageSwitch />
            </div>
            <div className="hidden md:block">
              <Pill href={profiles.linkedin.href} className="w-[7.5rem]">
                {t(profiles.linkedin.label)}
              </Pill>
            </div>
            {/* Fixed widths, so switching language never resizes the bar. */}
            <Pill href={profiles.cv.href} tone="primary" className="w-[9.5rem]">
              {t(profiles.cv.label)}
            </Pill>
            <button
              type="button"
              onClick={() => sheet.current?.showModal()}
              aria-haspopup="dialog"
              className={`${brushClasses("white", "sm")} md:hidden`}
            >
              <BrushFill tone="white" />
              {t(ui.openMenu)}
            </button>
          </div>
        </div>
      </header>

      {/* Pages without a full-bleed hero keep their content clear of the bar. */}
      {overlay ? null : <div aria-hidden="true" className="h-[84px]" />}

      <dialog
        ref={sheet}
        aria-label={t(ui.mainNav)}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-ground p-0 text-ink backdrop:bg-ground md:hidden"
      >
        <div className="wrap flex h-full flex-col py-6">
          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={() => sheet.current?.close()}
              className={brushClasses("white", "sm")}
              autoFocus
            >
              <BrushFill tone="white" />
              {t(ui.closeMenu)}
            </button>
          </div>

          <nav aria-label={t(ui.mainNav)} className="mt-14">
            <ul className="flex flex-col gap-4">
              {[{ to: "/", label: nav.home }, ...nav.links].map((link) => (
                <li key={link.to}>
                  {item(
                    link.to,
                    t(link.label),
                    "font-title text-[2.75rem] leading-[1.1]",
                    () => sheet.current?.close(),
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-auto flex flex-wrap items-center gap-4">
            <Pill href={profiles.linkedin.href}>
              {t(profiles.linkedin.label)}
            </Pill>
            <LanguageSwitch />
          </div>
        </div>
      </dialog>
    </>
  );
}
