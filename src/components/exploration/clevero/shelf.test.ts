import { describe, expect, it } from 'vitest';
import { clevero } from '@/content/explorations/clevero';
import { shelfFor } from './shelf';

const names = (field: Parameters<typeof shelfFor>[0]) => {
  const { front, rows } = shelfFor(field);
  return [front, ...rows].map(({ name }) => name);
};

describe('shelfFor', () => {
  it('opens on six popular courses, the packaging one in front', () => {
    expect(names('popular')).toEqual([
      'Packaging that sells',
      'Icons from scratch',
      'Build a to-do app',
      'Price your first product',
      'A website in a week',
      'Make things move',
    ]);
  });
  it('shows a field its own courses, one of them in front', () => {
    for (const field of ['design', 'code', 'business'] as const) {
      const { front, rows } = shelfFor(field);
      expect(rows).toHaveLength(3);
      expect([front, ...rows].every((course) => course.field === field)).toBe(true);
    }
  });
});

describe('the courses', () => {
  it('are taught by the teachers on the page', () => {
    const teachers = clevero.teachers.people.map(({ name }) => name);
    for (const { teacher } of clevero.courses.list) expect(teachers).toContain(teacher);
  });
});
