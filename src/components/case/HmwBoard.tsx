type Sticky = { text: string; direct?: boolean };
type Row = { who: string; cells: Sticky[][] };

/** Sticky-note colours: yellow for a direct effect on the feature, pink for an indirect one. */
const DIRECT = '#ffd75e';
const INDIRECT = '#f4d3f1';

/**
 * The "How might we" board redrawn on paper. The Framer original was a white
 * FigJam grid with blue headers, which clashed with the dark ground; here the
 * questions head the columns of a cream sheet, the people head the rows, and
 * the ideas are sticky notes. On smaller screens each question becomes its own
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
    <figure className="paper rounded-[2px] p-[clamp(1rem,2.5vw,2rem)]">
      {/* Wide: one table-like grid. */}
      <div
        className="hidden lg:grid lg:gap-x-4 lg:gap-y-5"
        style={{ gridTemplateColumns: `7.5rem repeat(${questions.length}, minmax(0, 1fr))` }}
      >
        <div />
        {questions.map((q) => (
          <p key={q} className="font-hand text-[1.3125rem] leading-tight text-paper-ink">
            {q}
          </p>
        ))}
        {rows.map((row) => (
          <Row key={row.who} row={row} />
        ))}
      </div>

      {/* Narrow: one block per question. */}
      <div className="grid gap-10 lg:hidden">
        {questions.map((q, qi) => (
          <section key={q}>
            <h3 className="font-hand text-[1.5rem] leading-tight text-paper-ink">{q}</h3>
            <div className="mt-4 grid gap-5">
              {rows.map((row) => (
                <div key={row.who}>
                  <p className="text-small font-semibold text-paper-ink-soft">{row.who}</p>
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
        <figcaption className="mt-8 flex flex-wrap gap-x-8 gap-y-2 text-small font-medium text-paper-ink">
          <span className="flex items-center gap-2">
            <span
              className="size-4 rounded-[2px]"
              style={{ background: DIRECT }}
              aria-hidden="true"
            />
            {legend.direct}
          </span>
          <span className="flex items-center gap-2">
            <span
              className="size-4 rounded-[2px]"
              style={{ background: INDIRECT }}
              aria-hidden="true"
            />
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
      <p
        className="border-t border-paper-ink/15 pt-4 text-[0.9375rem] font-semibold text-paper-ink" /* taste-skill-ignore: rows of the board sheet */
      >
        {row.who}
      </p>
      {row.cells.map((cell, i) => (
        <ul
          key={i}
          className="grid content-start gap-3 border-t border-paper-ink/15 pt-4" /* taste-skill-ignore: rows of the board sheet */
        >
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
      className="rounded-[1px] px-3 py-2.5 text-[0.8125rem] leading-snug text-paper-ink shadow-[0_6px_8px_rgb(26_20_13/0.14)]" /* taste-skill-ignore: a sticky note lifts off the sheet */
      style={{ background: sticky.direct ? DIRECT : INDIRECT }}
    >
      {sticky.text}
      <span className="sr-only"> ({sticky.direct ? 'direct' : 'indirect'})</span>
    </li>
  );
}
