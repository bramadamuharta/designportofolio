import type { CSSProperties, ReactNode } from 'react';
import { buttonDelay, wordDelays } from './system';

/**
 * The welcome line, set very tall in the middle of the screen, and the way in
 * under it. Each word rises from behind its own baseline, one after another;
 * the button follows as the last one settles. It is the page's h1 while it
 * stands; afterwards the same line stays as the h1 for screen readers.
 */
export function IntroLine({
  words,
  leaving,
  children,
}: {
  words: ReadonlyArray<string>;
  /** The warp has begun: the line rushes past the camera. */
  leaving: boolean;
  /** The button under the line. */
  children: ReactNode;
}) {
  const delays = wordDelays(words.length);
  return (
    <div
      className="space-intro absolute inset-x-(--margin) top-1/2 z-10 -translate-y-1/2 text-center"
      data-leaving={leaving ? '' : undefined}
      inert={leaving}
    >
      <h1 className="font-tall text-(length:--step-tall) leading-[0.86] font-light tracking-[-0.01em] text-balance uppercase">
        {words.map((word, index) => (
          <span key={`${word}-${index}`}>
            <span className="space-word">
              <span style={{ '--d': `${delays[index]}ms` } as CSSProperties}>{word}</span>
            </span>
            {index < words.length - 1 ? ' ' : null}
          </span>
        ))}
      </h1>
      <div
        className="space-rise mt-10 flex justify-center"
        style={{ '--d': `${buttonDelay(words.length)}ms` } as CSSProperties}
      >
        {children}
      </div>
    </div>
  );
}
