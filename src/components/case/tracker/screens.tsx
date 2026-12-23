import type { CSSProperties } from 'react';
import {
  app,
  children,
  intro,
  month,
  mybb,
  places,
  trips,
  type ChildName,
  type Step,
} from '@/content/school-bus-app';
import { Icon, stepIcons } from './icons';
import { at, Bar, BusInfo, Button, ChildRow, Pic, StateNote } from './parts';
import { pictures } from './pictures';
import { sign } from './sign';
import { camera, homePoint, monthDays, routes, schoolPoint, stepTops, type Beat } from './scenes';

const vars = (values: Record<`--${string}`, string | number>) => values as CSSProperties;

/**
 * The offer at the top of MyBB: two cars and a sign between them. Its words are
 * outlines, in the banner's own face, Montserrat.
 */
function Promo() {
  return (
    <div className="bb-promo">
      <Pic name="promoTaxi" width={117} height={59} />
      <Pic name="promoCar" width={122} height={56} />
      <svg viewBox="0 0 134 96" width="134" height="96" aria-hidden="true">
        <path d="M6 1h122v94H6z" fill="var(--bb-sign)" />
        <path d="M1 49.5 133 47.5v35L1 84.5z" fill="white" />
        <g fill="white">
          <path transform="translate(16 13) scale(.71)" d={sign.first} />
          <path transform="translate(34 31) scale(.73)" d={sign.second} />
          <path d="M31 89.5h72v1.5H31z" opacity=".7" />
        </g>
        <g fill="var(--bb-black)">
          <path transform="translate(25 55) scale(.87)" d={sign.off} />
          <path transform="translate(23 66.500) scale(.87)" d={sign.upTo} />
          <path transform="translate(66 56) scale(.9)" d={sign.much} />
        </g>
      </svg>
      <p>
        {Array.from({ length: 11 }, (_, i) => (
          <i key={i} data-on={i === 3 || undefined} />
        ))}
      </p>
    </div>
  );
}

/** MyBB's own first screen, full of taxis. */
export function MybbScreen() {
  return (
    <div className="bb-page bb-mybb">
      <Promo />
      <div className="bb-card bb-wallet" style={at(16, 193, 382, 55)}>
        <p className="bb-linkaja">
          {mybb.wallet[0]}
          <br />
          {mybb.wallet[1]}
        </p>
        <div>
          <p>{mybb.balance}</p>
          <p className="bb-link bb-tiny">{mybb.change}</p>
        </div>
      </div>
      <div className="bb-services">
        {mybb.services.map((service) => (
          <div key={service.name}>
            <Pic name={service.picture} width={60} height={56} />
            {service.picture === 'tracker' ? <b>{mybb.fresh}</b> : null}
            <p>{service.name}</p>
          </div>
        ))}
      </div>
      <div className="bb-pay" style={at(16, 412, 382, 58)}>
        <svg viewBox="0 0 382 58" width="382" height="58" aria-hidden="true">
          <path d="M112 14h26a13 13 0 0 1 0 26h-26zM204 0h12v58h-12zM228 8h16v42h-16zM286 0h70l26 34v24h-70z" />
          <path d="M222 58c4-20 16-32 38-32h46c16 0 26 12 30 32z" />
          <circle cx="256" cy="46" r="10" />
          <circle cx="286" cy="46" r="10" />
        </svg>
        <Pic name="ezpay" width={42} height={27} />
        <div>
          <p className="bb-link">{mybb.pay.name}</p>
          <p className="bb-tiny">{mybb.pay.text}</p>
        </div>
        <span className="bb-go" data-lit>
          <Icon name="right" size={13} bold />
        </span>
      </div>
      <div className="bb-card bb-points" style={at(16, 492, 382, 57)}>
        <Pic name="coin" width={33} height={33} />
        <div>
          <p>{mybb.points.value}</p>
          <p>{mybb.points.name}</p>
        </div>
        <Pic name="medal" width={28} height={30} />
        <div className="bb-level">
          <p>{mybb.level.name}</p>
          <i />
          <p className="bb-tiny">{mybb.level.text}</p>
        </div>
        <span className="bb-go">
          <Icon name="right" size={13} bold />
        </span>
      </div>
      <p className="bb-again" style={at(16, 600, 382)}>
        {mybb.again}
        <span className="bb-link">
          {mybb.all} <Icon name="right" size={12} bold />
        </span>
      </p>
      <div className="bb-card bb-orders" style={at(16, 644, 382, 138)}>
        {mybb.orders.map((order) => (
          <div key={order.text}>
            <p>
              <i />
              {order.from} <Icon name="arrow" size={14} /> <Icon name="pin" size={16} />
              {order.to}
            </p>
            <p className="bb-tiny">{order.text}</p>
            <Pic
              name={order.picture}
              width={order.picture === 'taxi' ? 43 : 32}
              height={order.picture === 'taxi' ? 22 : 31}
            />
          </div>
        ))}
      </div>
      <p className="bb-again" style={at(16, 806, 382)}>
        {mybb.rate}
      </p>
      <div className="bb-tabs">
        {mybb.tabs.map((tab, i) => (
          <p key={tab} data-on={i === 0 || undefined}>
            <Icon name={['home', 'tag', 'list', 'person'][i]!} size={27} weight={1.2} />
            {tab}
          </p>
        ))}
      </div>
    </div>
  );
}

/** What the tracker is for, in three pages, the first time only. */
export function IntroScreen({ page }: { page: number }) {
  const last = page === intro.pages.length - 1;
  return (
    <div className="bb-page bb-intro">
      <p className="bb-intro-name">{app.name}</p>
      {last ? null : <span className="bb-pill-link">{intro.skip}</span>}
      <div className="bb-progress">
        {intro.pages.map((p, i) => (
          <i key={p.picture} data-state={i < page ? 'read' : i === page ? 'now' : undefined} />
        ))}
      </div>
      {intro.pages.map((p, i) => (
        <div key={p.picture} className="bb-intro-page" data-now={i === page || undefined}>
          <Pic name={p.picture} width={240} height={122} />
          <p>
            {p.lines[0]}
            <br />
            {p.lines[1]}
          </p>
        </div>
      ))}
      <div className="bb-intro-open" data-on={last || undefined}>
        <Button>{intro.open}</Button>
      </div>
    </div>
  );
}

/** Every child on the service, their status first. */
export function ChildrenScreen() {
  return (
    <div className="bb-page">
      <Bar title={app.name} blue>
        <Icon name="calendarFull" size={29} />
      </Bar>
      {(Object.keys(children) as ChildName[]).map((key, i) => {
        const child = children[key];
        return (
          <div key={key} className="bb-card bb-child" style={at(16, 124 + i * 184, 382, 164)}>
            <p className="bb-status">
              <b data-tone={child.tone}>{child.status}</b>
              {child.note ? <span>{child.note}</span> : null}
            </p>
            <p className="bb-name">{child.name}</p>
            <Icon name="schoolLine" size={21} weight={1.5} />
            <p className="bb-school">
              <span>{child.school}</span>
              {child.class}
            </p>
            <p className="bb-link">{app.seeDetail}</p>
            <Pic name={child.face} width={80} height={80} />
          </div>
        );
      })}
    </div>
  );
}

function BusFromAbove() {
  return (
    <svg viewBox="0 0 52 28" width="52" height="28" aria-hidden="true">
      <rect x="4" y="5" width="46" height="21" rx="4" fill="var(--bb-black)" opacity=".22" />
      <rect x="2" y="2" width="46" height="21" rx="4" fill="var(--bb-bus-side)" />
      <rect x="2" y="2" width="46" height="18" rx="4" fill="var(--bb-bus)" />
      <path d="M6 2h26v17H6a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4z" fill="var(--bb-bus-roof)" />
      <path d="M7 5h20M7 16h20" stroke="var(--bb-bus)" strokeWidth="1.2" strokeLinecap="round" />
      <path
        d="M40.5 3H44a3.5 3.5 0 0 1 3.5 3.5v9A3.5 3.5 0 0 1 44 19h-3.5q2-8 0-16z"
        fill="var(--bb-black)"
      />
    </svg>
  );
}

/** The live map. Everything on it moves together, as one step gives way to the next. */
function LiveMap({ map, gone }: { map: NonNullable<Beat['map']>; gone?: boolean }) {
  const view = camera(map.look);
  // Waiting at a place, or on the way to the pick-up, it is a ring; a trip's end is a green pin.
  const ring = map.route === 'pickup' ? homePoint : map.waits ? schoolPoint : null;
  const end = map.route === 'toSchool' ? schoolPoint : homePoint;
  return (
    <div
      className="bb-map"
      data-gone={gone || undefined}
      style={{
        ...vars({ '--upright': 1 / view.zoom }),
        transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})`,
      }}
    >
      <img src={pictures.map} width={1200} height={800} alt="" loading="lazy" decoding="async" />
      {places.map((place) => (
        <p key={place.name} style={at(place.x, place.y)}>
          {place.name}
        </p>
      ))}
      <svg viewBox="0 0 1200 800" width={1200} height={800} aria-hidden="true">
        <defs>
          <linearGradient
            id={`bb-way-${map.route}`}
            gradientUnits="userSpaceOnUse"
            x1={map.route === 'toHome' ? schoolPoint.x : homePoint.x}
            x2={map.route === 'toHome' ? homePoint.x : schoolPoint.x}
            y1="0"
            y2="0"
          >
            <stop offset=".25" stopColor="var(--bb-blue)" />
            <stop offset="1" stopColor="var(--bb-pin)" />
          </linearGradient>
        </defs>
        <path
          d={routes[map.route]}
          pathLength={1}
          strokeDasharray="1 2"
          stroke={map.route === 'pickup' ? 'var(--bb-blue)' : `url(#bb-way-${map.route})`}
          style={{ strokeDashoffset: -map.at, opacity: map.waits ? 0 : undefined }}
        />
      </svg>
      <span
        className="bb-goal"
        data-off={ring ? undefined : true}
        data-behind={map.waits || undefined}
        style={at(
          (ring ?? schoolPoint).x + (map.waits ? 19 : 0),
          (ring ?? schoolPoint).y + (map.waits ? 9 : 0),
        )}
      >
        <i />
      </span>
      <span
        className="bb-bus"
        style={{ offsetPath: `path("${routes[map.route]}")`, offsetDistance: `${map.at * 100}%` }}
      >
        <BusFromAbove />
      </span>
      <span className="bb-goal" data-off={ring ? true : undefined} style={at(end.x, end.y)}>
        <Icon name="pin" size={30} />
      </span>
    </div>
  );
}

/** The small tick on a step that is over. */
const Done = () => (
  <i className="bb-done">
    <Icon name="check" size={8} bold />
  </i>
);

/** The steps of a trip: the one happening now in bold, the next above it, those done under it. */
function Steps({ steps, current, short }: { steps: Step[]; current: number; short?: boolean }) {
  const card = !short && Boolean(steps[current]?.place);
  const tops = stepTops(steps.length, current, card);
  return (
    <div className="bb-steps">
      {steps.map((step, i) => {
        const place = i === current && card ? step.place : undefined;
        return (
          <div
            key={step.text}
            className="bb-step"
            data-state={i === current ? 'now' : i < current ? 'done' : 'next'}
            style={{
              transform: `translateY(${tops[i]}px)`,
              opacity: i > current + 1 ? 0 : undefined,
              ...vars({ '--up': `${i === current - 1 && card ? 124 : 15}px` }),
            }}
          >
            <Icon name={stepIcons[step.icon][i === current ? 0 : 1]} size={22} weight={1.3} />
            {i < current ? <Done /> : null}
            <p>{step.text}</p>
            {i <= current && step.time ? <time>{step.time}</time> : null}
            {place ? (
              <div className="bb-place">
                <b>{place.name}</b>
                <p>{place.address}</p>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

/** The trip as it happens: the live map, and under it what that means for the child. */
export function TripScreen({ beat }: { beat: Beat }) {
  const { trip, map, child = 'christian' } = beat;
  if (!trip || !map) return null;
  const steps: Step[] = trips[trip.name];
  return (
    <div className="bb-page bb-trip" data-arrived={trip.arrived || undefined}>
      <LiveMap map={map} gone={trip.arrived} />
      <div className="bb-tools">
        <span className="bb-tool bb-see" data-gone={trip.arrived || beat.noCamera || undefined}>
          <Icon name="camera" size={27} weight={1.6} /> {app.camera}
        </span>
        <span className="bb-tool">
          <Icon name="calendar" size={27} weight={1.6} /> {app.calendar}
        </span>
      </div>
      <div className="bb-sheet">
        <span className="bb-tool bb-square" data-side="left">
          <Icon name="back" />
        </span>
        <span className="bb-tool bb-square" data-side="right">
          <Icon name="target" size={25} />
        </span>
        <p className="bb-promise">
          <Icon name="shield" size={20} weight={1.4} /> {app.steps}{' '}
          <Icon name="right" size={13} bold />
        </p>
        <div className="bb-sheet-body">
          <p className="bb-swipe">
            <Icon name="up" size={14} />
            {app.swipe}
          </p>
          <div className="bb-now">
            <Steps steps={steps} current={trip.step} />
          </div>
          <div className="bb-over">
            <StateNote state={trip.name === 'toSchool' ? 'school' : 'home'} />
          </div>
        </div>
      </div>
      <div className="bb-foot">
        <div className="bb-foot-bus">
          <BusInfo>
            {beat.skipped ? (
              <span className="bb-skip" data-skipped>
                <i>
                  <Icon name="close" size={11} bold />
                </i>
                {app.skipped}
              </span>
            ) : (
              <span className="bb-skip">{app.skip}</span>
            )}
          </BusInfo>
        </div>
        <ChildRow child={child} />
      </div>
    </div>
  );
}

/** Inside the bus, while it collects the others. */
export function CameraScreen() {
  return (
    <div className="bb-page bb-camera">
      <Pic name="onboard" width={414} height={690} />
      <div className="bb-camera-sheet">
        <Steps steps={trips.toSchool} current={2} short />
        <Button quiet>{app.close}</Button>
      </div>
    </div>
  );
}

/** A child whose bus is not on the road: arrived, or no trip at all. */
export function StateScreen({ child }: { child: ChildName }) {
  return (
    <div className="bb-page bb-still">
      <Bar title={app.detail} />
      <StateNote state={child === 'intan' ? 'idle' : 'school'} />
      <div className="bb-foot">
        <ChildRow child={child} />
      </div>
    </div>
  );
}

/** The whole trip afterwards, every step with its time. */
export function DetailScreen() {
  const steps: Step[] = [...trips.toSchool].reverse();
  return (
    <div className="bb-page bb-detail">
      <Bar title={app.detail} />
      <p className="bb-date">
        <Icon name="calendarFull" size={29} /> {app.today} <b>{app.toSchool}</b>
      </p>
      <BusInfo />
      <p className="bb-length">
        <b>{app.arrivedLabel}</b> {app.tripLength}
      </p>
      <div className="bb-history">
        {steps.map((step, i) => (
          <div key={step.text} data-first={i === 0 || undefined}>
            <Icon name={stepIcons[step.icon][1]} size={22} weight={1.3} />
            <Done />
            <p>{step.text}</p>
            {step.time ? <time>{step.time}</time> : null}
            {i === 0 && step.place ? (
              <div className="bb-place">
                <b>{step.place.name}</b>
                <p>{step.place.address}</p>
              </div>
            ) : null}
          </div>
        ))}
      </div>
      <div className="bb-help">
        <Pic name="help" width={56} height={56} />
        <div>
          <p className="bb-name">{app.help.title}</p>
          <p className="bb-soft">{app.help.text}</p>
        </div>
        <Icon name="right" size={16} bold />
      </div>
    </div>
  );
}

/** Several days at once, picked in one go. */
export function CalendarScreen({ picked = [], gone = [] }: Pick<Beat, 'picked' | 'gone'>) {
  const said = (day: number, cell: number) => {
    if (gone.includes(day)) return month.skip;
    if (cell % 7 === 0) return month.noTrip;
    return month.past[day] ?? '-';
  };
  return (
    <div className="bb-page bb-calendar">
      <Bar title={app.calendar}>
        <span className="bb-ask">
          <Icon name="help" size={22} /> {month.help}
        </span>
      </Bar>
      <div className="bb-notice">
        <Icon name="info" size={34} weight={2.2} />
        <p>{gone.length ? month.cancel : month.choose}</p>
        <Icon name="close" size={18} />
        <span data-second={gone.length ? true : undefined}>
          <i />
          <i />
        </span>
      </div>
      <p className="bb-month">
        <Icon name="left" size={15} /> {month.title} <Icon name="right" size={15} />
      </p>
      <div className="bb-days">
        {month.days.map((day) => (
          <span key={day}>{day}</span>
        ))}
        {monthDays(2023, 2).map((day, cell) =>
          day === null ? (
            <i key={`before-${cell}`} />
          ) : (
            <p
              key={day}
              data-past={day < month.today || undefined}
              data-today={day === month.today || undefined}
              data-picked={picked.includes(day) || undefined}
              data-gone={gone.includes(day) || undefined}
            >
              <b>{day}</b>
              <small data-said={said(day, cell).replace('*', '').toLowerCase()}>
                {said(day, cell)}
              </small>
            </p>
          ),
        )}
      </div>
      <div className="bb-submit" data-off={picked.length ? undefined : true}>
        <Button>{app.submit}</Button>
      </div>
    </div>
  );
}

/** The sheets that come up over a screen, which darkens behind them. */
export function SheetBody({ beat }: { beat: Beat }) {
  if (beat.sheet === 'welcome') {
    const { title, text, strong, end, skip, learn } = mybb.welcome;
    return (
      <div className="bb-modal" style={{ height: 380 }}>
        <Pic name="welcome" width={240} height={122} />
        <p className="bb-state-title">{title}</p>
        <p className="bb-state-text">
          {text} <b>{strong}</b> {end}
        </p>
        <div className="bb-pair">
          <Button quiet>{skip}</Button>
          <Button>{learn}</Button>
        </div>
      </div>
    );
  }
  if (beat.sheet === 'confirm') {
    return (
      <div className="bb-modal" style={{ height: 360 }}>
        <Pic name="confirm" width={240} height={122} />
        <p className="bb-state-title">{app.submit}</p>
        <p className="bb-state-text">{month.confirm}</p>
        <div className="bb-pair">
          <Button quiet>{month.again}</Button>
          <Button>{app.submit}</Button>
        </div>
      </div>
    );
  }
  const child = children[beat.child ?? 'christian'];
  return (
    <div className="bb-modal bb-skip-sheet" style={{ height: 486 }}>
      <span className="bb-tool bb-square" data-side="right">
        <Icon name="close" />
      </span>
      <p className="bb-sheet-title">{app.skip}</p>
      <Pic name={child.face} width={64} height={64} />
      <p className="bb-name">{child.name}</p>
      <p className="bb-soft">
        <Icon name="cap" size={22} /> {child.class} • {child.school}
      </p>
      <p className="bb-date">
        <Icon name="calendarFull" size={29} /> {app.today} <b>{app.toSchool}</b>
      </p>
      <p className="bb-tick" data-on={beat.alsoHome || undefined}>
        <i>
          <Icon name="check" size={14} bold />
        </i>
        {app.alsoHome}
      </p>
      <Button>{app.submit}</Button>
    </div>
  );
}
