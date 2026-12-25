import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { useAnimate, useReducedMotion } from 'motion/react';
import { Arrow } from '@/components/universe/Arrow';
import { categories, playground, type Shot } from '@/content/playground';
import { centreOf, invert, type Box } from '@/lib/flip';
import { useI18n } from '@/lib/i18n';
import { dialogFlight as F, ease } from '@/lib/motion';

/**
 * One shot at full size on a card of glass, in a native modal <dialog>. The
 * card flies out of its place on the globe or in the list, and back into it
 * (a FLIP between the two windows). Previous and next are real buttons; the
 * arrow keys do the same, and the globe turns along behind.
 */
export function ShotViewer({
  shots,
  shot,
  boxOf,
  onChange,
  onClosed,
}: {
  shots: readonly Shot[];
  shot: Shot;
  /** Where the shot's own window is on the page, now. */
  boxOf: (shot: Shot) => Box | null;
  onChange: (shot: Shot) => void;
  onClosed: () => void;
}) {
  const { t, language } = useI18n();
  const reduced = useReducedMotion() ?? false;
  const [dialog, animate] = useAnimate<HTMLDialogElement>();
  const picture = useRef<HTMLDivElement>(null);
  const closer = useRef<HTMLButtonElement>(null);
  const closing = useRef(false);
  const film = useRef<HTMLVideoElement>(null);
  // A design with a page of its own shows its film, but only once the card has landed:
  // the flight is the still picture's, and nothing is fetched or decoded during it.
  // It plays by itself with no Pause (Brama, 2026-12-25), and not under reduced motion.
  const [landed, setLanded] = useState(false);
  const showsFilm = shot.page !== undefined && landed && !reduced;
  const speed = (seconds: number) => (reduced ? 0 : seconds);
  /** The card's flight, s, at the pace it always had (Brama, 2026-12-18). */
  const FLY = F.sheetIn;

  /**
   * The move that puts the card's window over the tile it came from. The tile
   * shows the middle of the picture cut to its own shape (3:2 on the globe), so
   * the window starts cut to that shape too and opens out to the whole picture
   * on the way: it is narrowed (or shortened) and the picture in it is widened
   * back by as much, both only transforms.
   */
  const home = () => {
    const from = boxOf(shot);
    if (!from) return null;
    const window = picture.current!;
    const image = window.querySelector<HTMLElement>('[data-picture]')!;
    const card = window.closest<HTMLElement>('[data-card]')!;
    for (const element of [card, window, image]) element.style.transform = 'none';
    const whole = centreOf(card.getBoundingClientRect());
    const box = centreOf(window.getBoundingClientRect());
    const [own, tile] = [box.w / box.h, from.w / from.h];
    const cut = { x: own > tile ? tile / own : 1, y: own > tile ? 1 : own / tile };
    const scale = from.w / (box.w * cut.x);
    // The card scales about its own middle, the windows have to meet.
    const { x, y } = invert(from, {
      ...box,
      cx: whole.cx + (box.cx - whole.cx) * scale,
      cy: whole.cy + (box.cy - whole.cy) * scale,
    });
    return { x, y, scale, cut, window, image };
  };

  useLayoutEffect(() => {
    if (!dialog.current.open) {
      // Opened from the keyboard, Close is lit; opened by hand, nothing is.
      const keyboard = document.activeElement?.matches('button:focus-visible');
      dialog.current.showModal();
      (keyboard ? closer.current! : dialog.current).focus();
    }
    const from = home();
    const arrival = window.setTimeout(() => setLanded(true), F.sheetIn * 1000 + 150);
    void animate('[data-veil]', { opacity: [0, 1] }, { duration: speed(F.veilIn) });
    if (from) {
      // Only the picture leaves the tile; the glass gathers round it on the way.
      const fly = { duration: speed(FLY), ease: ease.quint };
      void animate('[data-card]', { x: [from.x, 0], y: [from.y, 0], scale: [from.scale, 1] }, fly);
      void animate(from.window, { scaleX: [from.cut.x, 1], scaleY: [from.cut.y, 1] }, fly);
      void animate(from.image, { scaleX: [1 / from.cut.x, 1], scaleY: [1 / from.cut.y, 1] }, fly);
      void animate(
        '[data-glass]',
        { opacity: [0, 1] },
        { duration: speed(FLY * 0.5), delay: speed(FLY * 0.3), ease: ease.standard },
      );
    } else {
      void animate(
        '[data-card]',
        { opacity: [0, 1], scale: [0.94, 1] },
        { duration: speed(F.sheetIn), ease: ease.quint },
      );
    }
    void animate(
      '[data-words]',
      { opacity: [0, 1] },
      {
        duration: speed(F.contentIn.duration),
        delay: speed(from ? FLY * 0.6 : F.contentIn.delay),
      },
    );
    return () => window.clearTimeout(arrival);
    // Only when it opens: stepping to another shot changes the picture in place.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const close = async () => {
    if (closing.current) return;
    closing.current = true;
    // The still picture flies home; the film gives way to it at once.
    film.current?.pause();
    if (film.current) film.current.style.opacity = '0';
    const to = home();
    const fly = { duration: speed(F.sheetOut), ease: ease.quint };
    await Promise.all([
      animate('[data-words]', { opacity: 0 }, { duration: speed(F.contentOut) }),
      ...(to
        ? [
            animate('[data-card]', { x: to.x, y: to.y, scale: to.scale }, fly),
            animate(to.window, { scaleX: to.cut.x, scaleY: to.cut.y }, fly),
            animate(to.image, { scaleX: 1 / to.cut.x, scaleY: 1 / to.cut.y }, fly),
            animate(
              '[data-glass]',
              { opacity: 0 },
              { duration: speed(FLY * 0.4), ease: ease.standard },
            ),
          ]
        : [
            animate(
              '[data-card]',
              { opacity: 0, scale: 0.94 },
              { duration: speed(F.contentOut), ease: ease.quint },
            ),
          ]),
      // The dark lifts as the card goes home, and is gone as it lands.
      animate(
        '[data-veil]',
        { opacity: 0 },
        to
          ? { duration: speed(FLY * 0.6), delay: speed(FLY * 0.2), ease: ease.standard }
          : { duration: speed(F.veilOut.duration), delay: speed(F.veilOut.delay) },
      ),
    ]);
    onClosed();
  };

  const step = (by: number) => {
    if (closing.current || shots.length < 2) return;
    onChange(shots[(shots.indexOf(shot) + by + shots.length) % shots.length]!);
  };

  // The new picture comes in over the old one's colours.
  const shown = useRef(shot);
  useEffect(() => {
    if (shown.current === shot) return;
    shown.current = shot;
    void animate('[data-words], [data-picture]', { opacity: [0, 1] }, { duration: speed(0.3) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shot]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="shot-title"
      tabIndex={-1}
      className="shot-viewer"
      onCancel={(event) => {
        event.preventDefault();
        void close();
      }}
      onClose={onClosed}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') step(1);
        if (event.key === 'ArrowLeft') step(-1);
      }}
    >
      <div data-veil="" className="shot-veil" onClick={() => void close()} />
      <div
        data-card=""
        className="shot-card"
        style={{ '--ratio': shot.width / shot.height } as CSSProperties}
      >
        <div data-glass="" className="shot-glass" aria-hidden="true" />
        <div ref={picture} className="shot-window">
          <img
            key={shot.id}
            data-picture=""
            src={shot.src}
            srcSet={shot.srcSet}
            sizes="(min-width: 75rem) 1200px, 94vw"
            width={shot.width}
            height={shot.height}
            alt={shot.alt[language]}
          />
          {showsFilm ? (
            <video
              key={`film-${shot.id}`}
              ref={film}
              src={shot.page!.film}
              width={shot.width}
              height={shot.height}
              className="shot-film"
              aria-hidden="true"
              tabIndex={-1}
              disablePictureInPicture
              autoPlay
              muted
              loop
              playsInline
              onPlaying={(event) => {
                if (!closing.current) event.currentTarget.style.opacity = '1';
              }}
            />
          ) : null}
          <span data-glass="" className="shot-depth" aria-hidden="true" />
        </div>
        <div className="shot-bar">
          <div data-words="" className="shot-words">
            <h2 id="shot-title" className="shot-name">
              {shot.title}
            </h2>
            <p className="shot-kind">{t(categories[shot.category])}</p>
          </div>
          <div data-words="" className="shot-controls">
            {shot.page ? (
              <Link
                to={shot.page.path}
                target="_blank"
                rel="noopener"
                className="space-glass space-button"
              >
                {t(playground.openPage)}
                <span className="sr-only"> {t(playground.newTab)}</span>
                <Arrow to="out" />
              </Link>
            ) : null}
            {shot.caseSlug ? (
              <Link to={`/case/${shot.caseSlug}`} className="space-glass space-button">
                {t(playground.readCase)}
                <Arrow />
              </Link>
            ) : null}
            {shots.length > 1 ? (
              <>
                <button
                  type="button"
                  className="space-glass space-button"
                  aria-label={t(playground.previous)}
                  onClick={() => step(-1)}
                >
                  <Arrow to="left" />
                </button>
                <button
                  type="button"
                  className="space-glass space-button"
                  aria-label={t(playground.next)}
                  onClick={() => step(1)}
                >
                  <Arrow />
                </button>
              </>
            ) : null}
            <button
              type="button"
              ref={closer}
              className="space-glass space-button"
              onClick={() => void close()}
            >
              {t(playground.close)}
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
