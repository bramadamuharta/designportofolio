import { clevero, type Course, type FieldKey } from '@/content/explorations/clevero';

const { list } = clevero.courses;

/** What the catalogue shows for a field: the course in front, and the rest beside it. */
export function shelfFor(field: FieldKey): { front: Course; rows: Course[] } {
  const shown = list.filter((course) =>
    field === 'popular' ? course.popular : course.field === field,
  );
  const front = shown.find((course) => course.front)!;
  return { front, rows: shown.filter((course) => course !== front) };
}
