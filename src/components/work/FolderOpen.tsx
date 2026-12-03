import { useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import { animate } from 'motion/react';
import { KRAFT_TAB, kraftBoard } from './CaseFolder';
import { ease } from '@/lib/motion';
import { nextFrame } from '@/lib/frames';
import { loadCaseStudy, preload } from '@/lib/pages';

/**
 * Opening a case file on the Works page, and closing it again (Brama,
 * 2026-12-03, after Figma 72:1112):
 *
 *   1 to the middle  the chosen folder lifts out of the grid and glides to the
 *                    middle of the screen, a little larger, while the page
 *                    behind it dims under a dark, see-through veil.
 *   2 open           the folder opens like a book: its cover swings over on
 *                    its left edge. Inside there is no picture and no name:
 *                    the inside of the cover carries a slanted "DOCUMENT"
 *                    watermark in a darker kraft, the right-hand page a flat
 *                    stack of paper.
 *   3 zoom           the open folder zooms in until it fills the screen, the
 *                    screen settles on the ground and the case study loads.
 *
 * The case study's Back link plays the same steps in reverse: zoom out, close,
 * fly back into its place in the grid, veil off. The browser's back button
 * plays nothing (only the Back link carries the return note), as on the home
 * page.
 *
 * The book is drawn in an overlay mounted once in <App>, so it survives the
 * page change. Under reduced motion every step is a plain crossfade.
 */

type Flight = {
  /** Case-study path, e.g. /case/school-bus-tracker. */
  to: string;
  label: string;
  cover: { src: string; srcSet?: string };
  /** The Works page as it was left: its scroll and its filter. */
  scrollY: number;
  filter: string;
};

let flight: Flight | null = null;
let shown = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

const layer: {
  veil: HTMLDivElement | null;
  book: HTMLDivElement | null;
  cover: HTMLDivElement | null;
  curtain: HTMLDivElement | null;
} = { veil: null, book: null, cover: null, curtain: null };

/** How dark the veil over the page gets while the book is out. */
const DIM = 0.82;
const RATIO = 310 / 420;

/** The inside watermark: the kraft, a few shades darker and see-through. */
const WATERMARK = 'var(--kraft-watermark)';

/** The stack on the right-hand page, bottom sheet first. Flat, no lines. */
const PAPERS = [
  { inset: '5.5% 4% 3% 6%', rotate: 1.6, color: 'var(--paper-back)' },
  { inset: '4.5% 5.5% 4% 4.5%', rotate: -1.2, color: 'var(--paper-mid)' },
  { inset: '4% 5% 4.5% 5%', rotate: 0.4, color: 'var(--paper)' },
] as const;
const px = (n: number) => `${n}px`;

/** The folder's size and place in the middle of the screen, closed and open. */
function middle() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const w = Math.min(vw * 0.44, (vh * 0.56) / RATIO, 560);
  const h = w * RATIO;
  return {
    w,
    h,
    top: (vh - h) / 2,
    // The book is two folders wide; the folder is its right-hand half.
    closedLeft: vw / 2 - 1.5 * w,
    openLeft: vw / 2 - w,
    // Enough zoom for the open spread to cover the screen.
    zoom: Math.max(vw / (2 * w), vh / h) * 1.08,
  };
}

/** Put the book (two folders wide) so that its right half sits on `r`. */
function placeOn(
  book: HTMLElement,
  r: { left: number; top: number; width: number; height: number },
) {
  Object.assign(book.style, {
    left: px(r.left - r.width),
    top: px(r.top),
    width: px(r.width * 2),
    height: px(r.height),
  });
}

async function show(f: Flight) {
  flight = f;
  shown = true;
  emit();
  await nextFrame();
  return layer;
}

function clear() {
  shown = false;
  emit();
}

/** Works page → case study. Resolves when it is safe to navigate. */
export async function openFolder(opts: {
  folder: HTMLElement;
  flight: Omit<Flight, 'scrollY'>;
  reduced: boolean;
}) {
  preload(loadCaseStudy);
  const { veil, book, cover, curtain } = await show({ ...opts.flight, scrollY: window.scrollY });
  if (!veil || !book || !cover || !curtain) return;

  if (opts.reduced) {
    await animate(curtain, { opacity: [0, 1] }, { duration: 0.25 });
    return;
  }

  const m = middle();
  placeOn(book, opts.folder.getBoundingClientRect());
  book.style.opacity = '1';
  opts.folder.style.visibility = 'hidden';

  // 1 to the middle, the page dims behind it.
  await Promise.all([
    animate(veil, { opacity: [0, DIM] }, { duration: 0.45 }),
    animate(
      book,
      { left: px(m.closedLeft), top: px(m.top), width: px(m.w * 2), height: px(m.h) },
      { duration: 0.5, ease: ease.flight },
    ),
  ]);

  // 2 open like a book: the cover swings over to the left, the spread centres.
  await Promise.all([
    animate(cover, { rotateY: [0, -180] }, { duration: 0.7, ease: ease.flight }),
    animate(book, { left: px(m.openLeft) }, { duration: 0.7, ease: ease.flight }),
  ]);

  // 3 zoom in until it fills the screen, then settle on the ground.
  // The dark comes in early and slowly, under the zoom, so the change of
  // page never flickers.
  await Promise.all([
    animate(book, { scale: [1, m.zoom] }, { duration: 0.75, ease: ease.flight }),
    animate(curtain, { opacity: [0, 1] }, { duration: 0.6, delay: 0.15, ease: ease.standard }),
  ]);
  opts.folder.style.visibility = '';
}

/** The case study, once rendered: lift the curtain the flight left. */
export async function landFromFolder() {
  if (!shown || !layer.curtain) return;
  // Under the closed curtain: take the book and the veil away first, so
  // lifting it shows the case study and nothing of the folder.
  if (layer.book) layer.book.style.opacity = '0';
  if (layer.veil) layer.veil.style.opacity = '0';
  await animate(layer.curtain, { opacity: 0 }, { duration: 0.5, ease: ease.standard });
  clear();
}

/** Whether the case study at `path` was opened from a case file. */
export function canCloseBack(path: string) {
  return flight?.to === path;
}

/** The Works page as it was left, for the return. */
export function pendingClose() {
  return flight ? { to: flight.to, scrollY: flight.scrollY, filter: flight.filter } : null;
}

/**
 * Back link on the case study: the screen goes dark first; only then, out of
 * sight under the curtain, is the open, zoomed book put in place.
 */
export async function closeFromCase(reduced: boolean) {
  if (!flight) return;
  const { veil, book, cover, curtain } = await show(flight);
  if (!veil || !book || !cover || !curtain) return;
  book.style.opacity = '0';
  veil.style.opacity = '0';
  await animate(
    curtain,
    { opacity: [0, 1] },
    { duration: reduced ? 0.25 : 0.45, ease: ease.standard },
  );
  if (reduced) return;
  const m = middle();
  Object.assign(book.style, {
    left: px(m.openLeft),
    top: px(m.top),
    width: px(m.w * 2),
    height: px(m.h),
  });
  cover.style.transform = 'rotateY(-180deg)';
  book.style.transform = `scale(${m.zoom})`;
  veil.style.opacity = String(DIM);
  book.style.opacity = '1';
}

/**
 * Works page, back from a case study: under the open book, zoom out, close
 * the cover, fly back into the grid and lift the veil.
 */
export async function closeIntoFolder(opts: { folder: HTMLElement; reduced: boolean }) {
  const { veil, book, cover, curtain } = layer;
  if (!flight || !veil || !book || !cover || !curtain) return;

  if (opts.reduced) {
    await animate(curtain, { opacity: 0 }, { duration: 0.25 });
  } else {
    opts.folder.style.visibility = 'hidden';
    const m = middle();
    const r = opts.folder.getBoundingClientRect();
    // 3 → zoom back out.
    await Promise.all([
      animate(curtain, { opacity: 0 }, { duration: 0.55, ease: ease.standard }),
      animate(book, { scale: [m.zoom, 1] }, { duration: 0.75, ease: ease.flight }),
    ]);
    // 2 → close the cover.
    await Promise.all([
      animate(cover, { rotateY: [-180, 0] }, { duration: 0.7, ease: ease.flight }),
      animate(book, { left: px(m.closedLeft) }, { duration: 0.7, ease: ease.flight }),
    ]);
    // 1 → back into its place, the veil lifts.
    await Promise.all([
      animate(
        book,
        {
          left: px(r.left - r.width),
          top: px(r.top),
          width: px(r.width * 2),
          height: px(r.height),
        },
        { duration: 0.5, ease: ease.flight },
      ),
      animate(veil, { opacity: 0 }, { duration: 0.45, delay: 0.05 }),
    ]);
    opts.folder.style.visibility = '';
  }
  flight = null;
  clear();
}

/** The overlay: the veil, the book (cover + right-hand page) and a curtain. */
export function FolderOpenLayer() {
  const active = useSyncExternalStore(subscribe, () => shown);
  const veil = useRef<HTMLDivElement>(null);
  const book = useRef<HTMLDivElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  const curtain = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    layer.veil = veil.current;
    layer.book = book.current;
    layer.cover = cover.current;
    layer.curtain = curtain.current;
  });

  if (!active || !flight) return null;
  const f = flight;
  const photo = (
    <img
      src={f.cover.src}
      srcSet={f.cover.srcSet}
      sizes="50vw"
      alt=""
      className="size-full object-cover"
    />
  );

  return (
    <div aria-hidden="true" className="pointer-events-auto fixed inset-0 z-[60]">
      <div ref={veil} className="fixed inset-0 bg-ground opacity-0" />
      <div ref={book} className="fixed opacity-0 [perspective:2400px]">
        {/* Right-hand page: the folder's back, its tab and a stack of paper. */}
        <div className="absolute inset-y-0 right-0 w-1/2">
          {/* The top sheet peeking over the folder, as in the grid. */}
          <div className="absolute top-[7%] right-[3.8%] left-[5.7%] h-[30%] rounded-[2px] bg-paper" />
          <div
            className="absolute top-0 left-0 flex h-[11%] min-w-[36%] items-center rounded-t-[6px] px-[4%] pb-[1%]"
            style={{ backgroundColor: KRAFT_TAB }}
          >
            <span className="truncate text-[clamp(0.6875rem,0.6rem+0.2vw,0.8125rem)] leading-none font-semibold text-kraft-ink">
              {f.label}
            </span>
          </div>
          <div
            className="absolute inset-x-0 top-[9.7%] bottom-0 rounded-[6px]"
            style={{ backgroundImage: kraftBoard }}
          >
            {/* Flat sheets, each a little off square, the top one cleanest. */}
            {PAPERS.map((p, i) => (
              <div
                key={i}
                className="absolute rounded-[2px]"
                style={{ inset: p.inset, rotate: `${p.rotate}deg`, backgroundColor: p.color }}
              />
            ))}
          </div>

          {/* The cover, hinged on its left edge (the spine of the book). */}
          <div
            ref={cover}
            className="absolute inset-x-0 top-[9.7%] bottom-0 origin-left [transform-style:preserve-3d]"
          >
            {/* Outside: the folder as it lay in the grid. */}
            <div
              className="absolute inset-0 rounded-[6px] [backface-visibility:hidden]"
              style={{ backgroundImage: kraftBoard }}
            >
              <div className="absolute top-[2%] right-[2.4%] bottom-[1.8%] left-[2%] bg-print p-[1.3%]">
                <div className="size-full overflow-hidden rounded-[1px]">{photo}</div>
              </div>
            </div>
            {/* Inside: plain kraft with a slanted watermark, as on a doc. */}
            <div
              className="@container absolute inset-0 grid [transform:rotateY(180deg)] place-items-center overflow-hidden rounded-[6px] [backface-visibility:hidden]"
              style={{ backgroundImage: kraftBoard }}
            >
              <span
                className="-rotate-[30deg] text-[13.5cqw] leading-none font-bold tracking-[0.04em] whitespace-nowrap select-none"
                style={{ color: WATERMARK }}
              >
                DOCUMENT
              </span>
            </div>
          </div>
        </div>
      </div>
      <div ref={curtain} className="fixed inset-0 bg-ground opacity-0" />
    </div>
  );
}
