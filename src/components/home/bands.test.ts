import { describe, expect, it } from 'vitest';
import { dealBands, fill } from '@/components/home/bands';

describe('dealBands', () => {
  it('deals shots to the bands in turn, top first', () => {
    expect(dealBands(['a', 'b', 'c', 'd', 'e'])).toEqual({
      top: ['a', 'c', 'e'],
      bottom: ['b', 'd'],
    });
  });

  it('puts a shot added to the end on the band that is due', () => {
    const thirteen = 'abcdefghijklm'.split('');
    expect(dealBands([...thirteen, 'new']).bottom.at(-1)).toBe('new');
    expect(dealBands([...thirteen, 'new', 'newer']).top.at(-1)).toBe('newer');
  });
});

describe('fill', () => {
  it('repeats a short set whole until it holds at least nine shots', () => {
    expect(fill(['a', 'b', 'c', 'd'])).toEqual([
      'a',
      'b',
      'c',
      'd',
      'a',
      'b',
      'c',
      'd',
      'a',
      'b',
      'c',
      'd',
    ]);
  });

  it('leaves a set of nine or more as it is', () => {
    const nine = 'abcdefghi'.split('');
    expect(fill(nine)).toEqual('abcdefghi'.split(''));
  });

  it('leaves an empty band empty instead of looping forever', () => {
    expect(fill([])).toEqual([]);
  });
});
