import type { DeckCard } from '@/content/deck';
import { useI18n } from '@/lib/i18n';

/**
 * What a card shows, on the deck and again at the head of its sheet.
 *
 * A picture card is the work's own cover, a company's logo print or a
 * photograph, edge to edge. A type card is its words on a flat field, sized in
 * container units so the type scales with the card exactly as a picture would.
 * Spans only: on the deck the face sits inside a button.
 */
export function DeckFace({
  card,
  variant,
  eager = false,
}: {
  card: DeckCard;
  variant: 'card' | 'sheet';
  eager?: boolean;
}) {
  const { t } = useI18n();
  const { face } = card;

  if (face.type === 'picture') {
    const { picture } = face;
    return (
      <img
        src={picture.src}
        srcSet={picture.srcSet}
        sizes={
          variant === 'card' ? '(min-width: 64rem) 34vw, 80vw' : '(min-width: 64rem) 64rem, 100vw'
        }
        alt={t(picture.alt)}
        width={picture.width}
        height={picture.height}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager && variant === 'card' ? 'high' : 'auto'}
        decoding="async"
        draggable={false}
        className="pointer-events-none block size-full object-cover"
      />
    );
  }

  return (
    <span className={`deck-type field-${face.field}`} style={{ containerType: 'inline-size' }}>
      <span className="block text-left font-medium" style={{ fontSize: 'max(0.8125rem, 4cqi)' }}>
        {t(card.kind)}
      </span>
      <span
        className="block max-w-[14ch] text-left leading-[0.98] font-semibold tracking-[-0.035em]"
        style={{ fontSize: variant === 'sheet' ? 'max(2rem, 7cqi)' : 'max(1.25rem, 9.5cqi)' }}
      >
        {face.lines.map((line) => (
          <span key={line.en} className="block">
            {t(line)}
          </span>
        ))}
      </span>
    </span>
  );
}
