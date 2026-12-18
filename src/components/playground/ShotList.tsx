import { categories, type Shot } from '@/content/playground';
import { useI18n } from '@/lib/i18n';
import { Arrow } from '@/components/universe/Arrow';

/**
 * The List view: every shot once, as cards of glass on a page that simply
 * scrolls. It is the plain alternative to the globe, and the first view under
 * reduced motion.
 */
export function ShotList({
  shots,
  taken,
  onOpen,
}: {
  shots: readonly Shot[];
  /** The open shot: its card is away while it is looked at. */
  taken: Shot | null;
  onOpen: (shot: Shot) => void;
}) {
  const { t, language } = useI18n();
  return (
    <ul className="shot-list">
      {shots.map((shot, i) => (
        <li key={shot.id} data-shot={shot.id} data-taken={shot === taken || undefined}>
          <button type="button" className="shot-card" onClick={() => onOpen(shot)}>
            <span data-window="" className="shot-window">
              <img
                src={shot.src}
                srcSet={shot.srcSet}
                sizes="(min-width: 64rem) 27rem, (min-width: 40rem) 46vw, 92vw"
                width={shot.width}
                height={shot.height}
                alt={shot.alt[language]}
                loading={i < 6 ? 'eager' : 'lazy'}
                decoding="async"
              />
            </span>
            <span className="shot-words">
              <span className="shot-name">{shot.title}</span>
              <span className="sr-only">, </span>
              <span className="shot-kind">{t(categories[shot.category])}</span>
            </span>
            <Arrow />
          </button>
        </li>
      ))}
    </ul>
  );
}
