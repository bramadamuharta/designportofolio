type Quadrant = { impact: 'high' | 'low'; effort: 'low' | 'high'; notes: string[] };

/**
 * The impact × effort matrix redrawn on paper. The Framer original was a white
 * chart with blue axes and grey panels; here the axes are drawn in pen across
 * a cream sheet, the four ends lettered in marker, and the ideas are the same
 * yellow sticky notes as the HMW board. From `md` up it is the 2 × 2 grid; on a
 * phone each quadrant is a block with its name, read top-left to bottom-right.
 */
export function EffortMatrix({
  quadrants,
  axes,
}: {
  quadrants: Quadrant[];
  axes: { highImpact: string; lowImpact: string; lowEffort: string; highEffort: string };
}) {
  const order = (q: Quadrant) => (q.impact === 'high' ? 0 : 2) + (q.effort === 'low' ? 0 : 1);
  const sorted = [...quadrants].sort((a, b) => order(a) - order(b));

  return (
    <figure className="paper relative rounded-[2px] px-[clamp(1rem,3vw,3rem)] py-[clamp(1.5rem,3vw,2.5rem)]">
      <p
        className="hidden text-center font-marker text-[1.5rem] text-paper-ink md:block"
        aria-hidden="true"
      >
        {axes.highImpact}
      </p>

      <div className="relative md:my-4 md:grid md:grid-cols-[auto_1fr_auto] md:items-center md:gap-4">
        <p className="hidden font-marker text-[1.25rem] text-paper-ink md:block" aria-hidden="true">
          {axes.lowEffort}
        </p>

        <div className="relative grid gap-8 md:grid-cols-2 md:gap-0">
          {/* Pen axes, only where the grid is a grid. */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden size-full overflow-visible md:block"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <path
              d="M50 -2 C 50.6 30, 49.4 70, 50 102"
              fill="none"
              stroke="var(--paper-ink)"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d="M-2 50 C 30 50.8, 70 49.2, 102 50"
              fill="none"
              stroke="var(--paper-ink)"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {sorted.map((q) => (
            <section
              key={`${q.impact}-${q.effort}`}
              className="md:min-h-[15rem] md:p-[clamp(1rem,2.5vw,2rem)]"
            >
              <h3 className="text-small font-semibold text-paper-ink-soft md:sr-only">
                {q.impact === 'high' ? axes.highImpact : axes.lowImpact} ·{' '}
                {q.effort === 'low' ? axes.lowEffort : axes.highEffort}
              </h3>
              <ul className="mt-3 flex flex-wrap justify-center gap-4 md:mt-0">
                {q.notes.map((note, i) => (
                  <li
                    key={note}
                    className="w-full max-w-[13rem] rounded-[1px] bg-[#ffd75e] px-4 py-3 text-[0.9375rem] leading-snug text-paper-ink shadow-[0_8px_10px_rgb(26_20_13/0.16)]" /* taste-skill-ignore: a sticky note lifts off the sheet */
                    style={{ rotate: `${i % 2 ? 1.5 : -1.5}deg` }}
                  >
                    {note}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <p className="hidden font-marker text-[1.25rem] text-paper-ink md:block" aria-hidden="true">
          {axes.highEffort}
        </p>
      </div>

      <p
        className="hidden text-center font-marker text-[1.5rem] text-paper-ink md:block"
        aria-hidden="true"
      >
        {axes.lowImpact}
      </p>
    </figure>
  );
}
