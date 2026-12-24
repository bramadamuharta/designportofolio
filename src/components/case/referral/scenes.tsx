import amazon from '@/assets/case-studies/gotrade-referral/app/amazon.webp';
import apple from '@/assets/case-studies/gotrade-referral/app/apple.webp';
import back from '@/assets/case-studies/gotrade-referral/app/back.webp';
import closed from '@/assets/case-studies/gotrade-referral/app/closed.webp';
import coin1 from '@/assets/case-studies/gotrade-referral/app/coin1.webp';
import coin2 from '@/assets/case-studies/gotrade-referral/app/coin2.webp';
import coin3 from '@/assets/case-studies/gotrade-referral/app/coin3.webp';
import coin4 from '@/assets/case-studies/gotrade-referral/app/coin4.webp';
import coin5 from '@/assets/case-studies/gotrade-referral/app/coin5.webp';
import congratulations from '@/assets/case-studies/gotrade-referral/app/congratulations.webp';
import count from '@/assets/case-studies/gotrade-referral/app/count.webp';
import front from '@/assets/case-studies/gotrade-referral/app/front.webp';
import google from '@/assets/case-studies/gotrade-referral/app/google.webp';
import influencer from '@/assets/case-studies/gotrade-referral/app/influencer.webp';
import netflix from '@/assets/case-studies/gotrade-referral/app/netflix.webp';
import note1 from '@/assets/case-studies/gotrade-referral/app/note1.webp';
import note2 from '@/assets/case-studies/gotrade-referral/app/note2.webp';
import note3 from '@/assets/case-studies/gotrade-referral/app/note3.webp';
import open from '@/assets/case-studies/gotrade-referral/app/open.webp';
import question from '@/assets/case-studies/gotrade-referral/app/question.webp';
import referral from '@/assets/case-studies/gotrade-referral/app/referral.webp';
import rewards from '@/assets/case-studies/gotrade-referral/app/rewards.webp';
import spark from '@/assets/case-studies/gotrade-referral/app/spark.webp';
import stack from '@/assets/case-studies/gotrade-referral/app/stack.webp';
import { Screen } from '../gotrade/Handset';
import { origins, sparks, type FilmName } from './films';
import layers from './layers.json';

/**
 * The parts each film moves, as they stand when it is over. They are layers of
 * Brama's own pictures (scripts/gotrade-referral-pictures.mjs), from the one
 * furthest back to the one in front.
 */
const pictures = {
  ...{ netflix, google, amazon, apple, question },
  ...{ back, note1, note2, note3, front, stack },
  ...{ coin1, coin2, coin3, coin4, coin5 },
};
type LayerName = keyof typeof pictures;

function Layers({ names }: { names: readonly LayerName[] }) {
  return names.map((name) => {
    const [left, top, width, height] = layers[name] as [number, number, number, number];
    const [x, y] = origins[name];
    const transformOrigin = `${x - left}px ${y - top}px`;
    return (
      <img
        key={name}
        data-part={name}
        src={pictures[name]}
        width={width}
        height={height}
        alt=""
        loading="lazy"
        style={{ left, top, width, transformOrigin }}
      />
    );
  });
}

function Sparks({ of, part = 'spark' }: { of: keyof typeof sparks; part?: string }) {
  return sparks[of].map(([left, top, width], i) => (
    <img
      key={i}
      data-part={`${part}${i}`}
      src={spark}
      width={width}
      height={width}
      alt=""
      loading="lazy"
      style={{ left, top, width }}
    />
  ));
}

function Arrival() {
  return (
    <>
      <Screen src={referral} />
      <Layers names={['netflix', 'apple', 'amazon', 'google', 'question']} />
      <Sparks of="arrival" />
    </>
  );
}

function Wallet() {
  return (
    <>
      <Screen src={influencer} />
      <Layers names={['coin1', 'coin2', 'coin3', 'back', 'note1', 'note2', 'note3']} />
      <Layers names={['front', 'stack', 'coin5', 'coin4']} />
      <Sparks of="wallet" />
    </>
  );
}

/** The new card, the list it waits in, and what it opens into. */
function Rewards() {
  return (
    <>
      <Screen src={rewards} />
      <div data-part="page" className="rf-page" />
      <img
        data-part="words"
        src={congratulations}
        width={375}
        height={366}
        alt=""
        loading="lazy"
        style={{ left: 0, top: 446, width: 375 }}
      />
      <div data-part="veil" className="rf-page" />
      <div data-part="glow" className="rf-glow" />
      <div data-part="card" className="rf-card">
        <div data-part="turn" className="rf-turn">
          <Face src={closed} glint="glint0" />
          <Face src={open} glint="glint1" />
        </div>
      </div>
      <img
        data-part="count"
        src={count}
        width={209}
        height={41}
        alt=""
        loading="lazy"
        style={{ left: 83, top: 562, width: 209 }}
      />
      <Sparks of="new" part="new" />
      <Sparks of="open" part="open" />
      <span data-part="tap" className="bb-finger rf-tap" />
    </>
  );
}

function Face({ src, glint }: { src: string; glint: string }) {
  return (
    <div className="rf-face">
      <img src={src} width={255} height={340} alt="" loading="lazy" />
      <i data-part={glint} className="rf-glint" />
    </div>
  );
}

export const scenes: Record<FilmName, () => React.ReactNode> = {
  arrival: Arrival,
  rewards: Rewards,
  wallet: Wallet,
};
