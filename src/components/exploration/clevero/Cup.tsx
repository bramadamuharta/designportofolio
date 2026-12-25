import type { ReactNode, Ref } from 'react';

/** The cup of the lesson, on its sheet of 900 by 480. */
const BODY = 'M301 206h212.5v87.5c0 62.5-37.5 90-106.25 90S301 356 301 293.5Z';
const SAUCER = 'M271 416h272.5';
const STEAM = [
  'M363.5 171c-18.75-25 18.75-43.75 0-72.5',
  'M441 171c-18.75-25 18.75-43.75 0-72.5',
] as const;
/** From the top of the cup round to its side: the visitor's own stroke. */
export const HANDLE = 'M513.5 231h25c43.75 0 43.75 81.25 0 81.25h-27.5';
/** Where the pencil goes while it colours. */
const SCRIBBLE = 'M312 222 500 232 312 252 502 268 314 286 498 304 322 324 486 342 346 360 440 372';
const BAND = 'M303 262h208';
const ANCHORS = [
  [301, 206],
  [513.5, 206],
  [513.5, 293.5],
  [407.25, 383.5],
  [301, 293.5],
] as const;

/**
 * Everything there is to draw. The lesson sets how much of each part shows by its
 * `data-stroke`; the small ones of the three stages are finished drawings.
 */
export function Cup({
  id,
  stage,
  children,
  ref,
}: {
  id: string;
  stage?: 'sketch' | 'outline' | 'colour';
  children?: ReactNode;
  ref?: Ref<SVGSVGElement>;
}) {
  const sketch = !stage || stage === 'sketch';
  const ink = !stage || stage !== 'sketch';
  const colour = !stage || stage === 'colour';
  return (
    <svg
      ref={ref}
      viewBox={stage ? '226 56 400 400' : '0 0 900 480'}
      aria-hidden="true"
      className="clev-cup"
      data-stage={stage}
    >
      {sketch && (
        <g className="clev-sketch" data-part="sketch">
          <path data-stroke="box" pathLength={1} d="M301 96h212.5v287.5H301Z" />
          <path
            data-stroke="circle"
            pathLength={1}
            d="M407.25 171a106.25 106.25 0 1 1 0 212.5 106.25 106.25 0 0 1 0-212.5"
          />
          <g data-part="dashes" className="clev-dashes">
            {[BODY, SAUCER, HANDLE, ...STEAM].map((d) => (
              <path key={d} d={d} />
            ))}
          </g>
        </g>
      )}
      {ink && (
        <>
          <path className="clev-paper" data-part="paper" d={BODY} />
          {colour && (
            <g clipPath={`url(#${id}-cup)`}>
              <rect
                data-part="yellow"
                className="clev-yellow"
                x="301"
                y="206"
                width="212.5"
                height="178"
              />
              <rect
                data-part="pink"
                className="clev-pink"
                x="301"
                y="246"
                width="212.5"
                height="35"
              />
            </g>
          )}
          <g className="clev-ink">
            <path data-stroke="handle" pathLength={1} d={HANDLE} />
            <path data-stroke="body" pathLength={1} d={BODY} />
            <path data-stroke="saucer" pathLength={1} d={SAUCER} />
            {STEAM.map((d) => (
              <path key={d} data-stroke="steam" pathLength={1} d={d} />
            ))}
          </g>
        </>
      )}
      {!stage && (
        <g className="clev-anchors" data-part="anchors">
          {ANCHORS.map(([x, y]) => (
            <rect key={`${x} ${y}`} x={x - 6.5} y={y - 6.5} width="13" height="13" />
          ))}
        </g>
      )}
      {!stage && (
        <g className="clev-unseen">
          <path data-stroke="yellow" d={SCRIBBLE} />
          <path data-stroke="pink" d={BAND} />
        </g>
      )}
      {colour && (
        <clipPath id={`${id}-cup`}>
          <path d={BODY} />
        </clipPath>
      )}
      {children}
    </svg>
  );
}
