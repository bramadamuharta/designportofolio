import { categories, type Shot } from '@/content/playground';
import { useI18n } from '@/lib/i18n';

/**
 * The List view: every shot once, in an ordinary scrolling page, at its own
 * proportions, with its name and kind printed under it. It is the accessible
 * alternative to the canvas and the default with reduced motion.
 */
export function ShotList({
  shots,
  onOpen,
}: {
  shots: readonly Shot[];
  onOpen: (index: number) => void;
}) {
  const { language } = useI18n();

  return (
    <ul className="wrap columns-1 gap-8 pt-10 pb-40 sm:columns-2 lg:columns-3">
      {shots.map((shot, i) => (
        <li key={shot.id} className="mb-8 break-inside-avoid">
          <button
            type="button"
            onClick={() => onOpen(i)}
            className="print group block w-full p-[6px] text-left transition-transform duration-200 ease-[cubic-bezier(.22,1,.36,1)] motion-safe:hover:-translate-y-1"
          >
            <img
              src={shot.src}
              srcSet={shot.srcSet}
              sizes="(min-width: 64rem) 30vw, (min-width: 40rem) 46vw, 92vw"
              width={shot.width}
              height={shot.height}
              alt={shot.alt[language]}
              loading={i < 3 ? 'eager' : 'lazy'}
              decoding="async"
              className="block h-auto w-full rounded-[1px]"
            />
            <span className="block px-2 pt-3 pb-2">
              <span className="block text-[1.0625rem] leading-tight font-bold text-print-ink">
                {shot.title}
              </span>
              <span className="sr-only">, </span>
              <span className="block text-[0.875rem] text-print-ink-soft">
                {categories[shot.category][language]}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
