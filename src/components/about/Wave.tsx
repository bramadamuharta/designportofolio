type WaveProps = {
  /** The title, one entry for each line it must keep to. */
  lines: readonly string[];
  id: string;
};

/**
 * A section's title. Its letters come up one after another as the page is
 * scrolled, so the line arrives as a wave (`.about-wave`, on the scroll itself,
 * nothing in script). Read out whole; where the browser has no scroll timelines
 * it simply stands there.
 */
export function Wave({ lines, id }: WaveProps) {
  let i = 0;
  return (
    <h2 id={id} className="about-heading about-wave">
      <span className="sr-only">{lines.join(' ')}</span>
      <span aria-hidden="true">
        {lines.map((line) => (
          <span key={line} className="about-wave-line">
            {line.split(' ').map((word) => (
              <span key={word}>
                <span className="about-wave-word">
                  {[...word].map((letter, at) => (
                    <span key={at} style={{ '--i': i++ } as React.CSSProperties}>
                      {letter}
                    </span>
                  ))}
                </span>{' '}
              </span>
            ))}
          </span>
        ))}
      </span>
    </h2>
  );
}
