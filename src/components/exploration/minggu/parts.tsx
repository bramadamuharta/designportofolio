import type { ReactNode } from 'react';
import { picture, type PictureName } from './pictures';

export function Picture({
  name,
  alt,
  sizes,
  first = false,
  className = `minggu-${name}`,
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

/** What stands in a button: its words and an arrow. */
export function Label({ children }: { children: ReactNode }) {
  return (
    <>
      <span>{children}</span>
      <svg viewBox="0 0 22 14" width={20} height={13} aria-hidden="true" className="minggu-arrow">
        <path d="M0 7h19M13 1l6.5 6-6.5 6" />
      </svg>
    </>
  );
}

export const Lines = ({ of }: { of: readonly string[] }) =>
  of.map((line, i) => (
    <span key={line} className="minggu-line">
      {line}
      {i < of.length - 1 ? ' ' : null}
    </span>
  ));

/** A pen stroke through a word. */
export const Strike = () => (
  <svg viewBox="0 0 100 16" preserveAspectRatio="none" aria-hidden="true" className="minggu-strike">
    <path d="M1 11C27 2 55 14 99 5" pathLength={1} />
  </svg>
);
