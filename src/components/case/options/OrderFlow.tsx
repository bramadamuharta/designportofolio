import type { ReactNode } from 'react';
import { useReducedMotion } from 'motion/react';
import stock from '@/assets/case-studies/gotrade-options-trading/app/stock.webp';
import list from '@/assets/case-studies/gotrade-options-trading/app/list.webp';
import order from '@/assets/case-studies/gotrade-options-trading/app/order.webp';
import buy from '@/assets/case-studies/gotrade-options-trading/app/buy.webp';
import bought from '@/assets/case-studies/gotrade-options-trading/app/bought.webp';
import advanced from '@/assets/case-studies/gotrade-options-trading/app/advanced.webp';
import chosen from '@/assets/case-studies/gotrade-options-trading/app/chosen.webp';
import multi from '@/assets/case-studies/gotrade-options-trading/app/multi.webp';
import type from '@/assets/case-studies/gotrade-options-trading/app/type.webp';
import review from '@/assets/case-studies/gotrade-options-trading/app/review.webp';
import sent from '@/assets/case-studies/gotrade-options-trading/app/sent.webp';
import { usePlay } from '../play';
import { Stand } from '../Stand';
import { Handset, Screen } from '../gotrade/Handset';
import {
  fingerAt,
  flows,
  lastOf,
  layersAt,
  screens,
  type FlowBeat,
  type FlowName,
  type FlowScreen,
} from './flows';
import './options.css';

const pictures: Record<FlowScreen, string> = {
  ...{ stock, list, order, buy, bought },
  ...{ advanced, chosen, multi, type, review, sent },
};

type Step = { name: string; text: string };

/**
 * One way through an order, from finding an option to the order being in
 * (Brama, 2026-12-24). It plays by itself while on screen: a finger presses
 * where one would, the next screen comes in, and the step being shown is lit
 * beside it (on a phone it is the only one there). Under reduced motion every
 * step stands still with its own screen.
 */
export function OrderFlow({
  flow,
  name,
  text,
  steps,
  note,
  label,
}: {
  flow: FlowName;
  name: string;
  text: string;
  steps: readonly Step[];
  note?: string;
  /** What is being played, for the button that stops it. */
  label: string;
}) {
  const reduced = useReducedMotion() ?? false;
  const words = (
    <>
      <h4>{name}</h4>
      <p>{text}</p>
    </>
  );
  const aside = note ? <p className="op-aside">{note}</p> : null;
  if (reduced)
    return (
      <section className="op-flow-words">
        {words}
        <ol className="op-still">
          {steps.map((step, i) => (
            <li key={step.name}>
              <Handset
                className="op-phone"
                screen={<Shown beat={lastOf(flows[flow].beats, i)} />}
              />
              <StepWords {...step} />
            </li>
          ))}
        </ol>
        {aside}
      </section>
    );
  return (
    <section className="op-flow" data-flow={flow}>
      <Stand label={label}>
        {(playing) => (
          <Playing flow={flow} playing={playing} steps={steps} words={words} aside={aside} />
        )}
      </Stand>
    </section>
  );
}

function StepWords({ name, text }: Step) {
  return (
    <div>
      <strong>{name}</strong>
      <span>{text}</span>
    </div>
  );
}

function Playing({
  flow,
  playing,
  steps,
  words,
  aside,
}: {
  flow: FlowName;
  playing: boolean;
  steps: readonly Step[];
  words: ReactNode;
  aside: ReactNode;
}) {
  const { beats } = flows[flow];
  const { beat, index, round } = usePlay(flows, flow, playing, false);
  const finger = fingerAt(beats, index);

  return (
    <div className="op-flow-stage">
      <div className="op-flow-words">
        {words}
        <ol className="op-flow-steps">
          {steps.map((step, i) => (
            <li key={step.name} data-now={i === beat.step || undefined}>
              <StepWords {...step} />
            </li>
          ))}
        </ol>
      </div>
      <Handset
        className="op-phone"
        screen={
          <>
            {layersAt(beats, index, round).map((layer) => (
              <div key={layer.key} className="op-screen" data-way={layer.way}>
                <Shown beat={layer.beat} />
              </div>
            ))}
            {playing ? (
              <span
                className="bb-finger op-finger"
                style={{
                  transform: `translate(${finger[0]}px, ${finger[1]}px)`,
                  transitionDelay: beat.tap ? `${Math.max(0, beat.for - 1150)}ms` : '0ms',
                }}
              >
                {beat.tap ? (
                  <i key={`${round}-${index}`} style={{ animationDelay: `${beat.for - 380}ms` }} />
                ) : null}
              </span>
            ) : null}
          </>
        }
      />
      {aside}
    </div>
  );
}

/** A screen, and how far down it one is: what is `fixed` stays while the rest goes by under it. */
function Shown({ beat: { screen, scroll = 0 } }: { beat: FlowBeat }) {
  const { height, fixed, round } = screens[screen];
  const picture = <Screen src={pictures[screen]} height={height} />;
  if (!fixed) return picture;
  return (
    <>
      {picture}
      <div
        className="op-scroller"
        style={{ top: fixed, borderRadius: `${round ?? 0}px ${round ?? 0}px 0 0` }}
      >
        <div style={{ transform: `translateY(${-fixed - scroll}px)` }}>{picture}</div>
      </div>
    </>
  );
}
