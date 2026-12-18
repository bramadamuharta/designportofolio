import type { ReactNode } from 'react';
import type { CaseImage } from './CaseContext';

type Note = { title: string; text: string };

/**
 * The goals of the brief, three panes of glass (case study v2, "3 goal cards").
 */
export function GoalCards({ goals }: { goals: Note[] }) {
  return (
    <ul className="grid gap-[clamp(1rem,2vw,1.5rem)] lg:grid-cols-3">
      {goals.map((goal) => (
        <li key={goal.title} className="glass-pane text-center">
          <h3 className="font-tall text-[1.625rem] leading-[1.05] font-bold text-balance uppercase">
            {goal.title}
          </h3>
          <p className="mt-3 text-[1rem] leading-relaxed text-starlight-quiet">{goal.text}</p>
        </li>
      ))}
    </ul>
  );
}

/**
 * The problem statement, the question set large on a pane of glass (Figma's
 * "Mystery index card", 71:985, taken off the paper). What shows the problem,
 * a picture, goes inside the same pane, under the question.
 */
export function ProblemCard({
  question,
  label,
  children,
}: {
  question: string;
  label?: string;
  children?: ReactNode;
}) {
  return (
    <div className="glass-pane text-center">
      {label ? <p className="text-[0.9375rem] text-sunlight">{label}</p> : null}
      <p
        className={`mx-auto max-w-[28ch] py-[clamp(0.5rem,2vw,1.5rem)] font-tall text-[clamp(1.5rem,1.2rem+1.2vw,2.25rem)] leading-[1.1] text-balance ${label ? 'mt-2' : ''}`}
      >
        {question}
      </p>
      {children ? <div className="mt-[clamp(1.5rem,3vw,2rem)]">{children}</div> : null}
    </div>
  );
}

/**
 * One picture with a caption, in a window of glass. The name is the paper
 * world's (it was a print taped to the page).
 */
export function TapedPrint({ image, caption }: { image: CaseImage; caption?: string }) {
  return (
    <figure className="mx-auto w-full max-w-[24rem]">
      <div className="glass-window">
        <img
          src={image.src}
          srcSet={image.srcSet}
          sizes={image.sizes ?? '(min-width: 64rem) 24rem, 90vw'}
          width={image.width}
          height={image.height}
          alt={image.alt}
          loading="lazy"
          decoding="async"
        />
      </div>
      {caption ? (
        <figcaption className="mt-3 px-1 text-[0.9375rem] text-starlight-quiet">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

/** Short findings set on the sky, two to a row: a title in capitals, a line of quieter text. */
export function NoteList({ notes }: { notes: Note[] }) {
  return (
    <ul className="grid gap-x-[clamp(2rem,4vw,3.5rem)] gap-y-10 md:grid-cols-2">
      {notes.map((note) => (
        <li key={note.title} className="text-center">
          <h3 className="font-tall text-[1.625rem] leading-[1.05] font-bold text-balance uppercase">
            {note.title}
          </h3>
          <p className="mx-auto mt-2 max-w-[36ch] text-[1rem] leading-relaxed text-starlight-quiet">
            {note.text}
          </p>
        </li>
      ))}
    </ul>
  );
}

/** How the evidence was gathered: a few tiles of glass with a figure each. */
export function MethodChips({ methods }: { methods: { value: string; label: string }[] }) {
  return (
    <ul className="grid gap-4 md:auto-cols-fr md:grid-flow-col">
      {methods.map((m) => (
        <li
          key={m.label}
          className="glass-tile flex flex-col items-center justify-center gap-1.5 px-5 py-5 text-center"
        >
          <span className="font-tall text-[2rem] leading-none font-bold">{m.value}</span>
          <span className="text-[0.9375rem] font-medium text-balance">{m.label}</span>
        </li>
      ))}
    </ul>
  );
}
