import { order, saidAt, type Blank, type PieceName } from './reading';

/** The sentence one number stands for: words, and blanks filled as the pieces are read. */
export type Parts = readonly (string | Blank)[];

/**
 * The sentence in large letters. A blank is as wide as the longest thing it
 * will say, so filling one moves nothing. What it says is given to screen
 * readers whole, or with `unsaid` in place of every blank.
 */
export function Sentence({
  parts,
  read = order,
  now = null,
  unsaid,
}: {
  parts: Parts;
  read?: readonly PieceName[];
  now?: PieceName | null;
  unsaid?: string;
}) {
  return (
    <p className="op-sentence">
      <span className="sr-only">
        {parts
          .map((part) => (typeof part === 'string' ? part : (unsaid ?? saidAt(part, order))))
          .join('')}
      </span>
      <span aria-hidden="true">
        {parts.map((part, i) => {
          if (typeof part === 'string') return part;
          const said = saidAt(part, read);
          const longest = part.then && part.then.length > part.says.length ? part.then : part.says;
          return (
            <span key={i} className="op-blank" data-now={part.at === now || undefined}>
              <span className="op-room">{longest}</span>
              {said ? (
                <span key={said} className="op-said">
                  {said}
                </span>
              ) : null}
            </span>
          );
        })}
      </span>
    </p>
  );
}
