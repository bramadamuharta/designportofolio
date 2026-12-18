import { describe, expect, it } from 'vitest';
import { slideFor } from '@/lib/slide';

describe('slideFor', () => {
  it('slides forward to a page further right in the bar', () => {
    expect(slideFor('/', '/works')).toBe('forward');
    expect(slideFor('/works', '/experience')).toBe('forward');
  });

  it('slides back to a page further left in the bar', () => {
    expect(slideFor('/exploration', '/')).toBe('back');
  });

  it('counts a case study as Works', () => {
    expect(slideFor('/case/school-bus-tracker', '/exploration')).toBe('forward');
    expect(slideFor('/case/school-bus-tracker', '/')).toBe('back');
    expect(slideFor('/case/school-bus-tracker', '/works')).toBeNull();
  });

  it('ignores a trailing slash, a query and a hash', () => {
    expect(slideFor('/works/', '/exploration?view=list#top')).toBe('forward');
  });

  it('does not slide to the same page or to a page outside the bar', () => {
    expect(slideFor('/works', '/works')).toBeNull();
    expect(slideFor('/', '/kit')).toBeNull();
  });
});
