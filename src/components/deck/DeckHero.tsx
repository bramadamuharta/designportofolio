import { useCallback, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { useReducedMotion } from 'motion/react';
import { DeckFilters, DeckReadout } from '@/components/deck/DeckControls';
import { DeckSheet } from '@/components/deck/DeckSheet';
import { DeckStage } from '@/components/deck/DeckStage';
import { loopOf } from '@/components/deck/stack';
import { useDeck } from '@/components/deck/useDeck';
import { cardsFor, type DeckCard, type DeckFilter } from '@/content/deck';
import { deckUi, hero, identity, profiles } from '@/content/site';
import { useI18n } from '@/lib/i18n';

/** A filtered deck is repeated until it fills the stack, so every filter still loops. */
const MIN_LOOP = 8;

/**
 * The home page's first screen: the deck.
 *
 * Desktop: the name, the greeting and the one action on the left margin; the
 * deck in the middle with its filters under it; the front card named on the
 * right with the controls. On a phone the same parts stack in reading order
 * and the deck takes the height that is left.
 */
export function DeckHero() {
  const { t } = useI18n();
  const reduced = useReducedMotion() ?? false;

  const [filter, setFilter] = useState<DeckFilter>('all');
  const [opened, setOpened] = useState<{ card: DeckCard; face: HTMLElement | null } | null>(null);

  const loop = useMemo(() => loopOf(cardsFor(filter), MIN_LOOP), [filter]);
  const controller = useDeck(loop.length, reduced);
  const frontCard = loop[controller.front] ?? loop[0]!;

  const open = useCallback((card: DeckCard, face: HTMLElement | null) => {
    setOpened({ card, face });
  }, []);

  const frontFace = () =>
    document.querySelector<HTMLElement>('.deck-card[tabindex="0"] .deck-tilt');

  const chooseFilter = (next: DeckFilter) => {
    if (next === filter) return;
    controller.reset();
    setFilter(next);
  };

  return (
    <section
      aria-labelledby="hero-name"
      className="wrap flex h-[calc(100svh-84px)] min-h-[36rem] flex-col gap-y-4 pt-4 pb-(--margin) lg:grid lg:min-h-[40rem] lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)_auto] lg:gap-x-(--gutter) lg:gap-y-5 lg:pt-2"
    >
      <div className="lg:col-span-4 lg:row-span-2 lg:self-end">
        <h1
          id="hero-name"
          className="text-[clamp(2.5rem,5vw,6rem)] leading-[0.9] font-semibold tracking-[-0.045em]"
          data-load
          style={{ '--d': '80ms' } as CSSProperties}
        >
          {identity.fullName.split(' ').map((word) => (
            <span key={word} className="block">
              {word}
            </span>
          ))}
        </h1>

        <p
          className="mt-3 max-w-[30ch] text-lg leading-snug lg:mt-5 lg:text-(length:--step-lead) lg:leading-[1.25] lg:tracking-[-0.015em]"
          data-load
          style={{ '--d': '260ms' } as CSSProperties}
        >
          {t(hero.greeting)}
        </p>

        <div
          className="mt-4 max-sm:hidden lg:mt-6"
          data-load
          style={{ '--d': '380ms' } as CSSProperties}
        >
          <a href={profiles.cv.href} download className="deck-button deck-button-primary">
            {t(profiles.cv.label)}
          </a>
        </div>
      </div>

      <div aria-label={t(deckUi.label)} role="region" className="contents">
        <DeckStage
          cards={loop}
          controller={controller}
          entranceKey={filter}
          reduced={reduced}
          onOpen={open}
          className="min-h-[13rem] flex-1 lg:col-span-5 lg:col-start-5 lg:row-start-1"
        />

        <DeckFilters
          value={filter}
          onChange={chooseFilter}
          className="order-3 flex-wrap sm:justify-center lg:order-none lg:col-span-5 lg:col-start-5 lg:row-start-2"
        />

        <DeckReadout
          card={frontCard}
          onOpen={() => open(frontCard, frontFace())}
          onStep={controller.step}
          className="order-2 flex items-end justify-between gap-4 lg:order-none lg:col-span-3 lg:col-start-10 lg:row-span-2 lg:block lg:self-end lg:text-right lg:[&>div:last-child]:justify-end"
        />
      </div>

      <DeckSheet
        card={opened?.card ?? null}
        from={opened?.face ?? null}
        onClosed={() => setOpened(null)}
      />
    </section>
  );
}
