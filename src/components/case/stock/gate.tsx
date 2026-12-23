import { AnimatePresence, motion } from 'motion/react';
import { app, queue } from '@/content/goldenbird-app';
import logo from '@/assets/case-studies/goldenbird-stock-management/app/logo.svg';
import station from '@/assets/case-studies/goldenbird-stock-management/app/gate.svg';
import thumb from '@/assets/case-studies/goldenbird-stock-management/app/thumb.svg';
import { at } from '../tracker/parts';
import { Icon, type IconName } from './icons';
import { Art, Face } from './parts';
import { qr } from './qr';
import type { TabletBeat } from './scenes';

function Code() {
  return (
    <svg viewBox="0 0 37 37" shapeRendering="crispEdges" aria-hidden="true">
      <path d={qr} fill="currentColor" />
    </svg>
  );
}

const words = app.driver;
const first = queue[0]!;

function Order() {
  return (
    <>
      <p className="gd-title">{words.order}</p>
      <span className="gd-history">
        <Icon name="history" size={20} />
      </span>
      <div className="gd-tabs">
        {words.tabs.map((tab, i) => (
          <b key={tab} data-on={i === 0 || undefined}>
            {tab}
          </b>
        ))}
      </div>
      {words.orders.map((number, i) => (
        <div
          key={number}
          className="gd-order"
          data-late={i === 0 || undefined}
          style={{ top: 162 + i * 206 }}
        >
          <Art src={logo} width={30} height={23} />
          <b>{number}</b>
          <small>{words.when}</small>
          <small>{words.pickup}</small>
          <p>{words.address}</p>
        </div>
      ))}
      <div className="gd-nav">
        {(['note', 'scan', 'history', 'user'] as const).map((icon, i) => (
          <span key={icon} data-on={i === 0 || undefined}>
            <Icon name={icon} size={22} />
            <small>{words.nav[i]}</small>
          </span>
        ))}
      </div>
    </>
  );
}

function Scan({ code }: { code?: boolean }) {
  return (
    <>
      <Art src={station} width={360} height={563} />
      <div className="gd-finder">
        <svg viewBox="0 0 276 276" width="276" height="276">
          <path d="M3 34V3h31M242 3h31v31M273 242v31h-31M34 273H3v-31" />
        </svg>
      </div>
      <AnimatePresence>
        {code ? (
          <motion.div
            key="code"
            className="gd-code"
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
          >
            <Code />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

function Form({ km, down }: { km?: string; down?: boolean }) {
  return (
    <>
      <div className="gd-form" data-down={down || undefined}>
        <div className="gd-who">
          <Face size={56} />
          <p>
            <b>{first.name}</b>
            <span>
              {first.plate} • <b>{first.car}</b>
            </span>
          </p>
        </div>
        {words.facts.map(([icon, label, value]) => (
          <div key={label} className="gd-fact">
            <Icon name={icon as IconName} size={22} />
            <p>
              <small>{label}</small>
              <b>{value}</b>
            </p>
          </div>
        ))}
        <div className="gd-km">
          <p>{words.ask}</p>
          <b>{words.last}</b>
          <div>
            <span data-typing={km ? undefined : true}>{km}</span>
            <span>{words.unit}</span>
          </div>
        </div>
      </div>
      <div className="gd-foot" data-up={down || undefined}>
        <span>{words.cancel}</span>
        <span data-gold>{words.ok}</span>
      </div>
    </>
  );
}

/** The driver's own phone, playing inside the screen at the gate as in the recording. */
function DriverPhone({ driver }: { driver: NonNullable<TabletBeat['driver']> }) {
  const bar = { scan: words.scan, form: words.enter }[driver.view as string];
  return (
    <div className="gd-phone" style={at(1032, 224)}>
      <div className="gd-screen">
        <AnimatePresence initial={false}>
          <motion.div
            key={driver.view}
            className="gd-page"
            data-down={driver.down || undefined}
            data-gold={driver.view === 'start' || driver.view === 'order' || undefined}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0.99 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
          >
            {driver.view === 'start' ? (
              <div className="gd-start">
                <Art src={logo} width={92} height={71} />
                <b>{words.name}</b>
                <i />
              </div>
            ) : driver.view === 'order' ? (
              <Order />
            ) : driver.view === 'scan' ? (
              <Scan code={driver.code} />
            ) : driver.view === 'form' ? (
              <Form km={driver.km} down={driver.down} />
            ) : (
              <div className="gd-done">
                <b>{words.done}</b>
                <span className="gd-thumb">
                  <Art src={thumb} width={232} height={124} />
                </span>
                <p>{words.wait}</p>
              </div>
            )}
            {bar ? (
              <div className="gd-bar">
                <Icon name="back" size={20} />
                <b>{bar}</b>
                {driver.view === 'scan' ? <Icon name="flash" size={20} /> : null}
              </div>
            ) : null}
            <span className="gd-top">
              <svg viewBox="0 0 44 11" width="44" height="11">
                <path d="M0 2.5C3.5-.5 8.5-.5 12 2.5l-6 7zM17 10h10V0zM33 1.5h2V0h3v1.5h2V11h-7z" />
              </svg>
            </span>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/** The screen at PDCT's entrance: a code to scan, and how. */
export function GateScreen({ beat }: { beat: TabletBeat }) {
  const { gate } = app;
  return (
    <div className="gb-gate">
      <div className="gb-gate-code">
        <p className="gb-gate-title">{gate.title}</p>
        <p className="gb-gate-date">{gate.date}</p>
        <div className="gb-qr">
          <Code />
        </div>
        <p className="gb-gate-place">
          <svg viewBox="0 0 24 28" width="24" height="28" aria-hidden="true">
            <path d="M12 0c7 0 12 5 12 12 0 8-12 16-12 16S0 20 0 12C0 5 5 0 12 0zm0 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z" />
          </svg>
          {gate.airport}
        </p>
        <p className="gb-gate-scan">{gate.scan}</p>
      </div>
      <svg className="gb-waves" viewBox="0 0 602 956" width="602" height="956" aria-hidden="true">
        <path d="M0 0h602v126c-60 34-110 62-190 58-100-6-160-24-240 14C104 230 70 262 0 262z" />
        <path d="M602 510v446H0V632c90-46 180-30 270-12 110 20 140-40 190-80 40-30 90-38 142-30z" />
      </svg>
      <p className="gb-gate-easy">{gate.easy}</p>
      <div className="gb-gate-steps">
        <b>{gate.follow}</b>
        <ol>
          {gate.steps.map((step) => (
            <li key={step[0]}>
              {step[0]}
              {step[1] ? <b>{step[1]}</b> : null}
              {step[2]}
            </li>
          ))}
        </ol>
      </div>
      {beat.driver ? <DriverPhone driver={beat.driver} /> : null}
    </div>
  );
}
