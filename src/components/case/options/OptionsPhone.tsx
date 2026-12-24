import type { CSSProperties } from 'react';
import basic from '@/assets/case-studies/gotrade-options-trading/app/basic.webp';
import advanced from '@/assets/case-studies/gotrade-options-trading/app/advanced.webp';
import multi from '@/assets/case-studies/gotrade-options-trading/app/multi.webp';
import { Handset, Screen } from '../gotrade/Handset';
import { order, places, type PieceName, type Shown } from './reading';
import './options.css';

const pictures = { basic, advanced, multi };
export type ScreenName = keyof typeof pictures;
const shown = order.filter((piece): piece is Shown => piece !== 'shares');

/**
 * Gotrade's options on its phone. As in Account Approval, the screens are
 * pictures of Brama's own (scripts/gotrade-options-pictures.mjs), because the
 * app's typeface can't be served from here. While the table is being read the
 * screen steps back, what has been read stays lit, and the piece being read
 * comes forward past the edge of the phone.
 *
 * It is a picture, not an app to press; without a `label` it is hidden from
 * screen readers, for where the words beside it say the same.
 */
export function OptionsPhone({
  screen,
  label,
  now = null,
  read = [],
}: {
  screen: ScreenName;
  label?: string;
  now?: PieceName | null;
  read?: readonly PieceName[];
}) {
  const reads = screen === 'basic' || screen === 'advanced';
  return (
    <Handset
      className="op-phone"
      label={label}
      screen={
        <>
          <Screen src={pictures[screen]} height={screen === 'multi' ? 1171 : undefined} />
          <div className="op-veil" data-on={now !== null || read.length > 0 || undefined} />
        </>
      }
    >
      {reads ? (
        <div className="op-pieces">
          {shown.map((piece) => {
            const { x, y, width, height, round, lift } = places[screen][piece];
            return (
              <div
                key={piece}
                className="op-piece"
                data-lit={read.includes(piece) || piece === now || undefined}
                data-now={piece === now || undefined}
                style={
                  {
                    '--x': x,
                    '--y': y,
                    '--w': width,
                    '--h': height,
                    '--round': round,
                    '--lift': lift,
                  } as CSSProperties
                }
              >
                <Screen src={pictures[screen]} />
              </div>
            );
          })}
        </div>
      ) : null}
    </Handset>
  );
}
