type Quadrant = { impact: 'high' | 'low'; effort: 'low' | 'high'; notes: string[] };

/**
 * The impact × effort matrix on a pane of glass (Brama, 2026-12-18; it was
 * drawn in pen on a cream sheet, and before that a white chart in Framer): two
 * thin axes like the orbits, the four ends lettered in Big Shoulders, and the
 * ideas are the same tiles as the HMW board. From `md` up it is the 2 × 2 grid; on a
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
    <figure className="glass-pane relative">
      <p
        className="hidden text-center font-tall text-[1.625rem] uppercase md:block"
        aria-hidden="true"
      >
        {axes.highImpact}
      </p>

      <div className="relative md:my-4 md:grid md:grid-cols-[auto_1fr_auto] md:items-center md:gap-4">
        <p className="hidden font-tall text-[1.375rem] uppercase md:block" aria-hidden="true">
          {axes.lowEffort}
        </p>

        {/* Rows of one height, so the axes drawn at the middle fall between them, never across a tile. */}
        <div className="relative grid gap-8 md:auto-rows-fr md:grid-cols-2 md:gap-0">
          {/* The axes, only where the grid is a grid. */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden size-full overflow-visible md:block"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <path
              d="M50 -2 L50 102"
              fill="none"
              stroke="var(--orbit)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d="M-2 50 L102 50"
              fill="none"
              stroke="var(--orbit)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {sorted.map((q) => (
            <section
              key={`${q.impact}-${q.effort}`}
              className="md:flex md:min-h-[15rem] md:items-center md:justify-center md:p-[clamp(1.5rem,3vw,2.5rem)]"
            >
              <h3 className="text-[0.9375rem] font-semibold text-starlight-quiet md:sr-only">
                {q.impact === 'high' ? axes.highImpact : axes.lowImpact} ·{' '}
                {q.effort === 'low' ? axes.lowEffort : axes.highEffort}
              </h3>
              <ul className="mt-3 flex flex-wrap justify-center gap-4 md:mt-0 md:w-full">
                {q.notes.map((note) => (
                  <li
                    key={note}
                    className="glass-tile w-full max-w-[13rem] px-4 py-3 text-[0.9375rem] leading-snug"
                  >
                    {note}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <p className="hidden font-tall text-[1.375rem] uppercase md:block" aria-hidden="true">
          {axes.highEffort}
        </p>
      </div>

      <p
        className="hidden text-center font-tall text-[1.625rem] uppercase md:block"
        aria-hidden="true"
      >
        {axes.lowImpact}
      </p>
    </figure>
  );
}
