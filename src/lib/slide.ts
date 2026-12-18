import type React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useReducedMotion } from 'motion/react';

/**
 * Pages slide sideways in the order of the site bar (Brama, 2026-12-03):
 * Home → Works → Exploration (/exploration) → About Me, with Experience, which
 * the bar does not list, before About Me. Going to a page further right,
 * it comes in from the right and pushes the current page off to the left;
 * going to a page further left, it comes in from the left and pushes the
 * current page off to the right. Same page, or a page outside the order, just
 * changes. A case study counts as Works, so the bar's links slide from it too
 * (its own Back link keeps the flight into its card).
 *
 * Built on the View Transitions API, started here by hand: React Router's own
 * `viewTransition` flag only works with a data router, and this app uses
 * <Routes>. <BrowserRouter> applies a navigation inside React.startTransition,
 * which flushSync does not force, so the update callback does not trust the
 * render to be done: it waits until the old page's <main id="main"> has left
 * the document and the new one is in, plus a frame for the scroll reset.
 * Without that the new snapshot was sometimes still the old page and the slide
 * looked like a plain cut (Brama, 2026-12-03). Every page therefore keeps its
 * <main> on id="main". A lazily loaded page (Exploration) is fetched before the
 * transition starts, so the slide never waits on the network. The keyframes
 * are in index.css under `html[data-slide]`. A browser without view
 * transitions, reduced motion and modified clicks just change page.
 */
export type Slide = 'forward' | 'back';

/** The site bar's order, left to right. */
const ORDER = ['/', '/works', '/exploration', '/experience', '/about'] as const;

function rank(path: string): number {
  const clean = (path.split(/[?#]/)[0] ?? '').replace(/(.)\/+$/, '$1');
  if (clean.startsWith('/case/')) return ORDER.indexOf('/works');
  return (ORDER as readonly string[]).indexOf(clean);
}

export function slideFor(from: string, to: string): Slide | null {
  const a = rank(from);
  const b = rank(to);
  if (a < 0 || b < 0 || a === b) return null;
  return b > a ? 'forward' : 'back';
}

/** Loaders for pages split out of the entry chunk, keyed by path. */
const preloads = new Map<string, () => Promise<unknown>>();
export function registerPreload(path: string, load: () => Promise<unknown>) {
  preloads.set(path, load);
}

let current: ViewTransition | null = null;

// Not requestAnimationFrame: rendering is held while the update callback
// runs, so frames may not come. React commits on its own scheduler.
const tick = (ms = 0) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * Resolves once `old` (the leaving page's <main>) is out of the document and a
 * new <main> is in, and its effects (the scroll reset) have had a moment. Gives up after 1.5s so the
 * page can never be stuck mid-transition.
 */
async function pageSwapped(old: HTMLElement | null) {
  const start = performance.now();
  while (performance.now() - start < 1500) {
    const now = document.getElementById('main');
    if (now && now !== old && (!old || !old.isConnected)) break;
    await tick(4);
  }
  await tick(16);
}

/** A click handler for a link that slides when it moves along the site bar's order. */
export function useSlide() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const reduced = useReducedMotion() ?? false;

  return (to: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    const slide = slideFor(pathname, to);
    if (!slide || reduced || !document.startViewTransition) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const load = preloads.get(to.split(/[?#]/)[0] ?? '');
    void (load ? load().catch(() => undefined) : Promise.resolve()).then(() => start(slide, to));
  };

  function start(slide: Slide, to: string) {
    // A click while a slide is still running finishes that one at once and
    // starts its own; a click is never swallowed.
    current?.skipTransition();
    document.documentElement.dataset.slide = slide;
    const old = document.getElementById('main');
    const transition = document.startViewTransition(async () => {
      navigate(to);
      await pageSwapped(old);
    });
    current = transition;
    void transition.finished.finally(() => {
      if (current !== transition) return;
      delete document.documentElement.dataset.slide;
      current = null;
    });
  }
}
