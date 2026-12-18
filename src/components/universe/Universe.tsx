import { useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { profiles, ui, universe as copy } from '@/content/site';
import { useI18n } from '@/lib/i18n';
import still from '@/assets/space/overview.webp';
import stillTall from '@/assets/space/overview-tall.webp';
import { Arrow } from './Arrow';
import { BottomNav } from './BottomNav';
import { IntroLine } from './IntroLine';
import type { BodyId, ScreenPoint, Universe as Scene } from './scene';
import { bodies } from './system';

const ids: ReadonlyArray<BodyId> = ['sun', ...bodies.map((body) => body.id)];

type Phase = 'intro' | 'warp' | 'ready';

/**
 * Whether the welcome is over. It greets only whoever opens the site on this
 * page (Brama, 2026-12-17): opened on another page, or left for one, it is
 * over, pressed or not. Read once, as the site loads; a refresh starts over.
 */
let opened = window.location.pathname !== import.meta.env.BASE_URL;

/**
 * The home page: the solar system, two buttons at the top, the navigation at
 * the bottom, and beside the system a few words on who this is, which step
 * aside while the visitor turns or zooms it or looks at a planet.
 *
 * Every time the site is opened or refreshed "Welcome to my universe" rises
 * word by word over the open sky and a button offers the way in: the camera
 * rushes through the stars, slows, and comes to rest low over the orbits with
 * Earth in front. A click or a key cuts the flight short. Coming to Home from
 * another page, and under reduced motion, the page starts at the end of it.
 */
export function Universe() {
  const { t, language } = useI18n();
  const reduced = useReducedMotion() ?? false;
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Scene | null>(null);
  const buttons = useRef<Partial<Record<BodyId, HTMLButtonElement | null>>>({});
  const back = useRef<HTMLButtonElement>(null);
  const cameFrom = useRef<BodyId | null>(null);
  const [phase, setPhase] = useState<Phase>(() => (reduced || opened ? 'ready' : 'intro'));
  const [focus, setFocus] = useState<BodyId | null>(null);
  const [moving, setMoving] = useState(false);
  const [failed, setFailed] = useState(false);
  /* Start exploring was pressed before the scene was ready: it waits. */
  const [waiting, setWaiting] = useState(false);

  const words = copy.welcome[language];
  const nameOf = (id: BodyId) => t(id === 'sun' ? copy.sun : copy.planets[id]);

  const finish = () => {
    setWaiting(false);
    setPhase('ready');
  };

  useEffect(
    () => () => {
      opened = true;
    },
    [],
  );

  const warp = (universe: Scene) => {
    setWaiting(false);
    setPhase('warp');
    void universe.warp().then(finish);
  };
  const startExploring = () => {
    if (failed) finish();
    else if (scene.current) warp(scene.current);
    else setWaiting(true);
  };
  /* Read when the scene is ready, which may be long after this render. */
  const wanted = useRef(false);
  useEffect(() => {
    wanted.current = waiting;
  }, [waiting]);

  /* Build the scene; stand at the arrival at once when there is no intro. */
  useEffect(() => {
    const element = canvas.current!;
    const css = getComputedStyle(document.documentElement);
    const noIntro = phase === 'ready';
    let cancelled = false;
    let observer: ResizeObserver | undefined;

    const onFrame = (screen: Record<BodyId, ScreenPoint>) => {
      for (const id of ids) {
        const button = buttons.current[id];
        if (!button) continue;
        const point = screen[id];
        const hit = Math.min(96, Math.max(44, point.size * 2));
        // A body out of the picture, or behind the Sun, keeps its button for
        // the keyboard: it waits at the edge nearest to it and shows on focus.
        const room = hit / 2 + 8;
        const x = Math.min(element.clientWidth - room, Math.max(room, point.x));
        const y = Math.min(element.clientHeight - room, Math.max(room, point.y));
        button.style.setProperty('--hit', `${hit}px`);
        button.style.transform = `translate3d(${x - hit / 2}px, ${y - hit / 2}px, 0)`;
        button.toggleAttribute('data-away', !point.visible);
        button.toggleAttribute('data-flip', x > element.clientWidth * 0.75);
      }
    };

    import('./scene')
      .then(({ createUniverse }) =>
        createUniverse({
          canvas: element,
          reducedMotion: reduced,
          coarse: matchMedia('(pointer: coarse)').matches,
          colours: {
            orbit: css.getPropertyValue('--orbit').trim(),
            sunlight: css.getPropertyValue('--sunlight').trim(),
          },
          onFrame,
          onFocusChange: setFocus,
          onMoving: setMoving,
        }),
      )
      .then((created) => {
        if (cancelled) {
          created.dispose();
          return;
        }
        scene.current = created;
        if (import.meta.env.DEV) (window as unknown as { __universe: Scene }).__universe = created;
        observer = new ResizeObserver(([entry]) => {
          const box = entry!.contentRect;
          created.resize(Math.max(1, box.width), Math.max(1, box.height));
        });
        observer.observe(element);

        if (noIntro) created.arrive();
        else if (wanted.current) warp(created);
      })
      .catch(() => {
        if (!cancelled) {
          setFailed(true);
          if (wanted.current) finish();
        }
      });

    return () => {
      cancelled = true;
      observer?.disconnect();
      scene.current?.dispose();
      scene.current = null;
    };
    // The scene is built once; language and motion settings are read inside.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* A click or a key during the warp cuts it short. */
  useEffect(() => {
    if (phase !== 'warp') return;
    const skip = (event: Event) => {
      if (event instanceof KeyboardEvent) {
        // The held Enter that pressed the button, or a lone modifier.
        if (event.repeat || ['Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) return;
        // Tab should land on the first control, which only exists from now on.
        if (event.key === 'Tab') {
          event.preventDefault();
          setTimeout(() => document.querySelector<HTMLElement>('[data-first-control]')?.focus());
        }
      }
      scene.current?.arrive();
    };
    window.addEventListener('pointerdown', skip);
    window.addEventListener('keydown', skip);
    return () => {
      window.removeEventListener('pointerdown', skip);
      window.removeEventListener('keydown', skip);
    };
  }, [phase]);

  /* The page never scrolls: the wheel and touch belong to the system. */
  useEffect(() => {
    const root = document.documentElement;
    const previous = { overflow: root.style.overflow, gutter: root.style.scrollbarGutter };
    root.style.overflow = 'hidden';
    // No scrollbar's room to keep either: the canvas runs to the edge.
    root.style.scrollbarGutter = 'auto';
    return () => {
      root.style.overflow = previous.overflow;
      root.style.scrollbarGutter = previous.gutter;
    };
  }, []);

  /* Two fingers swiped turn the system and pinched zoom it (wheel.ts).
     Pinching on a trackpad reaches the page as a wheel with Ctrl held (in Safari
     as a gesture), and over anything but the canvas the browser would magnify
     the whole page: the two buttons and the navigation slid out of the window.
     Wherever it happens, the zoom belongs to the system. Ctrl/Cmd and + still
     enlarge the page. React listens passively, so these are added by hand. */
  const page = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = page.current!;
    const send = (event: WheelEvent) => canvas.current?.dispatchEvent(event);
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey) event.preventDefault();
      if (event.target === canvas.current) return;
      const copy = new WheelEvent('wheel', event);
      // The old delta tells a trackpad's swipe from a mouse's wheel (wheel.ts).
      Object.defineProperty(copy, 'wheelDeltaY', {
        value: (event as WheelEvent & { wheelDeltaY?: number }).wheelDeltaY,
      });
      send(copy);
    };
    let spread = 1;
    const onGesture = (event: Event) => {
      event.preventDefault();
      const { scale, clientX, clientY } = event as MouseEvent & { scale: number };
      // Fingers on glass already reach the canvas as two pointers.
      if (event.type === 'gesturechange' && navigator.maxTouchPoints === 0) {
        const deltaY = -240 * Math.log(scale / spread);
        send(
          new WheelEvent('wheel', { deltaY, ctrlKey: true, clientX, clientY, cancelable: true }),
        );
      }
      spread = scale;
    };
    const gestures = ['gesturestart', 'gesturechange', 'gestureend'];
    root.addEventListener('wheel', onWheel, { passive: false });
    for (const name of gestures) root.addEventListener(name, onGesture, { passive: false });
    return () => {
      root.removeEventListener('wheel', onWheel);
      for (const name of gestures) root.removeEventListener(name, onGesture);
    };
  }, []);

  /* Flying in from a planet's button moves focus to Back; flying out returns it. */
  useEffect(() => {
    const active = document.activeElement;
    if (focus) {
      const from = ids.find((id) => buttons.current[id] === active);
      if (from) {
        cameFrom.current = from;
        back.current?.focus();
      }
    } else if (cameFrom.current && active === document.body) {
      buttons.current[cameFrom.current]?.focus();
      cameFrom.current = null;
    }
  }, [focus]);

  /* Escape flies back out from a planet. */
  useEffect(() => {
    if (!focus) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') scene.current?.overview();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focus]);

  const ready = phase === 'ready';
  /* A drag that begins over a planet's button still belongs to the
     system; the scene itself tells a click on the planet from a drag. */
  const forward = (event: Event) => canvas.current?.dispatchEvent(event);
  const rise = (delay: number) => ({ '--d': `${delay}ms` }) as CSSProperties;

  return (
    <main
      ref={page}
      id="main"
      className="fixed inset-0 touch-none overflow-hidden bg-space font-epilogue text-starlight"
    >
      {ready ? (
        <header className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center gap-3 p-(--margin)">
          <a
            href={profiles.cv.href}
            download
            data-first-control
            className="space-glass space-button space-rise pointer-events-auto"
            style={rise(0)}
          >
            {t(profiles.cv.label)}
            <Arrow to="down" />
          </a>
          <a
            href={profiles.linkedin.href}
            target="_blank"
            rel="noreferrer"
            className="space-glass space-button space-rise pointer-events-auto"
            style={rise(80)}
          >
            {t(profiles.linkedin.label)}
            <span className="sr-only">, {t(ui.opensInNewTab)}</span>
            <Arrow to="out" />
          </a>
        </header>
      ) : null}

      <canvas
        ref={canvas}
        tabIndex={ready ? 0 : -1}
        role="application"
        aria-label={t(copy.canvasLabel)}
        hidden={failed}
        className="absolute inset-0 size-full touch-none outline-none"
      />
      {failed && ready ? (
        <picture>
          <source media="(max-aspect-ratio: 1/1)" srcSet={stillTall} width={1000} height={2000} />
          <img
            src={still}
            width={2400}
            height={1500}
            alt={t(copy.stillAlt)}
            className="absolute inset-0 size-full object-cover"
          />
        </picture>
      ) : null}

      {failed ? null : (
        <div
          role="group"
          aria-label={t(copy.planetsLabel)}
          inert={!ready}
          className="pointer-events-none absolute inset-0"
          onPointerDown={(event) => forward(new PointerEvent('pointerdown', event.nativeEvent))}
        >
          {ids.map((id) => (
            <button
              key={id}
              ref={(node) => {
                buttons.current[id] = node;
              }}
              type="button"
              data-away=""
              data-focused={focus === id ? '' : undefined}
              className="space-body pointer-events-auto"
              onClick={() => scene.current?.flyTo(id)}
            >
              <span>{nameOf(id)}</span>
            </button>
          ))}
        </div>
      )}

      {ready ? null : (
        <IntroLine words={words} leaving={phase === 'warp'}>
          <button
            type="button"
            aria-busy={waiting}
            className="space-glass space-button space-button-large"
            onClick={startExploring}
          >
            {t(waiting ? copy.loading : copy.start)}
            <Arrow />
          </button>
        </IntroLine>
      )}
      {phase === 'warp' ? (
        <p role="status" className="sr-only">
          {t(copy.skipIntro)}
        </p>
      ) : null}

      {ready ? (
        <div className="space-hello" data-aside={moving || focus ? '' : undefined}>
          <h1 className="space-rise" style={rise(200)}>
            <span>{t(copy.hello.greeting)}</span> <span>{copy.hello.name}</span>
          </h1>
          <div className="space-rise" style={rise(320)}>
            <p>{t(copy.hello.experience)}</p>
            <p>{t(copy.hello.belief)}</p>
          </div>
        </div>
      ) : null}

      {ready && focus ? (
        <div
          className="space-rise pointer-events-none absolute top-1/2 left-(--margin) z-10 -translate-y-1/2 max-sm:top-auto max-sm:bottom-32 max-sm:translate-y-0 sm:left-[8vw]"
          style={rise(250)}
        >
          <p
            aria-live="polite"
            className="font-tall text-(length:--step-tall) leading-[0.86] font-light tracking-[-0.01em] uppercase"
          >
            {nameOf(focus)}
          </p>
          <button
            ref={back}
            type="button"
            className="space-glass space-button pointer-events-auto mt-6"
            onClick={() => scene.current?.overview()}
          >
            <Arrow to="left" />
            {t(copy.backToOverview)}
          </button>
        </div>
      ) : null}

      {ready ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center p-(--margin)">
          <BottomNav className="space-rise pointer-events-auto max-sm:w-full" style={rise(160)} />
        </div>
      ) : null}
    </main>
  );
}
