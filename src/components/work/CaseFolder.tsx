import type { ReactNode } from 'react';
import type React from 'react';
import { Link } from 'react-router-dom';

/** Kraft folder colours, sampled from Figma frame "Works" (71:854). */
export const KRAFT = 'var(--kraft)';
export const KRAFT_EDGE = 'var(--kraft-edge)';
export const KRAFT_TAB = 'var(--kraft-tab)';

/** The kraft board, a touch darker toward its folded edges. */
export const kraftBoard = `linear-gradient(90deg, ${KRAFT_EDGE}, ${KRAFT} 6%, ${KRAFT} 94%, ${KRAFT_EDGE})`; // taste-skill-ignore: kraft board edge

/**
 * The drawing of a case file: a kraft folder (back and tab), a sheet of paper
 * peeking out of it and the cover print lying on top. Every part is placed in
 * percentages of the folder, so the same drawing serves the card in the grid
 * and the right-hand page of the book that opens (FolderOpen.tsx).
 *
 * Each part carries a data attribute the opening animation moves.
 */
export function FolderArt({
  label,
  cover,
}: {
  /** Written on the tab (the work's kind). */
  label: string;
  cover: ReactNode;
}) {
  return (
    <>
      <div
        data-part="sheet"
        className="absolute top-[7%] right-[3.8%] left-[5.7%] h-[30%] rounded-[2px] bg-paper"
      />
      <div
        data-part="back"
        className="absolute inset-x-0 top-[9.7%] bottom-0 rounded-[6px] shadow-(--shadow-print)"
        style={{ backgroundImage: kraftBoard }}
      />
      <div
        data-part="tab"
        className="absolute top-0 left-0 flex h-[11%] max-w-[70%] min-w-[36%] items-center rounded-t-[6px] px-[4%] pb-[1%] transition-transform duration-150 ease-out motion-safe:group-hover:-translate-y-1 motion-safe:group-has-[a:focus-visible]:-translate-y-1"
        style={{ backgroundColor: KRAFT_TAB }}
      >
        <span className="truncate text-[clamp(0.6875rem,0.6rem+0.2vw,0.8125rem)] leading-none font-semibold text-kraft-ink">
          {label}
        </span>
      </div>
      <div
        data-part="photo"
        className="absolute top-[11.5%] right-[2.4%] bottom-[1.6%] left-[2%] bg-print p-[1.3%] transition-[translate,box-shadow] duration-150 ease-out motion-safe:group-hover:-translate-y-1.5 motion-safe:group-hover:shadow-(--shadow-letter) motion-safe:group-has-[a:focus-visible]:-translate-y-1.5"
      >
        <div className="size-full overflow-hidden rounded-[1px]">{cover}</div>
      </div>
    </>
  );
}

/**
 * One work on the Works page as a case file: the folder, then its title and
 * caption under it. A published work is one link (stretched over the card by
 * the title's ::after). A work still being written holds a handwritten note
 * instead of a cover and links nowhere.
 */
export function CaseFolder({
  title,
  meta,
  label,
  cover,
  to,
  onOpen,
}: {
  title: string;
  meta: string;
  label: string;
  cover: ReactNode;
  to?: string;
  onOpen?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
}) {
  return (
    <article className="group relative">
      <div data-folder className="relative aspect-[420/310]">
        <FolderArt label={label} cover={cover} />
      </div>
      <h2 className="mt-5 text-[clamp(1.25rem,1.05rem+0.6vw,1.5rem)] leading-tight font-bold tracking-[-0.015em] text-balance">
        {to ? (
          <Link
            to={to}
            onClick={onOpen}
            className="no-underline after:absolute after:inset-0 after:content-[''] focus-visible:outline-none after:focus-visible:outline-2 after:focus-visible:outline-offset-4 after:focus-visible:outline-accent"
          >
            {title}
          </Link>
        ) : (
          title
        )}
      </h2>
      <p className="mt-2 text-[0.875rem] font-medium text-muted tabular-nums">{meta}</p>
    </article>
  );
}

/** The cover of a work still being written: ruled paper with a note on it. */
export function PendingCover({ note }: { note: string }) {
  return (
    <div
      className="paper grid size-full place-items-center px-[8%] text-center shadow-none [--margin-x:12%] [--rule-start:36px] [--rule:28px]"
      data-ruled=""
    >
      <p className="hand -rotate-2 text-[clamp(1.25rem,1rem+0.8vw,1.75rem)] leading-tight text-paper-ink">
        {note}
      </p>
    </div>
  );
}
