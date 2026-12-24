import type { CSSProperties } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import before from '@/assets/case-studies/gotrade-account-approval/app/before.webp';
import waiting from '@/assets/case-studies/gotrade-account-approval/app/waiting.webp';
import approved from '@/assets/case-studies/gotrade-account-approval/app/approved.webp';
import pending from '@/assets/case-studies/gotrade-account-approval/app/pending.webp';
import ready from '@/assets/case-studies/gotrade-account-approval/app/ready.webp';
import rejected from '@/assets/case-studies/gotrade-account-approval/app/rejected.webp';
import refunding from '@/assets/case-studies/gotrade-account-approval/app/refunding.webp';
import refunded from '@/assets/case-studies/gotrade-account-approval/app/refunded.webp';
import green from '@/assets/case-studies/gotrade-account-approval/app/nav-green.webp';
import blue from '@/assets/case-studies/gotrade-account-approval/app/nav-blue.webp';
import status from '@/assets/case-studies/gotrade-account-approval/app/status.webp';
import card1 from '@/assets/case-studies/gotrade-account-approval/app/card-1.webp';
import card2 from '@/assets/case-studies/gotrade-account-approval/app/card-2.webp';
import card3 from '@/assets/case-studies/gotrade-account-approval/app/card-3.webp';
import card4 from '@/assets/case-studies/gotrade-account-approval/app/card-4.webp';
import card5 from '@/assets/case-studies/gotrade-account-approval/app/card-5.webp';
import card6 from '@/assets/case-studies/gotrade-account-approval/app/card-6.webp';
import { usePlay, useScale } from '../play';
import { Notch } from '../tracker/parts';
import { cardsAt, SCREEN, scenes, screens, type Beat, type ScreenName } from './scenes';
import '../tracker/tracker.css';
import './gotrade.css';

export const pictures: Record<ScreenName, string> = {
  before,
  waiting,
  approved,
  pending,
  ready,
  rejected,
  refunding,
  refunded,
};
export const bars = { green, blue };
const cards = [card1, card2, card3, card4, card5, card6];

/**
 * Gotrade on its phone, for the account approval case study. The app is set in
 * a typeface the site may not serve, so unlike the other two prototypes this
 * one is made of pictures of Brama's own screens (scripts/gotrade-pictures.mjs).
 * Only the waiting home moves: it scrolls to the cards about Gotrade, which
 * slide by as they do in his file.
 *
 * It is a picture, not an app to press: nothing in it takes focus, and `label`
 * tells a screen reader what it shows.
 */
export function GotradePhone({
  screen,
  label,
  playing = false,
}: {
  screen: ScreenName;
  label: string;
  playing?: boolean;
}) {
  const reduced = useReducedMotion() ?? false;
  const { beat } = usePlay(scenes, screen, playing, reduced);
  const { frame } = useScale(SCREEN.width);

  return (
    <div className="bb-device" data-ui role="img" aria-label={label}>
      <i className="bb-key" />
      <i className="bb-key" />
      <i className="bb-key" />
      <i className="bb-key" />
      <div ref={frame} className="bb-frame">
        <div className="gt-app">
          <AnimatePresence initial={false}>
            <motion.div
              key={screen}
              className="gt-screen"
              data-nav={screens[screen].nav}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              // The old screen stays whole under the new one, so the two never show through.
              exit={{ opacity: 0.99 }}
              transition={{ duration: reduced ? 0 : 0.3, ease: 'easeInOut' }}
            >
              <Home screen={screen} beat={beat} />
            </motion.div>
          </AnimatePresence>
          <Notch />
        </div>
      </div>
    </div>
  );
}

function Home({ screen, beat }: { screen: ScreenName; beat: Beat }) {
  const { height, nav } = screens[screen];
  const moves = screen === 'waiting';
  return (
    <>
      <div className="gt-page" style={{ transform: `translateY(${-beat.y}px)` }}>
        <Picture src={pictures[screen]} width={SCREEN.width} height={height} />
        {moves ? (
          <div className="gt-cards">
            <div className="gt-row" style={{ transform: `translateX(${cardsAt(beat.card)}px)` }}>
              {cards.map((card) => (
                <Picture key={card} src={card} width={335} height={336} />
              ))}
            </div>
            <div className="gt-dots">
              {cards.map((card, i) => (
                <i key={card} data-on={i === beat.card || undefined} />
              ))}
            </div>
          </div>
        ) : null}
      </div>
      {moves ? (
        <div className="gt-status" style={{ '--shown': beat.y > 0 ? 1 : 0 } as CSSProperties}>
          <Picture src={status} width={SCREEN.width} height={40} />
        </div>
      ) : null}
      <div className="gt-nav">
        <Picture src={bars[nav]} width={SCREEN.width} height={SCREEN.nav} />
      </div>
    </>
  );
}

/** Part of a screen; the phone around it says what it shows. */
export function Picture({ src, width, height }: { src: string; width: number; height: number }) {
  return <img src={src} width={width} height={height} alt="" loading="lazy" decoding="async" />;
}
