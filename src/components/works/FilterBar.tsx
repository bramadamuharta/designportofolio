import { FilterGroup } from '@/components/universe/FilterGroup';
import { worksPage, workTypes, type WorkType } from '@/content/site';
import type { Filters, Platform, View } from './stack';

const views = [
  { value: 'list', label: worksPage.list, icon: 'M6 7.5h12M4.5 12h15M3 16.5h18' },
  {
    value: 'grid',
    label: worksPage.grid,
    icon: 'M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z',
  },
] as const;

const platforms: ReadonlyArray<{ value: Platform; label: (typeof workTypes)[WorkType] }> = [
  { value: 'all', label: worksPage.all },
  ...(Object.keys(workTypes) as WorkType[]).map((value) => ({ value, label: workTypes[value] })),
];

/**
 * The two filters over the navigation: how the works are laid out, and for which
 * platform. A phone has only the Grid, so no View to choose.
 */
export function FilterBar({
  filters,
  onChange,
  chooseView = true,
}: {
  filters: Filters;
  onChange: (filters: Filters) => void;
  chooseView?: boolean;
}) {
  return (
    <div className="flex justify-center gap-2">
      {chooseView ? (
        <FilterGroup<View>
          label={worksPage.view}
          options={views}
          value={filters.view}
          onChange={(view) => onChange({ ...filters, view })}
        />
      ) : null}
      <FilterGroup<Platform>
        label={worksPage.platform}
        options={platforms}
        value={filters.platform}
        onChange={(platform) => onChange({ ...filters, platform })}
      />
    </div>
  );
}
