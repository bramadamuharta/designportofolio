import { useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import { animate } from 'motion/react';
import { ease } from '@/lib/motion';
import { nextFrame } from '@/lib/frames';
import { loadCaseStudy, preload } from '@/lib/pages';

/**
 * The flight between a work print (or a card on the Works page, which has no
 * pin) and its case study.
 *
 * Leaving: the pin pops off the print, the print's photograph lifts off and
 * zooms to fill the screen, the screen dips to the page ground (a quick fade),
 * the page changes underneath, and the dip clears.
 *
 * Coming back with the case study's own Back link: the reverse. The screen
 * dips, the home page comes back at the scroll position it was left at, the
 * full-screen photograph shrinks back into its print, and the pin is pressed
 * in again.
 *
 * Only the app's own Back link plays the return. The browser's back button
 * lands on a history entry that carries no return note, so it plays nothing.
 *
 * The overlay lives in <App>, outside the routes, so it survives the page
 * change. Every step is skipped under reduced motion (the caller navigates
 * straight away).
 */

export type FlightPhoto = {
  src: string;
  srcSet?: string;
  sizes?: string;
};

type Flight = {
  /** Case-study path the print links to, e.g. /case/school-bus-tracker. */
  to: string;
  photo: FlightPhoto;
  /** Where the home page was scrolled when the print was opened. */
  scrollY: number;
  /** The filters in the Works page's address, to come back to. */
  search: string;
};

/** The corners of a paper print. */
const PRINT = '2px';

let flight: Flight | null = null;
let shown = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** The overlay's two layers, registered by <CardFlightLayer>. */
const layer: { veil: HTMLDivElement | null; photo: HTMLImageElement | null } = {
  veil: null,
  photo: null,
};

function place(el: HTMLElement, r: { left: number; top: number; width: number; height: number }) {
  el.style.left = `${r.left}px`;
  el.style.top = `${r.top}px`;
  el.style.width = `${r.width}px`;
  el.style.height = `${r.height}px`;
}

const fullScreen = () => ({
  left: 0,
  top: 0,
  width: window.innerWidth,
  height: window.innerHeight,
});

function rectOf(el: Element) {
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height };
}

/** Pin off, photo up to full screen, dip to the ground. Resolves when it is safe to navigate. */
export async function flyToCase(opts: {
  to: string;
  photo: FlightPhoto;
  image: HTMLElement;
  pin: HTMLElement | null;
  corners?: string;
  search?: string;
}) {
  preload(loadCaseStudy);
  flight = {
    to: opts.to,
    photo: opts.photo,
    scrollY: window.scrollY,
    search: opts.search ?? '',
  };
  shown = true;
  emit();
  await nextFrame();
  const { veil, photo } = layer;
  if (!veil || !photo) return;

  if (opts.pin) {
    await animate(
      opts.pin,
      { y: [0, -34], x: [0, 16], rotate: [0, 38], opacity: [1, 0] },
      { duration: 0.32, ease: ease.sine },
    );
  }

  place(photo, rectOf(opts.image));
  void animate(photo, { opacity: [0, 1] }, { duration: opts.corners ? 0.18 : 0 });
  opts.image.style.visibility = 'hidden';
  const to = fullScreen();
  await animate(
    photo,
    {
      left: `${to.left}px`,
      top: `${to.top}px`,
      width: `${to.width}px`,
      height: `${to.height}px`,
      borderRadius: [opts.corners ?? PRINT, '0px'],
    },
    { duration: 0.7, ease: ease.flight },
  );
  await animate(veil, { opacity: [0, 1] }, { duration: 0.22 });
  photo.style.opacity = '0';
  // Put the print back as it was, for the browser's back button.
  opts.image.style.visibility = '';
  if (opts.pin) {
    opts.pin.style.opacity = '';
    opts.pin.style.transform = '';
  }
}

/** Called by the page that was flown to, once it has rendered: clear the dip. */
export async function landOnCase() {
  if (!shown || !layer.veil) return;
  await animate(layer.veil, { opacity: 0 }, { duration: 0.35, delay: 0.05 });
  shown = false;
  emit();
}

/** The print a return flight is heading for, and where the page was scrolled. */
export function pendingReturn() {
  return flight ? { to: flight.to, scrollY: flight.scrollY } : null;
}

/** Whether the app's Back link on this case study can fly back to a print. */
export function canFlyBack(path: string) {
  return flight?.to === path;
}

/** The Back link: dip to the ground before the home page comes back. */
export async function flyBackFromCase() {
  if (!flight) return null;
  shown = true;
  emit();
  await nextFrame();
  if (layer.veil) await animate(layer.veil, { opacity: [0, 1] }, { duration: 0.22 });
  return { search: flight.search };
}

/**
 * Home, back from a case study: the photo starts full screen under the dip,
 * the dip clears, the photo shrinks into its print, the pin goes back in.
 */
export async function landOnPrint(opts: {
  image: HTMLElement;
  pin: HTMLElement | null;
  corners?: string;
}) {
  const { veil, photo } = layer;
  if (!flight || !veil || !photo) return;
  if (opts.pin) opts.pin.style.opacity = '0';
  opts.image.style.visibility = 'hidden';
  place(photo, fullScreen());
  photo.style.opacity = '1';
  photo.style.borderRadius = '0px';
  await animate(veil, { opacity: 0 }, { duration: 0.3 });
  const to = rectOf(opts.image);
  await animate(
    photo,
    {
      left: `${to.left}px`,
      top: `${to.top}px`,
      width: `${to.width}px`,
      height: `${to.height}px`,
      borderRadius: ['0px', opts.corners ?? PRINT],
    },
    { duration: 0.7, ease: ease.flight },
  );
  opts.image.style.visibility = '';
  // A card has more in its window than the photograph: fade over to it.
  if (opts.corners) await animate(photo, { opacity: 0 }, { duration: 0.25 });
  else photo.style.opacity = '0';
  if (opts.pin) {
    opts.pin.style.opacity = '';
    await animate(
      opts.pin,
      { y: [-34, 0], x: [16, 0], rotate: [38, 0], opacity: [0, 1] },
      { duration: 0.45, ease: ease.overshoot },
    );
    opts.pin.style.transform = '';
  }
  flight = null;
  shown = false;
  emit();
}

/** The overlay itself: a dip layer and the flying photograph. Mounted once, in <App>. */
export function CardFlightLayer() {
  const active = useSyncExternalStore(subscribe, () => shown);
  const veil = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLImageElement>(null);

  useLayoutEffect(() => {
    layer.veil = veil.current;
    layer.photo = photo.current;
  });

  if (!active || !flight) return null;
  return (
    <div aria-hidden="true" className="pointer-events-auto fixed inset-0 z-[60]">
      <img
        ref={photo}
        src={flight.photo.src}
        srcSet={flight.photo.srcSet}
        sizes="100vw"
        alt=""
        className="fixed object-cover opacity-0"
      />
      <div ref={veil} className="fixed inset-0 bg-ground opacity-0" />
    </div>
  );
}
