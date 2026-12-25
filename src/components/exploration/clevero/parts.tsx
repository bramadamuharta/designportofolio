import type { CSSProperties, Ref } from 'react';
import { pencil, picture, type PictureName } from './pictures';

export function Picture({
  name,
  alt,
  sizes,
  first = false,
  className = `clev-${name}`,
}: {
  name: PictureName;
  alt: string;
  /** Its width on a wide page and on a tall one. */
  sizes: readonly [wide: string, tall: string];
  /** On the first screen: fetched at once. */
  first?: boolean;
  className?: string;
}) {
  return (
    <img
      {...picture(name)}
      alt={alt}
      sizes={`(min-width: 64rem) ${sizes[0]}, ${sizes[1]}`}
      className={className}
      loading={first ? 'eager' : 'lazy'}
      fetchPriority={first ? 'high' : 'auto'}
      decoding="async"
      draggable={false}
    />
  );
}

/** A title's lines; each comes up on its own. */
export const Lines = ({ of }: { of: readonly string[] }) =>
  of.map((line, i) => (
    <span key={line} className="clev-line" style={{ '--i': i } as CSSProperties}>
      {line}
      {i < of.length - 1 ? ' ' : null}
    </span>
  ));

/** The pencil inside a drawing, its point where the group is moved to. */
export const Pencil = ({ width, ref }: { width: number; ref?: Ref<SVGGElement> }) => (
  <g ref={ref} className="clev-pencil">
    <image
      href={pencil.href}
      width={width}
      height={width * pencil.ratio}
      y={-width * pencil.ratio}
    />
  </g>
);

export const Star = () => (
  <svg viewBox="-12 -12 24 24" aria-hidden="true" className="clev-star">
    <path d="M0-9.5 2.9-3.9 9.1-2.9 4.7 1.6 5.6 7.8 0 5-5.6 7.8-4.7 1.6-9.1-2.9-2.9-3.9Z" />
  </svg>
);
