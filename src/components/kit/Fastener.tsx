import binderClip from '@/assets/fasteners/binder-clip.svg';
import nail from '@/assets/fasteners/nail.svg';
import paperClip from '@/assets/fasteners/paper-clip.svg';
import pushPin from '@/assets/fasteners/push-pin.svg';
import washiTape from '@/assets/fasteners/washi-tape.svg';

export type FastenerKind = 'paper-clip' | 'push-pin' | 'nail-band' | 'washi-tape' | 'binder-clip';

export const fastenerKinds: readonly FastenerKind[] = [
  'paper-clip',
  'push-pin',
  'nail-band',
  'washi-tape',
  'binder-clip',
];

/**
 * What holds a print or a sheet to the board. Purely decorative, so every
 * piece is aria-hidden and ignores the pointer.
 *
 * Positions come from the Figma component "Project Photo": the holder is a box
 * whose paper starts 30px below its top (`FASTENER_ROOM`), and each fastener
 * sits at a fixed offset from the paper's top edge, horizontally as a share of
 * the paper's width so it stays in place when the print scales down.
 */
export const FASTENER_ROOM = 30;

export function Fastener({ kind }: { kind: FastenerKind }) {
  switch (kind) {
    case 'paper-clip':
      return (
        <img
          src={paperClip}
          width={30}
          height={88}
          alt=""
          aria-hidden="true"
          data-fastener=""
          className="pointer-events-none absolute top-[6px] left-[8.6%] rotate-6"
        />
      );
    case 'push-pin':
      return (
        <img
          src={pushPin}
          width={43}
          height={46}
          alt=""
          aria-hidden="true"
          data-fastener=""
          className="pointer-events-none absolute top-[22px] left-[calc(50%-20px)]"
        />
      );
    case 'washi-tape':
      return <Tape className="top-[12px] left-[calc(50%-77px)]" />;
    case 'binder-clip':
      return (
        <img
          src={binderClip}
          width={84}
          height={84}
          alt=""
          aria-hidden="true"
          data-fastener=""
          className="pointer-events-none absolute top-[-1px] left-[calc(50%-42px)]"
        />
      );
    case 'nail-band':
      return (
        <>
          {/* The band stretches with the print, so it is drawn inline with a
              non-scaling stroke rather than as a fixed-size picture. */}
          <svg
            aria-hidden="true"
            viewBox="0 0 600 44"
            preserveAspectRatio="none"
            className="pointer-events-none absolute top-[-6px] left-[3%] h-[44px] w-[94%] overflow-visible"
          >
            <path
              d="M0 41 L300 4 L600 41"
              fill="none"
              stroke="var(--band-shade)"
              strokeWidth="3"
              vectorEffect="non-scaling-stroke"
              transform="translate(0 2)"
            />
            <path
              d="M0 41 L300 4 L600 41"
              fill="none"
              stroke="var(--band)"
              strokeWidth="2.5"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <img
            src={nail}
            width={22}
            height={23}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute top-[-9px] left-[calc(50%-9px)]"
          />
        </>
      );
  }
}

/** A strip of washi tape. Place it with `className` (absolute position). */
export function Tape({
  className = '',
  width = 154,
  rotate = 5,
}: {
  className?: string;
  width?: number;
  /** Degrees. */
  rotate?: number;
}) {
  return (
    <img
      src={washiTape}
      width={width}
      height={Math.round((width / 154) * 44)}
      alt=""
      aria-hidden="true"
      className={`pointer-events-none absolute ${className}`}
      style={{ rotate: `${rotate}deg` }}
    />
  );
}
