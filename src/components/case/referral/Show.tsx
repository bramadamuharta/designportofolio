import type { ReactNode } from 'react';
import details from '@/assets/case-studies/gotrade-referral/app/details.webp';
import history from '@/assets/case-studies/gotrade-referral/app/history.webp';
import invites from '@/assets/case-studies/gotrade-referral/app/invites.webp';
import { Handset, Screen } from '../gotrade/Handset';
import { Stand } from '../Stand';
import { films, type FilmName } from './films';
import { Reel } from './Reel';
import { scenes } from './scenes';
import './referral.css';

const stills = { invites, details, history };
type Still = keyof typeof stills;
type Told = {
  title: string;
  text: string;
  /** What the phone shows, for whoever can't see it. */
  alt: string;
};

/**
 * One of the referral's screens beside what it is for: a film that plays by
 * itself while on screen, with Pause (Brama, 2026-12-24), or a still one.
 */
export function Show({
  title,
  text,
  alt,
  note,
  side = 'right',
  large,
  ...shown
}: Told & {
  note?: string;
  /** Where the phone stands, once there is room beside it. */
  side?: 'left' | 'right';
  large?: boolean;
} & (
    | { film: FilmName; /** What plays, for the button that stops it. */ label: string }
    | { screen: Still }
  )) {
  return (
    <section className="rf-show" data-side={side} data-large={large || undefined}>
      <div className="rf-words">
        <h3>{title}</h3>
        <p>{text}</p>
        {note ? <p className="rf-aside">{note}</p> : null}
      </div>
      {'film' in shown ? (
        <Stand label={shown.label}>
          {(playing) => <Playing name={shown.film} playing={playing} alt={alt} />}
        </Stand>
      ) : (
        <Handset label={alt} screen={<Screen src={stills[shown.screen]} />} />
      )}
    </section>
  );
}

function Playing({ name, playing, alt }: { name: FilmName; playing: boolean; alt: string }) {
  const Scene = scenes[name];
  return (
    <Handset
      label={alt}
      screen={
        <Reel film={films[name]} playing={playing}>
          <Scene />
        </Reel>
      }
    />
  );
}

/** Two still screens side by side at every width, each under what it is for. */
export function TwoScreens({ screens }: { screens: readonly (Told & { screen: Still })[] }) {
  return (
    <div className="rf-pair">
      {screens.map(({ screen, title, text, alt }) => (
        <Captioned key={screen} title={title} text={text}>
          <Handset label={alt} screen={<Screen src={stills[screen]} />} />
        </Captioned>
      ))}
    </div>
  );
}

function Captioned({ title, text, children }: Omit<Told, 'alt'> & { children: ReactNode }) {
  return (
    <section>
      <h4>{title}</h4>
      <p>{text}</p>
      {children}
    </section>
  );
}
