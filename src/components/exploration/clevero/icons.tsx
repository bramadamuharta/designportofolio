import type { ReactNode } from 'react';
import type { CourseIcon } from '@/content/explorations/clevero';

/** The catalogue's icons, solid, on a grid of 48; `clev-white` is what is cut out of them. */
const courses: Record<CourseIcon, ReactNode> = {
  cup: (
    <>
      <path d="M8 16h26v12c0 8-5 12-13 12S8 36 8 28Z" />
      <path className="clev-stroke" d="M34 19h3c6 0 6 11 0 11h-4" strokeWidth="4" />
      <path className="clev-stroke" d="M16 11c-3-3 3-5 0-8M25 11c-3-3 3-5 0-8" strokeWidth="3" />
    </>
  ),
  check: (
    <>
      <rect x="7" y="7" width="34" height="34" rx="9" />
      <path className="clev-stroke clev-white" d="m15 25 7 7 12-15" strokeWidth="5" />
    </>
  ),
  tag: (
    <>
      <path d="M6 8h19l18 18-16 16L6 23Z" />
      <circle className="clev-white" cx="16" cy="17" r="4" />
    </>
  ),
  site: (
    <>
      <rect x="4" y="8" width="40" height="32" rx="6" />
      <path className="clev-white" d="M9 18h16v17H9ZM29 18h10v4H29ZM29 26h10v4H29Z" />
    </>
  ),
  ball: (
    <>
      <path
        className="clev-stroke"
        d="M4 38c3-16 10-16 13 0 3-26 11-26 15-14"
        strokeWidth="3.5"
        strokeDasharray="0.1 6"
      />
      <circle cx="36" cy="18" r="9" />
    </>
  ),
  poster: (
    <>
      <rect x="9" y="4" width="30" height="40" rx="3" />
      <circle className="clev-white" cx="24" cy="18" r="8" />
      <path className="clev-white" d="M15 31h18v3H15ZM15 37h11v3H15Z" />
    </>
  ),
  game: (
    <>
      <rect x="3" y="12" width="42" height="25" rx="12" />
      <path className="clev-stroke clev-white" d="M15 19v10M10 24h10" strokeWidth="4" />
      <circle className="clev-white" cx="31" cy="28" r="3" />
      <circle className="clev-white" cx="37" cy="21" r="3" />
    </>
  ),
  sheet: (
    <>
      <rect x="5" y="7" width="38" height="34" rx="5" />
      <path className="clev-stroke clev-white" d="M5 18h38M5 29h38M18 7v34" strokeWidth="2.6" />
    </>
  ),
  stall: (
    <>
      <path d="M8 6h32l5 14c0 3-3 5-6 5s-5-2-5-4c0 2-2 4-5 4s-5-2-5-4c0 2-2 4-5 4s-5-2-5-4c0 2-2 4-5 4s-6-2-6-5Z" />
      <path className="clev-stroke" d="M9 28v14M39 28v14M9 35h30" strokeWidth="4" />
    </>
  ),
  bars: <path d="M6 28h9v14H6ZM19.5 18h9v24h-9ZM33 7h9v35h-9Z" />,
  letter: (
    <>
      <rect x="4" y="9" width="40" height="30" rx="5" />
      <path className="clev-stroke clev-white" d="m9 15 15 12 15-12" strokeWidth="4" />
    </>
  ),
};

export const CourseMark = ({ name }: { name: CourseIcon }) => (
  <svg viewBox="0 0 48 48" aria-hidden="true" className="clev-mark">
    {courses[name]}
  </svg>
);

/** Maya's five, all with the same line (`pathLength` lets them draw themselves). */
export const family: { key: string; shapes: ReactNode }[] = [
  {
    key: 'cup',
    shapes: (
      <>
        <path pathLength={1} data-fill="sun" d="M8 18h25v11c0 8-5 11.5-12.5 11.5S8 37 8 29Z" />
        <path pathLength={1} d="M33 21h3c7 0 7 11 0 11h-3" />
        <path pathLength={1} d="M15 12c-3-3 3-5 0-8" />
        <path pathLength={1} d="M25 12c-3-3 3-5 0-8" />
      </>
    ),
  },
  {
    key: 'house',
    shapes: (
      <>
        <path pathLength={1} data-fill="pink" d="M6 24 24 8l18 16v17H6Z" />
        <path pathLength={1} data-fill="white" d="M19 41V29h10v12" />
      </>
    ),
  },
  {
    key: 'sun',
    shapes: (
      <>
        <circle pathLength={1} data-fill="sun" cx="24" cy="24" r="10" />
        {[
          'M24 4v4',
          'M38 10l-3 3',
          'M40 24h4',
          'M35 35l3 3',
          'M24 40v4',
          'M13 35l-3 3',
          'M4 24h4',
          'M10 10l3 3',
        ].map((d) => (
          <path key={d} pathLength={1} d={d} />
        ))}
      </>
    ),
  },
  {
    key: 'sprout',
    shapes: (
      <>
        <path pathLength={1} d="M24 42V22" />
        <path pathLength={1} data-fill="sky" d="M24 30C12 30 8 22 8 12c12 0 16 8 16 18Z" />
        <path pathLength={1} data-fill="sky" d="M24 26c10 0 16-6 16-17-12 0-16 7-16 17Z" />
      </>
    ),
  },
  {
    key: 'bicycle',
    shapes: (
      <>
        <circle pathLength={1} data-fill="sky" cx="12" cy="32" r="8" />
        <circle pathLength={1} data-fill="sky" cx="38" cy="32" r="8" />
        <path pathLength={1} d="M12 32 19 18h14L26 32H12M19 18l7 14M38 32l-7-21h5M16 14h6" />
      </>
    ),
  },
];
