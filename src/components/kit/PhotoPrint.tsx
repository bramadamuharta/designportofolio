import type { CSSProperties, ReactNode } from 'react';
import type React from 'react';
import { Link } from 'react-router-dom';
import { FASTENER_ROOM, Fastener, type FastenerKind } from './Fastener';

export type PrintImage = {
  src: string;
  srcSet?: string;
  sizes?: string;
  width: number;
  height: number;
  alt: string;
};

type PhotoPrintProps = {
  image?: PrintImage;
  title: string;
  /** Printed caption under the title, e.g. "Mobile app · 2024". */
  meta?: string;
  /** Handwritten note in the corner, e.g. "No. 01". */
  note?: string;
  fastener?: FastenerKind;
  /** Resting angle, degrees. Lists of prints rest straight (0). */
  tilt?: number;
  /** Angle the print swings to on hover or keyboard focus, degrees. */
  hoverTilt?: number;
  /** When set, the whole print is one link (the title carries the name). */
  to?: string;
  /** Runs when the link is followed; it may take over the navigation. */
  onOpen?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
  /** Above-the-fold prints load eagerly. */
  priority?: boolean;
  className?: string;
  /**
   * No picture yet: the cover is a sheet of ruled paper with this note
   * handwritten on it (a case study still being written).
   */
  pending?: string;
  children?: ReactNode;
};

/**
 * A photo print pinned to the board — Figma "Project Photo". White print,
 * 3:2 cover inset ~3% from the edges, title and caption in the text face
 * (Figma sets the caption in mono capitals; the house rules keep it in
 * Archivo, sentence case) and a handwritten corner note.
 *
 * It rests at `tilt` and, on hover or keyboard focus, swings to `hoverTilt`
 * round the point where its fastener holds it: the print moves, the fastener
 * does not, as on a real board. Under reduced motion it stays put.
 *
 * A linked print is a single link (stretched over the print through the
 * title's ::after), so it is announced once with its title, not as an image
 * link plus a text link.
 */
export function PhotoPrint({
  image,
  title,
  meta,
  note,
  fastener,
  tilt = 0,
  hoverTilt = 0,
  to,
  onOpen,
  priority = false,
  className = '',
  pending,
  children,
}: PhotoPrintProps) {
  const style = {
    '--tilt': `${tilt}deg`,
    '--hover-tilt': `${hoverTilt}deg`,
    paddingTop: fastener ? FASTENER_ROOM : 0,
  } as CSSProperties;

  return (
    <article className={`group tilt relative h-full ${className}`} style={style}>
      {/* Only the print swings, round the point where the fastener holds it
          (top centre, just below its edge); the fastener stays put. The
          overshooting ease lets it rock once, like paper hanging on a pin. */}
      <div className="print h-full origin-[50%_10px] p-[3%] pb-5 transition-[rotate] duration-700 ease-[cubic-bezier(.34,1.56,.64,1)] motion-safe:group-hover:rotate-(--hover-tilt) motion-safe:group-has-[a:focus-visible]:rotate-(--hover-tilt)">
        <div
          className="frame aspect-[3/2] rounded-[2px] bg-paper shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]" /* taste-skill-ignore: print edge */
        >
          {pending ? (
            <div
              className="paper grid size-full place-items-center rounded-[2px] px-[8%] text-center shadow-none [--margin-x:12%] [--rule-start:40px] [--rule:32px]"
              data-ruled=""
            >
              <p className="hand -rotate-2 text-[clamp(1.375rem,1rem+1vw,1.875rem)] leading-tight text-paper-ink">
                {pending}
              </p>
            </div>
          ) : image ? (
            <img
              src={image.src}
              srcSet={image.srcSet}
              sizes={image.sizes ?? '(min-width: 64rem) 40vw, 90vw'}
              width={image.width}
              height={image.height}
              alt={image.alt}
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
              className="size-full object-cover"
            />
          ) : null}
        </div>

        <div className="mt-[3.5%] flex items-end justify-between gap-4 px-[0.6%]">
          <div className="min-w-0">
            <h3 className="line-clamp-2 text-[clamp(1.375rem,1rem+1.2vw,1.875rem)] leading-[1.05] font-bold tracking-[-0.02em] text-balance">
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
            </h3>
            {meta ? (
              <p className="mt-2 truncate text-[0.875rem] font-medium text-print-ink-soft tabular-nums">
                {meta}
              </p>
            ) : null}
          </div>
          {note ? (
            <p
              className="shrink-0 rotate-4 font-title text-[1.625rem] leading-none opacity-75"
              aria-hidden="true"
            >
              {note}
            </p>
          ) : null}
        </div>
        {children}
      </div>

      {fastener ? <Fastener kind={fastener} /> : null}
    </article>
  );
}
