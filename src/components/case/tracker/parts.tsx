import type { ReactNode } from 'react';
import { app, children, states, type ChildName } from '@/content/school-bus-app';
import { Icon } from './icons';
import { pictures, type PictureName } from './pictures';

/** A picture of the app at its size in the app's points. */
export function Pic({
  name,
  width,
  height,
  className,
}: {
  name: PictureName;
  width: number;
  height: number;
  className?: string;
}) {
  return (
    <img
      src={pictures[name]}
      width={width}
      height={height}
      alt=""
      loading="lazy"
      decoding="async"
      className={className}
    />
  );
}

/** Where something stands on the screen, in points. */
export const at = (left: number, top: number, width?: number, height?: number) => ({
  left,
  top,
  width,
  height,
});

export function Button({ children: label, quiet }: { children: ReactNode; quiet?: boolean }) {
  return (
    <div className="bb-button" data-quiet={quiet || undefined}>
      {label}
    </div>
  );
}

/** The plain bar at the top of a full page. */
export function Bar({
  title,
  blue,
  children: end,
}: {
  title: string;
  blue?: boolean;
  children?: ReactNode;
}) {
  return (
    <div className="bb-bar" data-blue={blue || undefined}>
      <Icon name="back" size={22} />
      <p>{title}</p>
      {end}
    </div>
  );
}

/** The phone's own line at the top; it belongs to a screen and slides with it. */
export function StatusBar({ clock, light }: { clock: string; light: boolean }) {
  return (
    <div className="bb-top" data-light={light || undefined}>
      <b>{clock}</b>
      <svg viewBox="0 0 67 12" width="67" height="12" aria-hidden="true">
        <rect x="0" y="7.7" width="3" height="4" rx=".8" />
        <rect x="4.7" y="5.5" width="3" height="6.2" rx=".8" />
        <rect x="9.4" y="3" width="3" height="8.7" rx=".8" />
        <rect x="14.1" y=".4" width="3" height="11.3" rx=".8" />
        <path d="M30.3 2.5c2.2 0 4.2.8 5.7 2.3l1.1-1.2a9.7 9.7 0 0 0-13.6 0l1.1 1.2a8.2 8.2 0 0 1 5.7-2.3zm0 3.7c1.2 0 2.3.5 3.1 1.2l1.2-1.2a6.1 6.1 0 0 0-8.6 0l1.2 1.2a4.5 4.5 0 0 1 3.1-1.2zm1.8 2.6-1.8 1.9-1.8-1.9a2.6 2.6 0 0 1 3.6 0z" />
        <rect
          x="43.5"
          y=".9"
          width="20.5"
          height="10.2"
          rx="2.9"
          fill="none"
          stroke="currentColor"
          strokeOpacity=".4"
        />
        <rect x="45" y="2.4" width="17.5" height="7.2" rx="1.6" />
        <path d="M65.2 4.2v3.6c.7-.3 1.2-1 1.2-1.8s-.5-1.5-1.2-1.8z" opacity=".45" />
      </svg>
    </div>
  );
}

/** The notch of the phone in the recordings, an iPhone 11. */
export function Notch() {
  return (
    <svg className="bb-notch" viewBox="0 0 246 34" width="246" height="34" aria-hidden="true">
      <path d="M0 0h246c-5 0-8 3-8 8v4c0 13-9 22-22 22H30C17 34 8 25 8 12V8c0-5-3-8-8-8z" />
      <rect x="97" y="8" width="52" height="6" rx="3" />
      <circle cx="171" cy="11" r="5.5" />
      <circle cx="171" cy="11" r="2.2" />
    </svg>
  );
}

/** The driver's face over the bus. */
export function Crew() {
  return (
    <div className="bb-crew">
      <Pic name="van" width={73} height={43} />
      <Pic name="driverFace" width={48} height={48} />
    </div>
  );
}

/** Which bus, who drives it. */
export function BusInfo({ children: end }: { children?: ReactNode }) {
  return (
    <div className="bb-bus-info">
      <Crew />
      <div>
        <p className="bb-soft">{app.service}</p>
        <p className="bb-plate">
          {app.plate} <Icon name="info" size={21} />
        </p>
      </div>
      <div className="bb-end">{end}</div>
      <i />
      <p className="bb-chip">
        <Icon name="shield" size={19} />
        {app.vaccinated}
      </p>
      <p className="bb-driver">{app.driver}</p>
    </div>
  );
}

/** Whose trip is on the screen, and the way to another child's. */
export function ChildRow({ child }: { child: ChildName }) {
  const { name, school, class: grade, face } = children[child];
  return (
    <div className="bb-child-row">
      <Pic name={face} width={30} height={30} />
      <div>
        <p className="bb-name">{name}</p>
        <p className="bb-small">
          {grade} • {school}
        </p>
      </div>
      <span className="bb-link">{app.switchChild}</span>
    </div>
  );
}

/** One picture, one sentence: how the trip stands. */
export function StateNote({ state }: { state: keyof typeof states }) {
  const picture = ({ school: 'arrivedSchool', home: 'arrivedHome', idle: 'noTrip' } as const)[
    state
  ];
  return (
    <div className="bb-state">
      <Pic name={picture} width={240} height={122} />
      <p className="bb-state-title">{states[state].title}</p>
      <p className="bb-state-text">{states[state].text}</p>
      {state === 'idle' ? null : <Button>{app.seeTrip}</Button>}
    </div>
  );
}
