import { useEffect, useRef, useState, type RefObject } from 'react';
import { useReducedMotion } from 'motion/react';
import sky from '@/assets/space/works/sky.webp';
import type { Drift, Route } from './drift';

/**
 * Space behind the works and the explorations, alive like the home page's (Brama, 2026-12-17). A
 * still of the same sky is there at once; the moving scene (drift.ts, on its
 * own with three.js) fades in over it. Under reduced motion, and without
 * WebGL, the still stays.
 */
export function SpaceBackdrop({
  drift: shared,
  bare = false,
  route,
  stopsAt,
}: {
  /** Filled with the running scene, for a page that moves it itself. */
  drift?: RefObject<Drift | null>;
  /** Only the Milky Way and the stars, without the planets. */
  bare?: boolean;
  /** Planets met one after another down the page, instead of the two in the corners. */
  route?: Route;
  /** The parts of the page each planet stands beside, in turn (a case study's chapters). */
  stopsAt?: string;
}) {
  const routeNow = useRef(route);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Drift | null>(null);
  const bareNow = useRef(bare);
  useEffect(() => {
    bareNow.current = bare;
    scene.current?.bare(bare);
  }, [bare]);
  const reduced = useReducedMotion() ?? false;
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (reduced) return;
    const element = canvas.current!;
    let drift: Drift | null = null;
    let gone = false;
    let from = window.scrollY;

    /** How far down the page, and how far there is to go, in screens. */
    const travel = () => {
      const screen = window.innerHeight;
      const length = document.documentElement.scrollHeight - screen;
      // Each planet stops where its part of the page has scrolled to the top.
      const stops = stopsAt
        ? [...document.querySelectorAll(stopsAt)].map(
            (part) => (part.getBoundingClientRect().top + window.scrollY) / screen,
          )
        : undefined;
      drift?.travel(window.scrollY / screen, length / screen, stops);
    };
    const onScroll = () => {
      const moved = (window.scrollY - from) / window.innerHeight;
      from = window.scrollY;
      // More than a screen at once is the deck going back to its middle.
      if (Math.abs(moved) < 1) drift?.push(moved);
      travel();
    };
    const observer = new ResizeObserver(() => {
      drift?.resize(Math.max(1, element.clientWidth), Math.max(1, element.clientHeight));
      travel();
    });
    // The parts of the page may come in after the scene is ready (a case study's
    // body is loaded on its own), so the stops are looked up again as it grows.
    const growth = new ResizeObserver(travel);
    import('./drift')
      .then(({ createDrift }) =>
        gone
          ? null
          : createDrift(element, matchMedia('(pointer: coarse)').matches, routeNow.current),
      )
      .then((made) => {
        if (!made) return;
        if (gone) return made.dispose();
        drift = made;
        made.bare(bareNow.current, true);
        travel();
        scene.current = made;
        if (shared) shared.current = made;
        observer.observe(element);
        if (stopsAt) growth.observe(document.body);
        setRunning(true);
      })
      .catch(() => undefined);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      gone = true;
      observer.disconnect();
      growth.disconnect();
      window.removeEventListener('scroll', onScroll);
      if (shared) shared.current = null;
      scene.current = null;
      drift?.dispose();
      setRunning(false);
    };
  }, [reduced, shared, stopsAt]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 bg-space">
      <img src={sky} width={1920} height={1200} alt="" className="size-full object-cover" />
      {reduced ? null : (
        <canvas
          ref={canvas}
          className={`absolute inset-0 size-full transition-opacity duration-1000 ${running ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
    </div>
  );
}
