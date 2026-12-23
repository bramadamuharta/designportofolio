import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { app } from '@/content/school-bus-app';
import { usePlay, useScale } from '../play';
import { Notch, StatusBar } from './parts';
import { SCREEN, scenes, wayTo, type Beat, type SceneName, type Way } from './scenes';
import {
  CalendarScreen,
  CameraScreen,
  ChildrenScreen,
  DetailScreen,
  IntroScreen,
  MybbScreen,
  SheetBody,
  StateScreen,
  TripScreen,
} from './screens';
import './tracker.css';

function Screen({ beat }: { beat: Beat }) {
  switch (beat.screen) {
    case 'mybb':
      return <MybbScreen />;
    case 'intro':
      return <IntroScreen page={beat.page ?? 0} />;
    case 'children':
      return <ChildrenScreen />;
    case 'trip':
      return <TripScreen beat={beat} />;
    case 'camera':
      return <CameraScreen />;
    case 'state':
      return <StateScreen child={beat.child ?? 'axel'} />;
    case 'detail':
      return <DetailScreen />;
    case 'calendar':
      return <CalendarScreen picked={beat.picked} gone={beat.gone} />;
  }
}

/** The recordings' own moves (Figma's "ease in and out", 300 ms); the screen underneath never moves. */
const move = {
  enter: (way: Way) => ({
    x: way === 'over' ? '100%' : '0%',
    opacity: way === 'dissolve' ? 0 : 1,
    zIndex: way === 'back' ? 1 : 2,
  }),
  rest: { x: '0%', opacity: 1 },
  leave: (way: Way) => ({
    x: way === 'back' ? '100%' : '0%',
    // A hair short of whole, so the screen underneath is kept until the other has covered it.
    opacity: 0.99,
    zIndex: way === 'back' ? 2 : 1,
  }),
};

/**
 * Bluebird's School Bus Tracker, rebuilt from Brama's own screens (2026-12-23)
 * so it is sharp at any size instead of a recording cut out of its background.
 * It plays a scene over and over while `playing`; told another scene, the app
 * goes on from where it was.
 *
 * It is a picture that moves, not an app to press: nothing in it takes focus,
 * and `label` tells a screen reader what it shows.
 */
export function Tracker({
  scene: name,
  playing,
  label,
}: {
  scene: SceneName;
  playing: boolean;
  label: string;
}) {
  const reduced = useReducedMotion() ?? false;
  const scene = scenes[name];
  const { beat, before, index, round } = usePlay(scenes, name, playing, reduced);
  const way = wayTo(before, beat);
  const { frame } = useScale(SCREEN.width);

  const pace = { duration: reduced ? 0 : 0.3, ease: 'easeInOut' } as const;
  const light = beat.screen === 'children' || beat.screen === 'mybb';
  // The finger rests where it last pressed, and stays away from a scene that has no use for it.
  const presses = scene.beats.some((b) => b.tap);
  const pressed = scene.beats
    .slice(0, index)
    .filter((b) => b.tap)
    .at(-1)?.tap;
  const finger = beat.tap ?? pressed ?? scene.beats.find((b) => b.tap)?.tap;

  return (
    <div className="bb-device" data-ui role="img" aria-label={label}>
      <i className="bb-key" />
      <i className="bb-key" />
      <i className="bb-key" />
      <i className="bb-key" />
      <div ref={frame} className="bb-frame">
        <div className="bb-app" data-still={!playing || undefined}>
          <AnimatePresence initial={false} custom={way}>
            <motion.div
              key={`${round}-${beat.screen}-${beat.screen === 'state' ? beat.child : ''}`}
              className="bb-screen"
              custom={way}
              variants={move}
              initial="enter"
              animate="rest"
              exit="leave"
              transition={{ ...pace, zIndex: { duration: 0 } }}
            >
              <Screen beat={beat} />
              <StatusBar clock={beat.clock} light={light} />
              <i className="bb-home-bar" />
            </motion.div>
          </AnimatePresence>

          <AnimatePresence initial={false}>
            {beat.sheet ? (
              <motion.div
                key="dim"
                className="bb-dim"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={pace}
              />
            ) : null}
            {beat.sheet ? (
              <motion.div
                key={beat.sheet}
                className="bb-modal-layer"
                initial={{ y: '60%' }}
                animate={{ y: '0%' }}
                exit={{ opacity: 0 }}
                transition={pace}
              >
                <SheetBody beat={beat} />
                <i className="bb-home-bar" />
              </motion.div>
            ) : null}
            {beat.toast ? (
              <motion.div
                key="toast"
                className="bb-toast"
                data-under-bar={beat.screen === 'calendar' || undefined}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={pace}
              >
                {app.submitted} <b>{app.ok}</b>
              </motion.div>
            ) : null}
          </AnimatePresence>

          {presses && playing && finger ? (
            <span
              className="bb-finger"
              style={{
                transform: `translate(${finger[0]}px, ${finger[1]}px)`,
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
