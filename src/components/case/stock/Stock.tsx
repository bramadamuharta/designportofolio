import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { app } from '@/content/goldenbird-app';
import { usePlay, useScale } from '../play';
import { Stand } from '../Stand';
import { Notch, StatusBar } from '../tracker/parts';
import { MovingScreen, Over, QueueScreen } from './board';
import { GateScreen } from './gate';
import { Ask, ListScreen, RequestScreen } from './mobile';
import {
  bring,
  closeUp,
  isOnPhone,
  onPhone,
  onTablet,
  TABLET,
  type PhoneSceneName,
  type StockSceneName,
  type TabletSceneName,
} from './scenes';
import '../tracker/tracker.css';
import './stock.css';

type Playing<N> = { scene: N; label: string; playing: boolean };

/** The recordings' own moves: 300 ms, ease in and out. */
const pace = (reduced: boolean) => ({ duration: reduced ? 0 : 0.3, ease: 'easeInOut' }) as const;

/** Where the hand was last, so it glides from one press to the next. */
function handAt<B extends { tap?: readonly [number, number]; hover?: readonly [number, number] }>(
  beats: readonly B[],
  index: number,
) {
  const spot = (b: B) => b.tap ?? b.hover;
  return spot(beats[index]!) ?? beats.slice(0, index).map(spot).filter(Boolean).at(-1);
}

/** Terminal staff's phone: the stock of every place, and a request for more. */
function TerminalPhone({ scene, label, playing }: Playing<PhoneSceneName>) {
  const reduced = useReducedMotion() ?? false;
  const { beat, before, index, round } = usePlay(onPhone, scene, playing, reduced);
  const { frame } = useScale(414);
  const request = beat.view === 'request';
  const over = request && before.view !== 'request';
  const hand = handAt(onPhone[scene].beats, index);
  const move = pace(reduced);
  return (
    <div className="bb-device gb-phone" data-ui role="img" aria-label={label}>
      <div ref={frame} className="bb-frame">
        <div className="bb-app gb-app" data-still={!playing || undefined}>
          <AnimatePresence initial={false}>
            <motion.div
              key={request ? `request-${round}` : 'list'}
              className="bb-screen"
              style={{ zIndex: request ? 2 : 1 }}
              initial={over ? { x: '100%' } : { opacity: 0 }}
              animate={{ x: '0%', opacity: 1 }}
              exit={{ opacity: request ? 0 : 0.99 }}
              transition={move}
            >
              {request ? <RequestScreen beat={beat} /> : <ListScreen beat={beat} />}
              <StatusBar clock="9:41" light={false} />
              <i className="bb-home-bar" />
            </motion.div>
          </AnimatePresence>
          <AnimatePresence initial={false}>
            {beat.ask ? (
              <motion.div
                key={beat.ask}
                className="gb-dim gb-asking"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={move}
              >
                <Ask beat={beat} />
              </motion.div>
            ) : null}
            {beat.toast ? (
              <motion.p
                key="toast"
                className="gb-toast"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={move}
              >
                {app.phone.sent} <b>{app.phone.okay}</b>
              </motion.p>
            ) : null}
          </AnimatePresence>
          {playing && hand ? (
            <span
              className="bb-finger"
              style={{
                transform: `translate(${hand[0]}px, ${hand[1]}px)`,
                transitionDelay: `${Math.max(0, beat.for - 1150)}ms`,
              }}
            >
              {beat.tap ? (
                <i key={`${round}-${index}`} style={{ animationDelay: `${beat.for - 380}ms` }} />
              ) : null}
            </span>
          ) : null}
          <Notch />
        </div>
      </div>
    </div>
  );
}

/**
 * PDCT's tablet: the screen at the gate, the queue, the cars on the move. Its
 * screen is a wide one with small type, so it is brought up close to the part
 * in use, as one leans in to it; on a small screen it follows the pointer.
 */
function PoolTablet({ scene, label, playing }: Playing<TabletSceneName>) {
  const reduced = useReducedMotion() ?? false;
  const { beat, index, round } = usePlay(onTablet, scene, playing, reduced);
  const { frame, small } = useScale(TABLET.width);
  const { x, y, zoom } = bring(small ? closeUp(beat) : beat.look);
  const hand = handAt(onTablet[scene].beats, index);
  const gate = beat.view === 'gate';
  const wait = `${Math.max(0, beat.for - 900)}ms`;
  return (
    <div className="gb-tablet" data-ui role="img" aria-label={label}>
      <div ref={frame} className="gb-frame">
        <div className="bb-app gb-app gb-wide" data-still={!playing || undefined}>
          <div
            className="gb-view"
            style={{ transform: `translate(${x}px, ${y}px) scale(${zoom})` }}
          >
            <AnimatePresence initial={false}>
              <motion.div
                key={beat.view}
                className="bb-screen"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0.99 }}
                transition={pace(reduced)}
              >
                {beat.view === 'gate' ? (
                  <GateScreen beat={beat} />
                ) : beat.view === 'queue' ? (
                  <QueueScreen beat={beat} />
                ) : (
                  <MovingScreen beat={beat} />
                )}
              </motion.div>
            </AnimatePresence>
            <Over beat={beat} />
            {playing && hand ? (
              <span
                className={gate ? 'gb-touch' : 'gb-pointer'}
                data-hidden={(gate && !beat.tap) || undefined}
                data-hand={beat.tap ? true : undefined}
                style={{
                  transform: `translate(${hand[0]}px, ${hand[1]}px)`,
                  transitionDelay: wait,
                }}
              >
                {gate ? null : (
                  <>
                    <svg viewBox="0 0 20 26" width="20" height="26" aria-hidden="true">
                      <path d="M2 1.5v19l4.8-4.3 3 7.3 3.6-1.5-3-7.2 6.6-.3z" />
                    </svg>
                    <svg
                      key={`${round}-${index}`}
                      viewBox="0 0 24 28"
                      width="25"
                      height="29"
                      aria-hidden="true"
                      style={{ animationDelay: `${beat.for - 200}ms` }}
                    >
                      <path d="M8 2.8a2 2 0 0 1 4 0v8l1-.3a2 2 0 0 1 2.3 1.1 2 2 0 0 1 2.9.9 2 2 0 0 1 3 1.7v5.3c0 4-2.7 7-6.7 7h-2c-2.4 0-4-1-5.3-3l-4.4-6.7c-1.2-1.9 1-3.8 2.7-2.3L8 16.5z" />
                    </svg>
                  </>
                )}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Goldenbird's stock management, rebuilt from Brama's own screens (2026-12-23)
 * as the School Bus Tracker was: a picture that moves, not an app to press.
 * The scene decides which of its two devices it is on.
 */
export function Stock({
  scene,
  label,
  on,
}: {
  scene: StockSceneName;
  label: string;
  on?: boolean;
}) {
  return (
    <Stand label={label} on={on}>
      {(playing) =>
        isOnPhone(scene) ? (
          <TerminalPhone scene={scene} label={label} playing={playing} />
        ) : (
          <PoolTablet scene={scene} label={label} playing={playing} />
        )
      }
    </Stand>
  );
}
