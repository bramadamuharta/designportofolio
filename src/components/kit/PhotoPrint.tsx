import type { CSSProperties, ReactNode } from 'react';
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
  /** Above-the-fold prints load eagerly. */
  priority?: boolean;
  className?: string;
  /** Cover background shown while (or instead of) the picture loads. */
  coverTone?: string;
  children?: ReactNode;
};

/**
 * A photo print pinned to the board — Figma "Project Photo". White print,
 * 3:2 cover inset ~3% from the edges, title and caption in the text face
 * (Figma sets the caption in mono capitals; the house rules keep it in
 * Archivo, sentence case) and a handwritten corner note.
 *
 * It rests at `tilt` and swings to `hoverTilt` (lifting a little) on hover or
 * keyboard focus — the fastener swings with it, as on a real board. Under
 * reduced motion it stays put.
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
  priority = false,
  className = '',
  coverTone = '#9db8e3',
  children,
}: PhotoPrintProps) {
  const style = {
    '--tilt': `${tilt}deg`,
    '--hover-tilt': `${hoverTilt}deg`,
    paddingTop: fastener ? FASTENER_ROOM : 0,
  } as CSSProperties;

  return (
    <article
      className={`group tilt relative transition-[rotate,translate] duration-300 ease-[cubic-bezier(.22,1,.36,1)] motion-safe:hover:-translate-y-1.5 motion-safe:hover:rotate-(--hover-tilt) motion-safe:has-[a:focus-visible]:-translate-y-1.5 motion-safe:has-[a:focus-visible]:rotate-(--hover-tilt) ${className}`}
      style={style}
    >
      <div className="print p-[3%] pb-5">
        <div
          className="frame aspect-[3/2] rounded-[2px] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]" /* taste-skill-ignore: print edge */
          style={{ backgroundColor: coverTone }}
        >
          {image ? (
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
            <p className="shrink-0 rotate-4 font-title text-[1.625rem] leading-none opacity-75" aria-hidden="true">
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
