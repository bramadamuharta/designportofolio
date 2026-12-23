import { describe, expect, it } from 'vitest';
import { about } from '@/content/about';
import { wordsOf } from './words';

describe('wordsOf', () => {
  it('parts a sentence into its words', () => {
    expect(wordsOf('I design products.')).toEqual([
      { text: 'I' },
      { text: 'design' },
      { text: 'products.' },
    ]);
  });

  it('keeps a company in one piece, with its sign and what follows it', () => {
    expect(wordsOf('at {Bali Love}, and {Gotrade}.')).toEqual([
      { text: 'at' },
      { text: 'Bali Love,', mark: 'Bali Love' },
      { text: 'and' },
      { text: 'Gotrade.', mark: 'Gotrade' },
    ]);
  });

  it('finds a sign for every company the page names', () => {
    for (const language of ['en', 'id'] as const) {
      const summary = about.summary.paragraphs.map((paragraph) => paragraph[language]).join(' ');
      const marks = wordsOf(summary).flatMap((word) => word.mark ?? []);
      expect(marks).toEqual(['Bali Love', 'Gotrade', 'Transjakarta']);
      for (const mark of marks) expect(about.marks[mark]).toBeTruthy();
    }
  });
});
