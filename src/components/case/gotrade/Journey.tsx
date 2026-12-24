import type { CSSProperties } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import rocket from '@/assets/case-studies/gotrade-account-approval/app/rocket.webp';
import cross from '@/assets/case-studies/gotrade-account-approval/app/cross.webp';
import strip from '@/assets/case-studies/gotrade-account-approval/app/strip.webp';
import creating from '@/assets/case-studies/gotrade-account-approval/app/message-creating.webp';
import deposit from '@/assets/case-studies/gotrade-account-approval/app/message-deposit.webp';
import processing from '@/assets/case-studies/gotrade-account-approval/app/message-processing.webp';
import rejected from '@/assets/case-studies/gotrade-account-approval/app/message-rejected.webp';
import refunding from '@/assets/case-studies/gotrade-account-approval/app/message-refunding.webp';
import refunded from '@/assets/case-studies/gotrade-account-approval/app/message-refunded.webp';
import { ease } from '@/lib/motion';
import { usePlay, useScale } from '../play';
import { Stand } from '../Stand';
import { Notch } from '../tracker/parts';
import { bars, GotradePhone, Picture, pictures } from './GotradePhone';
import {
  journey,
  messages,
  MESSAGE_WIDTH,
  stepStates,
  type MessageName,
  type Moment,
  type MomentName,
  type StepState,
} from './moments';
import { SCREEN } from './scenes';
import '../tracker/tracker.css';
import './gotrade.css';

type Words = {
  title: string;
  text: string;
  /** What the phone shows, for whoever gets the still pictures and can't see them. */
  label?: string;
};
type Told = Record<MomentName, Words>;

const film = { journey: { rest: 0, beats: journey } };
const notes: Record<MessageName, string> = {
  creating,
  deposit,
  processing,
  rejected,
  refunding,
  refunded,
};
/** The screens under the rocket's line, each lying over the one before it. */
const under = ['waiting', 'approved', 'pending', 'rejected'] as const;
/** Those over it: they have no line. */
const over = ['refunding', 'refunded'] as const;

/**
 * The way of an account as a motion graphic (Brama, 2026-12-24: it plays by
 * itself, nobody has to press through the states): what happens in large
 * letters, the three steps being taken, and his own screens on the phone, whose
 * message comes forward. It goes round for as long as it is on screen; Pause
 * stops it. Everything on it is hidden from screen readers, which get the same
 * words as a list. Under reduced motion that list is what everyone sees, each
 * moment with its screen.
 */
export function Journey({
  label,
  steps,
  words,
}: {
  label: string;
  steps: readonly [string, string, string];
  words: Told;
}) {
  const reduced = useReducedMotion() ?? false;
  if (reduced) return <Stills words={words} />;
  return (
    <div className="gt-journey">
      <ol className="sr-only">
        {journey.map(({ name }) => (
          <li key={name}>
            {words[name].title} {words[name].text}
          </li>
        ))}
      </ol>
      <Stand label={label}>
        {(playing) => <Film playing={playing} steps={steps} words={words} />}
      </Stand>
    </div>
  );
}

function Film({
  playing,
  steps,
  words,
}: {
  playing: boolean;
  steps: readonly string[];
  words: Told;
}) {
  const { beat: moment } = usePlay(film, 'journey', playing, false);
  const { title, text } = words[moment.name];
  return (
    <div className="gt-film" data-playing={playing || undefined} aria-hidden="true">
      <div className="gt-words">
        <AnimatePresence initial={false}>
          <motion.p key={title} className="gt-title" initial="under" animate="up" exit="gone">
            {title.split(' ').map((word, i) => (
              <motion.span key={i} variants={rising} custom={i}>
                {word}{' '}
              </motion.span>
            ))}
          </motion.p>
        </AnimatePresence>
        <AnimatePresence initial={false}>
          <motion.p
            key={text}
            className="gt-text"
            initial={{ opacity: 0, y: 12 }}
            animate={{
              opacity: 1,
              y: 0,
              transition: { duration: 0.6, delay: 0.6, ease: ease.quint },
            }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
          >
            {text}
          </motion.p>
        </AnimatePresence>
      </div>
      <Steps names={steps} states={stepStates(moment)} busy={moment.busy} />
      <Phone moment={moment} />
    </div>
  );
}

const rising = {
  under: { opacity: 0, y: '0.5em' },
  up: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: 0.25 + i * 0.07, ease: ease.quint },
  }),
  gone: { opacity: 0, transition: { duration: 0.2 } },
};

function Steps({
  names,
  states,
  busy,
}: {
  names: readonly string[];
  states: readonly StepState[];
  busy?: boolean;
}) {
  return (
    <div className="gt-steps">
      {names.map((name, i) => (
        <div key={name} className="gt-step" data-state={states[i]}>
          <svg viewBox="0 0 48 48" fill="none">
            <circle className="gt-ring" cx="24" cy="24" r="21" />
            <circle className="gt-disc" cx="24" cy="24" r="23" />
            <path className="gt-tick" pathLength="1" d="m15 24.5 6.5 6.5L33.5 18" />
            <path className="gt-no" pathLength="1" d="m17 17 14 14M31 17 17 31" />
          </svg>
          {busy && states[i] === 'now' ? <i className="gt-busy" /> : null}
          <span>{name}</span>
        </div>
      ))}
    </div>
  );
}

function Phone({ moment }: { moment: Moment }) {
  const { frame } = useScale(SCREEN.width);
  const { screen, rocket: x, message, failed, name } = moment;
  const at = (one: string) => one === screen || undefined;
  return (
    <div className="gt-stage">
      <div className="bb-device" data-ui>
        <i className="bb-key" />
        <i className="bb-key" />
        <i className="bb-key" />
        <i className="bb-key" />
        <div ref={frame} className="bb-frame">
          <div className="gt-app">
            {under.map((one) => (
              <Shown key={one} src={pictures[one]} on={at(one)} />
            ))}
            <div className="gt-line" style={{ '--x': `${x}px` } as CSSProperties}>
              <Picture src={strip} width={SCREEN.width} height={40} />
              <i>
                <b />
              </i>
              <div className="gt-rocket" data-no={failed}>
                <Picture src={rocket} width={29} height={29} />
                <Picture src={cross} width={29} height={29} />
              </div>
            </div>
            {over.map((one) => (
              <Shown key={one} src={pictures[one]} on={at(one)} />
            ))}
            <div className="gt-nav">
              <Picture src={bars.blue} width={SCREEN.width} height={SCREEN.nav} />
            </div>
            <div className="gt-green" data-on={at('ready')}>
              <Picture src={pictures.ready} width={SCREEN.width} height={SCREEN.height - 80} />
              <div className="gt-nav">
                <Picture src={bars.green} width={SCREEN.width} height={SCREEN.nav} />
              </div>
            </div>
            <div className="gt-veil" data-on={message || name === 'question' ? true : undefined} />
            <Notch />
          </div>
        </div>
        <div className="gt-notes">
          {(Object.keys(messages) as MessageName[]).map((one) => (
            <img
              key={one}
              src={notes[one]}
              width={MESSAGE_WIDTH}
              height={messages[one].height}
              alt=""
              loading="lazy"
              decoding="async"
              data-on={one === message || undefined}
              style={{ '--x': messages[one].x, '--y': messages[one].y } as CSSProperties}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function Shown({ src, on }: { src: string; on?: boolean }) {
  return (
    <div className="gt-shown" data-on={on}>
      <Picture src={src} width={SCREEN.width} height={SCREEN.height - SCREEN.nav} />
    </div>
  );
}

/** Every moment at once, standing still: under reduced motion. */
function Stills({ words }: { words: Told }) {
  return (
    <ol className="gt-stills">
      {journey.map(({ name, screen }) => {
        const { title, text, label } = words[name];
        return (
          <li key={name} data-wide={!label || undefined}>
            <strong>{title}</strong>
            <span>{text}</span>
            {label ? <GotradePhone screen={screen} label={label} /> : null}
          </li>
        );
      })}
    </ol>
  );
}
