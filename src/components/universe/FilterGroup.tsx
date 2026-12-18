import { useI18n } from '@/lib/i18n';
import type { Bilingual } from '@/content/site';

export type FilterOption<T extends string> = {
  value: T;
  label: Bilingual;
  /** A small drawing before the word, which on a phone stands alone. */
  icon?: string;
};

/** One capsule of glass over the navigation: a row of choices, one of them on. */
export function FilterGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: Bilingual;
  options: ReadonlyArray<FilterOption<T>>;
  value: T;
  onChange: (value: T) => void;
}) {
  const { t } = useI18n();
  return (
    <div role="group" aria-label={t(label)} className="space-glass work-filter">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.icon ? (
            <svg aria-hidden="true" viewBox="0 0 24 24" width={18} height={18}>
              <path
                d={option.icon}
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : null}
          <span className={option.icon ? 'max-sm:sr-only' : undefined}>{t(option.label)}</span>
        </button>
      ))}
    </div>
  );
}
