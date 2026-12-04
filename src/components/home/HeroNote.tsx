import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useAnimate, useReducedMotion } from 'motion/react';
import { Hand, Paper } from '@/components/kit/Paper';
import { BrushFill, brushClasses } from '@/components/kit/Actions';
import washiTape from '@/assets/fasteners/washi-tape.svg';
import { hero } from '@/content/site';
import { useI18n } from '@/lib/i18n';
import { dialogFlight as F, ease } from '@/lib/motion';
import { centreOf, fitScale, invert, type Box } from '@/lib/flip';

/**
 * The hero's note, taped over the frame's corner. It is the page's h1.
 *
 * Clicking it peels the tape off, then the note lifts off the frame and comes
 * to the middle of the screen, larger, over a dark veil, with a Close button.
 * Closing sends it back to its place and the tape is pressed on again.
 *
 * The big note lives in a native <dialog> (focus is trapped, Esc closes, the
 * page behind is inert). Its flight is a FLIP: it starts exactly where the
 * small note sits and animates its transform to the middle. Under reduced
 * motion every step is instant.
 */

type Phase = 'idle' | 'peeling' | 'open' | 'closing' | 'taping';

const TAPE = { width: 94, height: Math.round((94 / 154) * 44), rotate: -5 };
const TILT = 3;
/** Where the tape goes when it is peeled off: up, to the right, curling away. */
const PEELED = { x: 46, y: -40, rotate: -32, scale: 0.92, opacity: 0 };
const ON = { x: 0, y: 0, rotate: TAPE.rotate, scale: 1, opacity: 1 };

export function HeroNote({ className }: { className: string }) {
  const { t, language } = useI18n();
  const reduced = useReducedMotion() ?? false;
  const [phase, setPhase] = useState<Phase>('idle');
  const note = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  // The dialog is also the animation scope, so selectors stay inside it.
  const [dialog, animate] = useAnimate<HTMLDialogElement>();
  const tape = useRef<HTMLImageElement>(null);
  /** The small note's centre and size when it was opened, for the flight. */
  const from = useRef<Box>({ cx: 0, cy: 0, w: 0, h: 0 });

  const speed = (s: number) => (reduced ? 0 : s);
  const away = phase === 'open' || phase === 'closing';

  const text = (lang: 'en' | 'id') => `${hero.greeting[lang]} ${hero.belief[lang]}`;

  const open = () => {
    if (phase !== 'idle' || !note.current) return;
    // The note is tilted: take the centre of its rect but its untilted size.
    from.current = centreOf(
      note.current.getBoundingClientRect(),
      note.current.offsetWidth,
      note.current.offsetHeight,
    );
    setPhase('peeling');
  };

  // The flight in: once the dialog is up, move the big note from the small
  // note's place to the middle of the screen.
  useLayoutEffect(() => {
    if (phase !== 'open') return;
    const d = dialog.current;
    if (!d) return;
    if (!d.open) d.showModal();
    // The big note starts exactly on the small one (same place, size and
    // tilt) and flies to the middle of the screen, a little above it to leave
    // room for the Close button, grown as far as the screen allows.
    const small = from.current;
    const view = { width: window.innerWidth, height: window.innerHeight };
    const scale = fitScale(small, view, { max: 1.9, width: 0.9, height: 0.72 });
    const middle = {
      cx: view.width / 2,
      cy: view.height / 2 - 28,
      w: small.w * scale,
      h: small.h * scale,
    };
    const to = invert(middle, small);
    void animate('[data-veil]', { opacity: [0, 1] }, { duration: speed(F.veilIn) });
    void animate(
      '[data-sheet]',
      { x: [0, to.x], y: [0, to.y], scale: [1, scale], rotate: [TILT, 0] },
      { duration: speed(F.sheetIn), ease: ease.quint },
    );
    void animate(
      '[data-close]',
      { opacity: [0, 1], y: [8, 0] },
      { duration: speed(F.closeIn.duration), delay: speed(F.closeIn.delay) },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const close = async () => {
    if (phase !== 'open') return;
    setPhase('closing');
    await Promise.all([
      animate('[data-close]', { opacity: 0 }, { duration: speed(F.closeOut) }),
      animate(
        '[data-sheet]',
        { x: 0, y: 0, scale: 1, rotate: TILT },
        { duration: speed(F.sheetOut), ease: ease.quint },
      ),
      animate(
        '[data-veil]',
        { opacity: 0 },
        { duration: speed(F.veilOut.duration), delay: speed(F.veilOut.delay) },
      ),
    ]);
    dialog.current?.close();
    setPhase('taping');
  };

  // The tape rests on the note, set without animating when the note mounts.
  useLayoutEffect(() => {
    if (tape.current) void animate(tape.current, ON, { duration: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Peeling takes the tape off before the note lifts; taping presses it back
  // on after the note lands. Each step moves the note on when it is done.
  useEffect(() => {
    const el = tape.current;
    if (!el || (phase !== 'peeling' && phase !== 'taping')) return;
    const taping = phase === 'taping';
    const run = animate(el, taping ? ON : PEELED, {
      duration: speed(taping ? 0.4 : 0.35),
      ease: taping ? ease.press : ease.sine,
    });
    let live = true;
    void run.then(() => {
      if (!live) return;
      if (taping) {
        setPhase('idle');
        opener.current?.focus({ preventScroll: true });
      } else setPhase('open');
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // Under reduced motion the tape has nothing to animate, so step on.
  useEffect(() => {
    if (!reduced) return;
    if (phase === 'peeling') setPhase('open');
    if (phase === 'taping') {
      setPhase('idle');
      opener.current?.focus({ preventScroll: true });
    }
  }, [phase, reduced]);

  return (
    <div ref={note} className={`group relative ${className}`}>
      <Paper
        ruled
        rule={26}
        ruleStart={46}
        marginX={36}
        tilt={TILT}
        className={`pt-[29px] pr-5 pb-4 pl-[49px] transition-[translate] duration-300 ease-(--ease-quint) [--shadow-letter:var(--shadow-note)] ${away ? 'invisible' : ''} ${phase === 'idle' ? 'motion-safe:group-hover:-translate-y-1' : ''}`}
      >
        {/* Both languages sit in the same cell, the other one invisible, so
            the note keeps one height and only its words change. */}
        <div className="grid">
          {(['en', 'id'] as const).map((lang) => {
            const on = lang === language;
            return (
              <div
                key={lang}
                lang={lang}
                aria-hidden={on ? undefined : true}
                className={`[grid-area:1/1] ${on ? '' : 'invisible'}`}
              >
                <Hand as={on ? 'h1' : 'p'} className="text-[1.125rem]">
                  {on ? <span id="hero-title">{text(lang)}</span> : text(lang)}
                </Hand>
              </div>
            );
          })}
        </div>
      </Paper>

      {/* The tape bridges the note's top edge and the frame. It peels off
          before the note lifts, and is pressed on again after it lands. */}
      <img
        ref={tape}
        src={washiTape}
        width={TAPE.width}
        height={TAPE.height}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -top-[18px] left-[calc(50%-47px)]"
      />

      {/* The whole note is the control that opens it. */}
      <button
        ref={opener}
        type="button"
        data-note=""
        onClick={open}
        aria-haspopup="dialog"
        aria-label={t(hero.openNote)}
        className="absolute inset-0 cursor-pointer rounded-[3px] focus-visible:outline-offset-4"
      />

      <dialog
        ref={dialog}
        aria-labelledby="hero-note-big"
        onCancel={(e) => {
          e.preventDefault();
          void close();
        }}
        className="m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-transparent p-0 backdrop:bg-transparent"
      >
        {away ? (
          <>
            {/* A click on the veil closes the note too. */}
            <div
              data-veil=""
              onClick={() => void close()}
              className="fixed inset-0 bg-ground/80 opacity-0"
            />
            <div
              data-sheet=""
              className="fixed origin-center"
              style={{
                left: from.current.cx - from.current.w / 2,
                top: from.current.cy - from.current.h / 2,
                width: from.current.w,
              }}
            >
              <Paper
                ruled
                rule={26}
                ruleStart={46}
                marginX={36}
                className="pt-[29px] pr-5 pb-4 pl-[49px] [--shadow-letter:var(--shadow-note-open)]"
              >
                <Hand className="text-[1.125rem]">
                  <span id="hero-note-big">{text(language)}</span>
                </Hand>
              </Paper>
            </div>
            <div className="pointer-events-none fixed inset-x-0 bottom-[max(1.5rem,6vh)] flex justify-center">
              <button
                type="button"
                data-close=""
                autoFocus
                onClick={() => void close()}
                className={`${brushClasses('white', 'md')} pointer-events-auto opacity-0`}
              >
                <BrushFill tone="white" />
                {t(hero.closeNote)}
              </button>
            </div>
          </>
        ) : null}
      </dialog>
    </div>
  );
}
