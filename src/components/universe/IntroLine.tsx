import type { CSSProperties } from 'react';
import { wordDelays } from './system';

/**
 * The welcome line, set very large in the middle of the screen. Each word
 * rises from behind its own baseline, one after another (the delays come from
 * system.ts, so the camera's arrival is timed off the same numbers). While it
 * stands it is the page's h1; once the interface is in, the title at the
 * bottom left takes over.
 */
export function IntroLine({
  words,
  leaving,
  instant,
}: {
  words: ReadonlyArray<string>;
  /** The camera has started down: the line fades out. */
  leaving: boolean;
  /** Skipped or reduced motion: the words stand at once. */
  instant: boolean;
}) {
  const delays = wordDelays(words.length);
  return (
    <h1
      className={`absolute inset-x-(--margin) top-1/2 -translate-y-1/2 text-center font-epilogue text-[clamp(3rem,9vw,9rem)] leading-[0.9] font-black tracking-[-0.04em] text-balance transition-opacity duration-700 ease-(--ease-in-out) ${
        leaving ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {words.map((word, index) => (
        <span key={`${word}-${index}`}>
          <span className="space-word">
            <span style={{ '--d': instant ? '0ms' : `${delays[index]}ms` } as CSSProperties}>
              {word}
            </span>
          </span>
          {index < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </h1>
  );
}
