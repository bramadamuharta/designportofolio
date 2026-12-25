import type { ButtonHTMLAttributes, CSSProperties } from 'react';
import { nefton } from '@/content/explorations/nefton';
import type { Character } from './faces';
import { EYES, NECK, picture, type PictureName } from './pictures';

export type Sizes = readonly [wide: string, tall: string];

export function Picture({
  name,
  alt = '',
  sizes,
  first = false,
  className,
  style,
}: {
  name: PictureName;
  alt?: string;
  /** Its width on a wide page and on a tall one. */
  sizes: Sizes;
  /** On the first screen: fetched at once. */
  first?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <img
      {...picture(name)}
      alt={alt}
      sizes={`(min-width: 64rem) ${sizes[0]}, ${sizes[1]}`}
      className={className}
      style={style}
      loading={first ? 'eager' : 'lazy'}
      fetchPriority={first ? 'high' : 'auto'}
      decoding="async"
      draggable={false}
    />
  );
}

/**
 * The letter O with someone living in it: the head stands out over the ring, the shoulders
 * stay inside. The picture is there twice, cut at the neck, and both move as one.
 */
export function Ring({
  who,
  size: [w, h],
  stroke,
  width,
  tone,
  sizes,
  first,
}: {
  who: Character;
  /** The ring, its stroke and the picture's width, in the units of the Figma frame. */
  size: readonly [w: number, h: number];
  stroke: number;
  width: number;
  tone: 'orange' | 'peach' | 'burnt';
  sizes: Sizes;
  first?: boolean;
}) {
  const style = { '--w': w, '--h': h, '--st': stroke, '--p': width, '--neck': NECK[who] };
  return (
    <span className="nef-o" data-tone={tone} style={style as CSSProperties}>
      <span className="nef-ring" />
      <span className="nef-in">
        <Picture name={who} sizes={sizes} first={first} />
      </span>
      <span className="nef-out">
        <Picture name={who} sizes={sizes} first={first} />
      </span>
    </span>
  );
}

/** One of the three parts of a face; all six have their eyes on the same line. */
export function Band({
  who,
  part,
  sizes,
}: {
  who: Character;
  part: 'hair' | 'eyes' | 'mouth';
  sizes: Sizes;
}) {
  return (
    <span className="nef-band" data-part={part}>
      <Picture
        name={who}
        sizes={sizes}
        style={{ '--eyes': (640 - EYES[who]) / 1024 } as CSSProperties}
      />
    </span>
  );
}

export function Button({
  tone = 'orange',
  ...rest
}: { tone?: 'orange' | 'dark' | 'ink' } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className="nef-button" data-tone={tone} {...rest} />;
}

/** An example wallet, put in or taken out: no real one is ever asked for. */
export const Wallet = ({
  on,
  onPress,
  tone,
}: {
  on: boolean;
  onPress: () => void;
  tone?: 'ink';
}) => (
  <Button tone={tone} aria-pressed={on} onClick={onPress}>
    {on ? nefton.wallet.on : nefton.wallet.off}
  </Button>
);

/** The name, its O a capsule. */
export const Logo = () => (
  <span className="nef-logo" role="img" aria-label={nefton.name}>
    <span>NEFT</span>
    <i />
    <span>N</span>
  </span>
);
