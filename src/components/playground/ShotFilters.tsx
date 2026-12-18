import { FilterGroup, type FilterOption } from '@/components/universe/FilterGroup';
import { categories, playground, shots, type CategoryKey } from '@/content/playground';
import type { Category, Filters, View } from './sphere';

const views = [
  {
    value: 'grid',
    label: playground.grid,
    icon: 'M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z',
  },
  { value: 'list', label: playground.list, icon: 'M3 7.5h18M3 12h18M3 16.5h18' },
] as const;

/** All of them, then each category that has a shot. */
const kinds: ReadonlyArray<FilterOption<Category>> = [
  { value: 'all', label: playground.all },
  ...(Object.keys(categories) as CategoryKey[])
    .filter((key) => shots.some((shot) => shot.category === key))
    .map((value) => ({ value, label: categories[value] })),
];

/** The two filters over the navigation: as the grid (the globe) or a list, and which shots. */
export function ShotFilters({
  filters,
  onChange,
}: {
  filters: Filters;
  onChange: (filters: Filters) => void;
}) {
  return (
    <div className="flex justify-center gap-2">
      <FilterGroup<View>
        label={playground.viewLabel}
        options={views}
        value={filters.view}
        onChange={(view) => onChange({ ...filters, view })}
      />
      <FilterGroup<Category>
        label={playground.filterLabel}
        options={kinds}
        value={filters.category}
        onChange={(category) => onChange({ ...filters, category })}
      />
    </div>
  );
}
