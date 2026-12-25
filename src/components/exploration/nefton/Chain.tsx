import { useId, type CSSProperties } from 'react';
import { nefton } from '@/content/explorations/nefton';
import { eth, share } from './eth';
import { Picture } from './parts';

const { record, who } = nefton;
const LINKS = 5;
const sizes = ['21vw', '46vw'] as const;

/** Its measures lying down and standing up, in the units of the Figma frame. */
const lying = { w: 340, h: 260, st: 32, step: [251, 0], size: [1344, 260] } as const;
const standing = { w: 150, h: 200, st: 20, step: [0, 144], size: [150, 776] } as const;

/**
 * The rings from `from` on. Each goes over the next on one side and under it on the other:
 * the half that is over is drawn again, after the next one.
 */
function Links({ way, from, to }: { way: 'lying' | 'standing'; from: number; to: number }) {
  const id = useId();
  const { w, h, st, step, size } = way === 'lying' ? lying : standing;
  const ring = (i: number) => (
    <rect
      x={i * step[0] + st / 2}
      y={i * step[1] + st / 2}
      width={w - st}
      height={h - st}
      rx={(Math.min(w, h) - st) / 2}
      strokeWidth={st}
    />
  );
  const crossing = (i: number) =>
    way === 'lying' ? (
      <rect x={(i + 1) * step[0] - 1} y={h / 2} width={w - step[0] + 2} height={h / 2} />
    ) : (
      <rect x={w / 2} y={(i + 1) * step[1] - 1} width={w / 2} height={h - step[1] + 2} />
    );
  const all = Array.from({ length: to - from }, (_, k) => from + k);
  return (
    <svg
      className={`nef-links nef-${way}`}
      viewBox={`0 0 ${size[0]} ${size[1]}`}
      aria-hidden="true"
    >
      {all.map((i) => (
        <g key={i}>
          <g className="nef-join" data-link={i} style={{ '--i': i } as CSSProperties}>
            {ring(i)}
          </g>
          {i > 0 && (
            <g className="nef-join" data-link={i - 1} style={{ '--i': i - 1 } as CSSProperties}>
              <clipPath id={`${id}${i}`}>{crossing(i - 1)}</clipPath>
              <g clipPath={`url(#${id}${i})`}>{ring(i - 1)}</g>
            </g>
          )}
        </g>
      ))}
    </svg>
  );
}

/** Every sale is a link; the first one is where Frost was made. */
export function Chain() {
  return (
    <section id="record" className="nef-record" aria-labelledby="nef-record">
      <h2 id="nef-record" className="nef-title" data-enter="title">
        {record.title[0]} <br />
        {record.title[1]}
      </h2>
      <p className="nef-lead">{record.text}</p>
      <div className="nef-chain" data-enter="chain">
        <Links way="lying" from={0} to={1} />
        <Links way="standing" from={0} to={1} />
        <span className="nef-frost nef-in">
          <Picture name="macaque" alt={who.macaque.alt} sizes={sizes} />
        </span>
        <Links way="lying" from={1} to={LINKS} />
        <Links way="standing" from={1} to={LINKS} />
        <span className="nef-frost nef-out">
          <Picture name="macaque" sizes={sizes} />
        </span>
        <ol>
          <li style={{ '--i': 0 } as CSSProperties}>
            <h3>{record.made.by}</h3>
            <p>{record.made.called}</p>
          </li>
          {record.sales.map(({ who: buyer, eth: price }, i) => (
            <li key={buyer} style={{ '--i': i + 1 } as CSSProperties}>
              <strong>
                {eth(price)}
                <span className="sr-only"> {record.unit}</span>
              </strong>
              <h3>{buyer}</h3>
              <p>{record.got(eth(share(price, i)))}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
