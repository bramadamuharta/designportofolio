type Sticky = { text: string; direct?: boolean };
type Row = { who: string; cells: Sticky[][] };

/**
 * The "How might we" board on a pane of glass (Brama, 2026-12-18; it was a
 * cream sheet of sticky notes, and before that a white FigJam grid in Framer):
 * the questions head the columns, the people head the rows, and the ideas are
 * small tiles, edged in sunlight where they touch the feature directly. On smaller screens each question becomes its own
 * block with the people under it, so nothing has to shrink to fit.
 */
export function HmwBoard({
  questions,
  rows,
  legend,
}: {
  questions: string[];
  rows: Row[];
  /** Only when the notes are split into direct and indirect. */
  legend?: { direct: string; indirect: string };
}) {
  return (
    <figure className="glass-pane">
      {/* Wide: one table-like grid. */}
      <div
        className="hidden lg:grid lg:gap-x-4 lg:gap-y-6"
        style={{ gridTemplateColumns: `7.5rem repeat(${questions.length}, minmax(0, 1fr))` }}
      >
        <div />
        {questions.map((q) => (
          <p key={q} className="pb-1 font-tall text-[1.375rem] leading-tight">
            {q}
          </p>
        ))}
        {rows.map((row) => (
          <Row key={row.who} row={row} />
        ))}
      </div>

      {/* Narrow: one block per question. */}
      <div className="grid gap-8 lg:hidden">
        {questions.map((q, qi) => (
          <section key={q} className="hmw-block">
            <h3 className="font-tall text-[1.625rem] leading-tight">{q}</h3>
            <div className="mt-4 grid gap-5">
              {rows.map((row) => (
                <div key={row.who}>
                  <p className="font-tall text-[1.25rem] leading-tight font-bold text-starlight-quiet">
                    {row.who}
                  </p>
                  <ul className="mt-2 grid grid-cols-2 gap-3">
                    {row.cells[qi]?.map((s) => (
                      <Note key={s.text} sticky={s} />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      {legend ? (
        <figcaption className="mt-8 flex flex-wrap justify-center gap-x-8 gap-y-2 text-[0.9375rem] font-medium">
          <span className="flex items-center gap-2">
            <span data-direct="" className="glass-tile size-4 rounded-[4px]" aria-hidden="true" />
            {legend.direct}
          </span>
          <span className="flex items-center gap-2">
            <span className="glass-tile size-4 rounded-[4px]" aria-hidden="true" />
            {legend.indirect}
          </span>
        </figcaption>
      ) : null}
    </figure>
  );
}

function Row({ row }: { row: Row }) {
  return (
    <>
      {/* A rule across the board above each person, so it is clear whose ideas are whose. */}
      <div className="hmw-rule col-span-full" aria-hidden="true" />
      <p className="font-tall text-[1.5rem] leading-tight font-bold">{row.who}</p>
      {row.cells.map((cell, i) => (
        <ul key={i} className="grid content-start gap-3">
          {cell.map((s) => (
            <Note key={s.text} sticky={s} />
          ))}
        </ul>
      ))}
    </>
  );
}

function Note({ sticky }: { sticky: Sticky }) {
  return (
    <li
      data-direct={sticky.direct ? '' : undefined}
      className="glass-tile px-3 py-2.5 text-[0.875rem] leading-snug"
    >
      {sticky.text}
      <span className="sr-only"> ({sticky.direct ? 'direct' : 'indirect'})</span>
    </li>
  );
}
