import { useRef } from 'react';
import { useInView } from 'motion/react';
import closed from '@/assets/case-studies/gotrade-referral/app/closed.webp';
import './referral.css';

/**
 * The same reward told twice, side by side at every width: as a plain line, and
 * as a card nobody has opened yet (Brama, 2026-12-24). What is in the card is
 * said nowhere before the solution. Light runs over it a few times when it
 * comes on screen, and once more under the pointer.
 */
export function SameReward({
  told,
  shown,
}: {
  told: { line: string; caption: string };
  shown: { alt: string; caption: string };
}) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  return (
    <div ref={ref} className="rf-same" data-seen={seen || undefined}>
      <figure>
        <blockquote className="rf-line">{told.line}</blockquote>
        <figcaption>{told.caption}</figcaption>
      </figure>
      <figure>
        <div className="rf-lit">
          <div className="rf-closed">
            <img src={closed} width={468} height={624} alt={shown.alt} loading="lazy" />
            <i className="rf-glint" />
          </div>
        </div>
        <figcaption>{shown.caption}</figcaption>
      </figure>
    </div>
  );
}
