import { useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { LanguageSwitch } from '@/components/LanguageSwitch';
import { profiles, ui, universe as copy } from '@/content/site';
import { useI18n } from '@/lib/i18n';
import still from '@/assets/space/overview.webp';
import { BottomNav } from './BottomNav';
import { IntroLine } from './IntroLine';
import type { BodyId, ScreenPoint, Universe as Scene } from './scene';
import { bodies, introLength } from './system';

const SEEN = 'universe:seen';
const ids: ReadonlyArray<BodyId> = ['sun', ...bodies.map((body) => body.id)];

type Phase = 'intro' | 'arriving' | 'ready';

const seenBefore = () => {
  try {
    return sessionStorage.getItem(SEEN) === '1';
  } catch {
    return false;
  }
};

/**
 * The home page: the solar system, and the few words and controls laid over
 * it. On a fresh visit "Welcome to my universe" rises word by word, then the
 * camera comes down out of deep space onto the system and the interface
 * fades in. Any click, scroll or key skips straight to the end; coming back
 * to Home within the same visit skips it too.
 */
export function Universe() {
  const { t, language } = useI18n();
  const reduced = useReducedMotion() ?? false;
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Scene | null>(null);
  const buttons = useRef<Partial<Record<BodyId, HTMLButtonElement | null>>>({});
  const skipped = useRef(false);
  const back = useRef<HTMLButtonElement>(null);
  const cameFrom = useRef<BodyId | null>(null);
  const [phase, setPhase] = useState<Phase>(() => (reduced || seenBefore() ? 'ready' : 'intro'));
  const [focus, setFocus] = useState<BodyId | null>(null);
  const [failed, setFailed] = useState(false);
  /* How long into the descent the interface starts to rise (0 when skipped). */
  const lead = useRef(0);

  const words = copy.welcome[language];
  const nameOf = (id: BodyId) => t(id === 'sun' ? copy.sun : copy.planets[id]);

  const finish = () => {
    setPhase('ready');
    try {
      sessionStorage.setItem(SEEN, '1');
    } catch {
      /* private mode: the intro plays again next time */
    }
  };

  /* Build the scene, then play (or skip) the arrival. */
  useEffect(() => {
    const element = canvas.current!;
    const css = getComputedStyle(document.documentElement);
    const startedSkipped = phase === 'ready';
    if (startedSkipped) skipped.current = true;
    const holdUntil = performance.now() + (introLength(words.length) - 1800);
    let cancelled = false;
    let observer: ResizeObserver | undefined;

    const onFrame = (screen: Record<BodyId, ScreenPoint>) => {
      for (const id of ids) {
        const button = buttons.current[id];
        if (!button) continue;
        const point = screen[id];
        const hit = Math.min(96, Math.max(44, point.size * 2));
        button.style.setProperty('--hit', `${hit}px`);
        button.style.transform = `translate3d(${point.x - hit / 2}px, ${point.y - hit / 2}px, 0)`;
        // A body passing behind the Sun keeps its button while it has focus,
        // so a keyboard user never loses their place.
        const shownNow = point.visible || document.activeElement === button;
        const visible = shownNow ? '1' : '0';
        if (button.dataset.visible !== visible) {
          button.dataset.visible = visible;
          button.style.visibility = shownNow ? 'visible' : 'hidden';
          button.tabIndex = shownNow ? 0 : -1;
        }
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
        }),
      )
      .then(async (created) => {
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

        if (skipped.current) {
          await created.arrive(true);
          return;
        }
        const wait = holdUntil - performance.now();
        if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
        if (cancelled || skipped.current) return;
        lead.current = 300;
        setPhase('arriving');
        await created.arrive(false);
        if (!cancelled && !skipped.current) finish();
      })
      .catch(() => {
        if (!cancelled) {
          setFailed(true);
          finish();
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

  /* Any click, scroll or key during the intro skips it. */
  useEffect(() => {
    if (phase === 'ready') return;
    const skip = (event: Event) => {
      skipped.current = true;
      finish();
      void scene.current?.arrive(true);
      // Tab should land on the first control, which only exists from now on.
      if (event instanceof KeyboardEvent && event.key === 'Tab') {
        event.preventDefault();
        setTimeout(() => document.querySelector<HTMLElement>('[data-first-control]')?.focus());
      }
    };
    window.addEventListener('pointerdown', skip);
    window.addEventListener('wheel', skip, { passive: true });
    window.addEventListener('keydown', skip);
    return () => {
      window.removeEventListener('pointerdown', skip);
      window.removeEventListener('wheel', skip);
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
  /* The interface rises while the camera is still coming down. */
  const shown = phase !== 'intro';
  const rise = (delay: number) => ({ '--d': `${delay + lead.current}ms` }) as CSSProperties;

  return (
    <main id="main" className="fixed inset-0 overflow-hidden bg-space font-epilogue text-starlight">
      {shown ? (
        <header className="pointer-events-none absolute inset-x-0 top-0 z-10 grid grid-cols-2 items-center gap-y-3 p-(--margin) sm:grid-cols-[1fr_auto_1fr]">
          <Link
            to="/"
            data-first-control
            className="space-rise pointer-events-auto justify-self-start text-[length:--step-body] font-bold tracking-[-0.02em]"
            style={rise(0)}
          >
            {copy.wordmark}
          </Link>
          <div
            className="space-rise pointer-events-auto col-span-2 row-start-2 flex justify-center gap-2 sm:col-span-1 sm:col-start-2 sm:row-start-1"
            style={rise(80)}
          >
            <a href={profiles.cv.href} download className="space-button space-button-primary">
              {t(profiles.cv.label)}
            </a>
            <a
              href={profiles.linkedin.href}
              target="_blank"
              rel="noreferrer"
              className="space-button"
            >
              {t(profiles.linkedin.label)}
              <span className="sr-only">, {t(ui.opensInNewTab)}</span>
            </a>
          </div>
          <LanguageSwitch className="space-rise pointer-events-auto col-start-2 row-start-1 justify-self-end sm:col-start-3" />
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
      {failed ? (
        <img
          src={still}
          width={2400}
          height={1500}
          alt={t(copy.stillAlt)}
          className="absolute inset-0 size-full object-cover"
        />
      ) : null}

      {failed ? null : (
        <div
          role="group"
          aria-label={t(copy.planetsLabel)}
          inert={!ready}
          className="pointer-events-none absolute inset-0"
        >
          {ids.map((id) => (
            <button
              key={id}
              ref={(node) => {
                buttons.current[id] = node;
              }}
              type="button"
              tabIndex={-1}
              style={{ visibility: 'hidden' }}
              data-focused={focus === id ? '' : undefined}
              className="space-body pointer-events-auto"
              onClick={() => scene.current?.flyTo(id)}
            >
              <span aria-hidden="true" />
              <span>{nameOf(id)}</span>
            </button>
          ))}
        </div>
      )}

      {ready ? null : <IntroLine words={words} leaving={shown} instant={reduced} />}
      {ready ? null : <p className="sr-only">{t(copy.skipIntro)}</p>}

      {ready && focus ? (
        <div
          className="space-rise pointer-events-none absolute top-1/2 left-(--margin) z-10 -translate-y-1/2 max-sm:top-auto max-sm:bottom-52 max-sm:translate-y-0"
          style={{ '--d': '150ms' } as CSSProperties}
        >
          <p
            aria-live="polite"
            className="text-[clamp(3rem,8vw,7.5rem)] leading-[0.9] font-black tracking-[-0.04em]"
          >
            {nameOf(focus)}
          </p>
          <button
            ref={back}
            type="button"
            className="space-button pointer-events-auto mt-6"
            onClick={() => scene.current?.overview()}
          >
            {t(copy.backToOverview)}
          </button>
        </div>
      ) : null}

      {shown ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col gap-4 p-(--margin) sm:grid sm:grid-cols-[1fr_auto_1fr] sm:items-end">
          <div className="space-rise" style={rise(160)}>
            <h1 className="text-[length:--step-lead] leading-[1.1] font-bold tracking-[-0.03em]">
              {t(copy.title)}
            </h1>
            <p className="mt-1 text-space-muted">{t(copy.role)}</p>
          </div>
          <BottomNav className="space-rise pointer-events-auto sm:justify-self-center" />
          <p
            className="space-rise text-center text-[length:--step-small] text-space-muted sm:justify-self-end sm:text-right"
            style={rise(240)}
          >
            {t(copy.credit)}
          </p>
        </div>
      ) : null}
    </main>
  );
}
