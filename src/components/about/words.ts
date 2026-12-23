/** One word of the statement; `mark` when a company's sign stands before it. */
export type Word = { text: string; mark?: string };

/**
 * The statement's words, in order. A company written `{Bali Love}` stays in one
 * piece, with its sign before it; what follows it ("," or ".") stays with it.
 */
export function wordsOf(statement: string): Word[] {
  return [...statement.matchAll(/\{([^}]+)\}(\S*)|(\S+)/g)].map(([, mark, after, plain]) =>
    mark ? { text: `${mark}${after}`, mark } : { text: plain! },
  );
}
