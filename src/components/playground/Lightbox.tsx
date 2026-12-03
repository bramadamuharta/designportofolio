import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { categories, playground, type Shot } from '@/content/playground';
import { useI18n } from '@/lib/i18n';
import { BrushFill, brushClasses } from '@/components/kit/Actions';

type Props = {
  shots: readonly Shot[];
  /** Index of the open shot, or null when closed. */
  index: number | null;
  onChange: (index: number | null) => void;
};

/**
 * One shot at full size on a print, in a native modal <dialog>: focus is
 * trapped, Esc closes, the page behind is inert. Previous and next are real
 * buttons, and the arrow keys do the same.
 */
export function Lightbox({ shots, index, onChange }: Props) {
  const { t, language } = useI18n();
  const dialog = useRef<HTMLDialogElement>(null);
  const shot = index === null ? null : shots[index];

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (shot && !d.open) d.showModal();
    if (!shot && d.open) d.close();
  }, [shot]);

  const step = (by: number) => {
    if (index === null || shots.length === 0) return;
    onChange((index + by + shots.length) % shots.length);
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="lightbox-title"
      onClose={() => onChange(null)}
      onClick={(e) => {
        // A click on the backdrop (the dialog element itself) closes it.
        if (e.target === e.currentTarget) dialog.current?.close();
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') step(1);
        if (e.key === 'ArrowLeft') step(-1);
      }}
      className="m-auto max-h-[92dvh] w-[min(1100px,94vw)] overflow-visible bg-transparent p-0 text-ink backdrop:bg-ground/85"
    >
      {shot ? (
        <div className="flex flex-col gap-4">
          <figure className="print p-[clamp(6px,1vw,12px)]">
            <img
              src={shot.src}
              srcSet={shot.srcSet}
              sizes="(min-width: 75rem) 1100px, 94vw"
              width={shot.width}
              height={shot.height}
              alt={shot.alt[language]}
              className="block max-h-[72dvh] w-full rounded-[1px] object-contain"
            />
          </figure>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 id="lightbox-title" className="text-[1.375rem] leading-tight font-bold">
                {shot.title}
              </h2>
              <p className="text-[0.9375rem] text-muted">{categories[shot.category][language]}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {shot.caseSlug ? (
                <Link
                  to={`/case/${shot.caseSlug}`}
                  className="mr-2 font-title text-[1.25rem] text-accent no-underline hover:underline"
                >
                  {t(playground.readCase)}
                </Link>
              ) : null}
              {shots.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label={t(playground.previous)}
                    className="grid size-11 place-items-center rounded-full bg-surface text-[1.125rem]"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label={t(playground.next)}
                    className="grid size-11 place-items-center rounded-full bg-surface text-[1.125rem]"
                  >
                    →
                  </button>
                </>
              ) : null}
              <button
                type="button"
                onClick={() => dialog.current?.close()}
                autoFocus
                className={brushClasses('white', 'md')}
              >
                <BrushFill tone="white" />
                {t(playground.close)}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
