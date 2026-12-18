type Clue = { id: string; title: string; text: string };

/**
 * The research findings, each on a pane of glass (Brama, 2026-12-18: no pins
 * and no string out in space; it was Figma's cork "Evidence board", 71:995).
 * Each ends with its name, which the solutions answer to.
 */
export function ClueBoard({ clues, label }: { clues: Clue[]; label: string }) {
  return (
    <ul
      aria-label={label}
      className="grid gap-[clamp(1rem,2vw,1.5rem)] md:grid-cols-2 lg:grid-cols-3"
    >
      {clues.map((clue) => (
        <li key={clue.id} className="glass-pane flex flex-col text-center">
          <h3 className="font-tall text-[1.625rem] leading-[1.05] font-bold text-balance uppercase">
            {clue.title}
          </h3>
          <p className="mt-3 text-[1rem] leading-relaxed text-starlight-quiet">{clue.text}</p>
          {/* The name the solutions answer to ("Solves: Insight 2"). */}
          <p className="mt-auto pt-4 text-[0.9375rem] text-sunlight">{clue.id}</p>
        </li>
      ))}
    </ul>
  );
}
