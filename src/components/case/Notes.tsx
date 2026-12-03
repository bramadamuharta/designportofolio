import { Tape } from '@/components/kit/Fastener';
import type { CaseImage } from './CaseContext';

type Note = { title: string; text: string };

/**
 * The goals of the brief as index cards (case study v2, "3 goal cards"). A
 * list, so the cards rest straight and only swing on hover (house rule).
 */
export function GoalCards({ goals }: { goals: Note[] }) {
  return (
    <ul className="mt-[clamp(2rem,4vw,3rem)] grid gap-x-6 gap-y-12 pt-4 md:grid-cols-3">
      {goals.map((goal, i) => (
        <li key={goal.title} className="group relative">
          <Tape width={118} rotate={i % 2 ? -4 : 4} className="-top-4 left-[calc(50%-59px)] z-10" />
          <div className="paper h-full origin-top px-6 pt-8 pb-6 transition-[rotate] duration-700 ease-[cubic-bezier(.34,1.56,.64,1)] motion-safe:group-hover:rotate-[1.5deg]">
            <h3 className="font-hand text-[1.75rem] leading-[1.05] text-paper-ink">{goal.title}</h3>
            <p className="mt-3 text-[1rem] leading-relaxed text-paper-ink">{goal.text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/**
 * The problem statement as a mystery index card — Figma "Mystery index card"
 * (71:985): cream card, red rule near the top, the question handwritten.
 */
export function ProblemCard({ question, label }: { question: string; label?: string }) {
  return (
    <div
      className="paper rotate-1 rounded-[2px] [background-image:linear-gradient(to_bottom,transparent_2.75rem,var(--paper-margin)_2.75rem,var(--paper-margin)_calc(2.75rem+2px),transparent_calc(2.75rem+2px))] px-[clamp(1.25rem,3vw,2rem)] pt-4 pb-8" /* taste-skill-ignore: red rule of an index card */
    >
      {label ? (
        <p className="text-small font-semibold text-evidence">{label}</p>
      ) : (
        <div className="h-6" />
      )}
      <p className="mt-6 font-hand text-[clamp(1.75rem,1.3rem+1.4vw,2.375rem)] leading-[1.15] text-balance text-paper-ink">
        {question}
      </p>
    </div>
  );
}

/** A print taped to the page: one picture with a caption. */
export function TapedPrint({
  image,
  caption,
  tilt = -2,
}: {
  image: CaseImage;
  caption?: string;
  tilt?: number;
}) {
  return (
    <figure className="relative mx-auto w-full max-w-[26rem]" style={{ rotate: `${tilt}deg` }}>
      <Tape width={120} rotate={-6} className="-top-4 left-[calc(50%-60px)] z-10" />
      <div className="print p-[3%] pb-4">
        <img
          src={image.src}
          srcSet={image.srcSet}
          sizes={image.sizes ?? '(min-width: 64rem) 26rem, 90vw'}
          width={image.width}
          height={image.height}
          alt={image.alt}
          loading="lazy"
          decoding="async"
          className="block h-auto w-full rounded-[2px]"
        />
        {caption ? (
          <figcaption className="mt-3 px-1 text-small font-medium text-print-ink-soft">
            {caption}
          </figcaption>
        ) : null}
      </div>
    </figure>
  );
}

/** Short findings set on the ground: a title in white, a line of muted text. */
export function NoteList({ notes, columns = 1 }: { notes: Note[]; columns?: 1 | 2 }) {
  return (
    <ul className={`grid gap-x-10 gap-y-8 ${columns === 2 ? 'md:grid-cols-2' : ''}`}>
      {notes.map((note) => (
        <li key={note.title} className="max-w-[40ch]">
          <h3 className="font-title text-[clamp(1.5rem,1.3rem+0.6vw,1.875rem)] leading-tight text-ink">
            {note.title}
          </h3>
          <p className="mt-2 text-[1.0625rem] leading-relaxed text-muted">{note.text}</p>
        </li>
      ))}
    </ul>
  );
}

/** How the evidence was gathered: a few slips of paper with a figure each. */
export function MethodChips({ methods }: { methods: { value: string; label: string }[] }) {
  return (
    <ul className="my-10 flex flex-wrap gap-4">
      {methods.map((m) => (
        <li key={m.label} className="paper flex items-baseline gap-3 rounded-[2px] px-5 py-3">
          <span className="font-hand text-[1.75rem] leading-none text-paper-ink">{m.value}</span>
          <span className="text-[0.9375rem] font-medium text-paper-ink">{m.label}</span>
        </li>
      ))}
    </ul>
  );
}
