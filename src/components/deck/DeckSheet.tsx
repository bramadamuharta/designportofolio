import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAnimate, useReducedMotion } from 'motion/react';
import { DeckFace } from '@/components/deck/DeckFace';
import type { DeckAction, DeckCard } from '@/content/deck';
import { deckUi, ui } from '@/content/site';
import { centreOf, invert } from '@/lib/flip';
import { useI18n } from '@/lib/i18n';
import { dialogFlight as F, ease } from '@/lib/motion';

/**
 * A card, opened: its face at the head, then everything it holds.
 *
 * A native modal `<dialog>`: focus is held inside, Escape closes it, the page
 * behind is inert. The face flies out of the front card (FLIP: it starts
 * exactly over the card and animates to its place at the head of the sheet)
 * while the sheet's backing and words fade in behind it; closing flies it
 * back into the card. Instant under reduced motion.
 */
export function DeckSheet({
  card,
  from,
  onClosed,
}: {
  card: DeckCard | null;
  /** The front card's face, where the flight starts and ends. */
  from: HTMLElement | null;
  onClosed: () => void;
}) {
  const { t } = useI18n();
  const reduced = useReducedMotion() ?? false;
  const [scope, animate] = useAnimate<HTMLDialogElement>();
  const closing = useRef(false);
  const speed = (seconds: number) => (reduced ? 0 : seconds);

  /** The move that puts the head over the front card, or null if there is no card to fly from. */
  const toCard = () => {
    const head = scope.current?.querySelector<HTMLElement>('[data-head]');
    if (!head || !from || !from.isConnected) return null;
    // Measure the head untransformed.
    const there = centreOf(head.getBoundingClientRect());
    const here = centreOf(from.getBoundingClientRect());
    return invert(here, there);
  };

  useLayoutEffect(() => {
    const dialog = scope.current;
    if (!dialog || !card) return;
    closing.current = false;
    if (!dialog.open) dialog.showModal();
    dialog.querySelector('[data-scroll]')?.scrollTo(0, 0);
    // A head left where the last flight ended must be measured at rest.
    const head = dialog.querySelector<HTMLElement>('[data-head]');
    if (head) head.style.transform = '';

    const move = toCard();
    void animate('[data-veil]', { opacity: [0, 1] }, { duration: speed(F.veilIn) });
    void animate(
      '[data-head]',
      move
        ? {
            x: [move.x, 0],
            y: [move.y, 0],
            scaleX: [move.scaleX, 1],
            scaleY: [move.scaleY, 1],
          }
        : { opacity: [0, 1] },
      { duration: speed(F.sheetIn), ease: ease.flight },
    );
    void animate(
      '[data-backing], [data-content]',
      { opacity: [0, 1] },
      {
        duration: speed(F.contentIn.duration),
        delay: speed(F.contentIn.delay),
      },
    );
    void animate(
      '[data-close]',
      { opacity: [0, 1] },
      {
        duration: speed(F.closeIn.duration),
        delay: speed(F.closeIn.delay),
      },
    );
    // `card` alone decides when the flight runs.
  }, [card]);

  const close = async () => {
    const dialog = scope.current;
    if (!dialog || closing.current) return;
    closing.current = true;
    const move = toCard();
    await Promise.all([
      animate('[data-close]', { opacity: 0 }, { duration: speed(F.closeOut) }),
      animate('[data-backing], [data-content]', { opacity: 0 }, { duration: speed(F.contentOut) }),
      animate(
        '[data-head]',
        move ? { x: move.x, y: move.y, scaleX: move.scaleX, scaleY: move.scaleY } : { opacity: 0 },
        { duration: speed(F.sheetOut), ease: ease.flight },
      ),
      animate(
        '[data-veil]',
        { opacity: 0 },
        {
          duration: speed(F.veilOut.duration),
          delay: speed(F.veilOut.delay),
        },
      ),
    ]);
    dialog.close();
    onClosed();
  };

  const sheet = card?.sheet;

  return (
    <dialog
      ref={scope}
      className="deck-dialog"
      aria-labelledby="deck-sheet-title"
      onCancel={(event) => {
        // Escape: run the flight back instead of vanishing.
        event.preventDefault();
        void close();
      }}
    >
      <div data-veil className="absolute inset-0 bg-(--veil)" aria-hidden="true" />
      {card && sheet ? (
        <div
          data-scroll
          className="absolute inset-0 overflow-y-auto overscroll-contain"
          onClick={(event) => {
            // A click outside the sheet closes it.
            if (event.target === event.currentTarget) void close();
          }}
        >
          <article className="relative mx-auto my-(--margin) w-[min(64rem,calc(100%-2*var(--margin)))]">
            <div data-backing className="absolute inset-0 rounded-(--deck-radius) bg-surface" />

            <div
              data-head
              className="relative aspect-[3/2] max-h-[62svh] w-full origin-center overflow-clip rounded-(--deck-radius) sm:aspect-[16/9]"
            >
              <DeckFace card={card} variant="sheet" eager />
            </div>

            <button
              type="button"
              data-close
              className="deck-icon-button absolute top-4 right-4"
              aria-label={t(deckUi.close)}
              onClick={() => void close()}
              autoFocus
            >
              <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
                <path
                  d="M6 6l12 12M18 6L6 18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>

            <div
              data-content
              className="relative grid gap-x-(--gutter) gap-y-8 p-[clamp(1.5rem,4vw,3.5rem)] md:grid-cols-12"
            >
              <div className="md:col-span-5">
                <h2 id="deck-sheet-title" className="deck-heading">
                  {t(card.title)}
                </h2>
                <p className="mt-3 text-muted">
                  {t(card.kind)}
                  {card.year ? <span className="tabular-nums">, {card.year}</span> : null}
                </p>
              </div>

              <div className="md:col-span-7">
                {sheet.lead ? <p className="deck-statement">{t(sheet.lead)}</p> : null}

                {sheet.body?.map((paragraph) => (
                  <p key={paragraph.en} className="mt-5 max-w-[46ch]">
                    {t(paragraph)}
                  </p>
                ))}
                {sheet.signature ? <p className="mt-5 font-medium">{sheet.signature}</p> : null}

                {sheet.facts ? (
                  <dl className="mt-8 grid grid-cols-2 gap-x-(--gutter) gap-y-5 first:mt-0 sm:grid-cols-3">
                    {sheet.facts.map((fact) => (
                      <div key={fact.label.en}>
                        <dt className="text-muted">{t(fact.label)}</dt>
                        <dd className="mt-1 font-medium">{t(fact.value)}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}

                {sheet.list ? (
                  <div className="mt-8">
                    <h3 className="text-muted">{t(sheet.list.heading)}</h3>
                    <ul className="mt-2 grid gap-1 font-medium sm:grid-cols-2">
                      {sheet.list.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {sheet.actions ? (
                  <ul className="mt-8 flex flex-wrap gap-2">
                    {sheet.actions.map((action) => (
                      <li key={action.label.en}>
                        <SheetAction action={action} />
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </div>
          </article>
        </div>
      ) : null}
    </dialog>
  );
}

function SheetAction({ action }: { action: DeckAction }) {
  const { t } = useI18n();
  const className = `deck-button ${action.primary ? 'deck-button-primary' : 'deck-button-quiet'}`;
  if (action.to) {
    return (
      <Link to={action.to} className={className}>
        {t(action.label)}
      </Link>
    );
  }
  const external = /^https?:\/\//.test(action.href ?? '');
  return (
    <a
      href={action.href}
      className={className}
      download={action.download ? true : undefined}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
    >
      {t(action.label)}
      {external ? <span className="sr-only"> ({t(ui.opensInNewTab)})</span> : null}
    </a>
  );
}
