import type { CSSProperties } from 'react';
import type { DeckCard, DeckFilter } from '@/content/deck';
import { cardsFor, deckFilters } from '@/content/deck';
import { deckUi } from '@/content/site';
import { useI18n } from '@/lib/i18n';

/**
 * The front card, named. It changes with the deck, so it is a live region: a
 * screen reader hears each card's title as the deck moves.
 */
export function DeckReadout({
  card,
  onOpen,
  onStep,
  className = '',
}: {
  card: DeckCard;
  onOpen: () => void;
  onStep: (direction: number) => void;
  className?: string;
}) {
  const { t } = useI18n();

  return (
    <div className={className} data-load style={{ '--d': '520ms' } as CSSProperties}>
      <div aria-live="polite" aria-atomic="true" className="min-w-0">
        <h2 key={card.id} className="readout-swap deck-statement font-semibold">
          {t(card.title)}
        </h2>
        <p key={`${card.id}-kind`} className="readout-swap mt-2 line-clamp-2 text-muted">
          {t(card.kind)}
          {card.year ? <span className="tabular-nums">, {card.year}</span> : null}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2 lg:mt-6">
        <button
          type="button"
          className="deck-button deck-button-quiet max-sm:hidden"
          onClick={onOpen}
        >
          {t(deckUi.open)}
          <span className="sr-only">: {t(card.title)}</span>
        </button>
        <button
          type="button"
          className="deck-icon-button"
          aria-label={t(deckUi.previous)}
          onClick={() => onStep(-1)}
        >
          <Chevron up />
        </button>
        <button
          type="button"
          className="deck-icon-button"
          aria-label={t(deckUi.next)}
          onClick={() => onStep(1)}
        >
          <Chevron />
        </button>
      </div>
    </div>
  );
}

function Chevron({ up = false }: { up?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`size-5 ${up ? 'rotate-180' : ''}`} aria-hidden="true">
      <path
        d="M5 9l7 7 7-7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** One row of filters, each with the number of cards it holds. */
export function DeckFilters({
  value,
  onChange,
  className = '',
}: {
  value: DeckFilter;
  onChange: (next: DeckFilter) => void;
  className?: string;
}) {
  const { t } = useI18n();

  return (
    <div role="group" aria-label={t(deckUi.label)} className={`flex gap-1 ${className}`}>
      {deckFilters.map((filter, index) => (
        <button
          key={filter}
          type="button"
          className="deck-filter shrink-0"
          aria-pressed={value === filter}
          onClick={() => onChange(filter)}
          data-load
          style={{ '--d': `${620 + index * 70}ms` } as CSSProperties}
        >
          {t(deckUi.filters[filter])}
          <span className="deck-filter-count">{cardsFor(filter).length}</span>
        </button>
      ))}
    </div>
  );
}
