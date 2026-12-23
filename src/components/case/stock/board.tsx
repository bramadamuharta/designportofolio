import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { app, batch, cars, pdct, queue, trips, type Driver } from '@/content/goldenbird-app';
import car from '@/assets/case-studies/goldenbird-stock-management/app/car.svg';
import logo from '@/assets/case-studies/goldenbird-stock-management/app/logo.svg';
import staff from '@/assets/case-studies/goldenbird-stock-management/app/face-staff.svg';
import tiles from '@/assets/case-studies/goldenbird-stock-management/app/tiles.svg';
import tilesRight from '@/assets/case-studies/goldenbird-stock-management/app/tiles-right.svg';
import { at } from '../tracker/parts';
import { Icon, type IconName } from './icons';
import { Art, Face, order, Select, TypeList } from './parts';
import { countOf, leftOf, lineAt, pdctAt, SEND, SURE, type TabletBeat } from './scenes';

const fade = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.3, ease: 'easeInOut' },
} as const;

/** Everything round the page: the menu on the left, the place and the account on top. */
function Shell({
  moving,
  title,
  children,
}: {
  moving?: boolean;
  title: string;
  children: ReactNode;
}) {
  const { menu } = app;
  const links = [menu.queue, menu.asked, menu.moving];
  const tops = moving ? [282, 340, 398] : [287, 349, 407];
  return (
    <div className="gb-board">
      <div className="gb-menu">
        <span style={at(97, 44)}>
          <Art src={car} width={82} height={56} />
        </span>
        <b style={at(0, 112, 276)}>{app.stock}</b>
        <i style={at(24, 166, 232)} />
        <span className="gb-menu-home" style={at(34, 210)}>
          <Icon name="home" size={27} thick={1.5} />
        </span>
        <p style={at(76, 213)}>{menu.group}</p>
        <span style={at(226, 214)}>
          <Icon name="up" size={17} />
        </span>
        {links.map((link, i) => (
          <p
            key={link}
            className="gb-menu-link"
            data-on={i === (moving ? 2 : 0) || undefined}
            style={at(61, tops[i]! - 22)}
          >
            {link}
            {i === 1 ? <em>{app.requests}</em> : null}
          </p>
        ))}
        <span style={at(158, 880)}>
          <Art src={tiles} width={114} height={76} />
        </span>
      </div>
      <span className="gb-fold" style={at(262, 187)}>
        <Icon name="left" size={13} thick={2.6} />
      </span>
      <span style={at(1269, 842)}>
        <Art src={tilesRight} width={171} height={114} />
      </span>
      <p className="gb-title" style={at(312, 34)}>
        {title}
      </p>
      <p className="gb-pill gb-site" style={at(902, 27, 360, 48)}>
        <Icon name="screen" size={23} />
        {app.site}
        <Icon name="down" size={17} />
      </p>
      <p className="gb-pill gb-grid" style={at(1276, 27, 50, 48)}>
        {Array.from({ length: 9 }, (_, i) => (
          <i key={i} />
        ))}
      </p>
      <p className="gb-pill gb-me" style={at(1340, 27, 86, 48)}>
        <Art src={staff} width={38} height={38} />
        <Icon name="down" size={17} />
      </p>
      <div className="gb-panel">
        <p className="gb-pool">
          <Art src={logo} width={34} height={26} />
          {app.pool}
        </p>
        {children}
      </div>
    </div>
  );
}

function Field({
  icon,
  label,
  left,
  top,
  width,
  open,
}: {
  icon: IconName;
  label: string;
  left: number;
  top: number;
  width: number;
  open?: boolean;
}) {
  return (
    <p className="gb-field" style={at(left, top, width, 40)}>
      <Icon name={icon} size={19} />
      {label}
      {open ? <Icon name="down" size={16} /> : null}
    </p>
  );
}

function Who({ driver, short, tag }: { driver: Driver; short?: boolean; tag?: boolean }) {
  return (
    <>
      <Face size={short ? 36 : 40} out={driver.status === 'Timeout'} />
      <div>
        <p className="gb-name">
          <span>{driver.name}</span>
          {tag && driver.order ? <em>{order}</em> : null}
        </p>
        <p className="gb-nip">
          <span>NIP: {driver.nip}</span>
          {short ? null : (
            <>
              <span>•</span>
              <Icon name="mobile" size={12} />
              <b>{driver.phone}</b>
            </>
          )}
        </p>
      </div>
    </>
  );
}

/** The queue at PDCT: who is standing by, in the order they came in. */
export function QueueScreen({ beat }: { beat: TabletBeat }) {
  const words = app.queue;
  const stock = pdctAt(beat);
  const rows = beat.sent ? queue.filter((d) => !d.goes) : queue.slice(0, 11);
  return (
    <Shell title={words.title}>
      <Field icon="search" label={app.search} left={24} top={79} width={250} />
      <Field icon="filter" label={words.filter} left={290} top={79} width={204} open />
      <p className="gb-match" style={at(510, 79, 172, 40)}>
        <i />
        {words.match}
      </p>
      <p className="gb-gold" data-line style={at(750, 79, 170, 40)}>
        <Icon name="enter" size={24} />
        {words.enter}
      </p>
      <p className="gb-gold" style={at(936, 79, 156, 40)}>
        <Icon name="leave" size={24} />
        {words.send}
      </p>
      <div className="gb-chips">
        <p data-on>
          {words.all} <b>{countOf(stock)}</b>
        </p>
        {cars.map((type) => (
          <p key={type}>
            {words.short[type]} <b>{stock[type]}</b>
          </p>
        ))}
      </div>
      <div className="gb-table gb-queue" data-top="queue">
        <div className="gb-head">
          {words.head.map((h) => (
            <b key={h}>{h}</b>
          ))}
        </div>
        <AnimatePresence initial={false}>
          <motion.div key={String(beat.sent ?? false)} className="gb-rows" {...fade}>
            {rows.map((driver, i) => (
              <div
                key={driver.plate}
                className="gb-row"
                data-out={driver.status === 'Timeout' || undefined}
              >
                <span>{i + 1}.</span>
                <span>
                  <em className="gb-status" data-status={driver.status}>
                    {driver.status}
                  </em>
                </span>
                <span>{driver.plate}</span>
                <span className="gb-who">
                  <Who driver={driver} tag />
                </span>
                <span>{driver.car}</span>
                <span>{driver.since}</span>
                <span className="gb-do">
                  <i>
                    <Icon name="eye" size={17} />
                  </i>
                  <i data-grey>
                    <Icon name="more" size={17} />
                  </i>
                </span>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
      <i className="gb-bar" style={at(1111, 178)} />
    </Shell>
  );
}

/** Every car on the move, inside the airport or out of it. */
export function MovingScreen({ beat }: { beat: TabletBeat }) {
  const words = app.moving;
  const icons = ['car', 'pin', 'target'] as const;
  return (
    <Shell moving title={words.title}>
      <div className="gb-tabs" data-second={beat.outside || undefined}>
        {words.tabs.map((tab, i) => (
          <b key={tab} data-on={i === (beat.outside ? 1 : 0) || undefined}>
            {tab}
          </b>
        ))}
        <i />
      </div>
      <Field icon="search" label={app.search} left={24} top={159} width={250} />
      {words.filters.map((label, i) => (
        <Field
          key={label}
          icon={icons[i]!}
          label={label}
          left={290 + i * 235}
          top={159}
          width={217}
          open
        />
      ))}
      <div className="gb-table gb-moving" data-top="moving">
        <div className="gb-head">
          {words.head.map((h) => (
            <b key={h}>{h}</b>
          ))}
        </div>
        <AnimatePresence initial={false}>
          <motion.div key={String(beat.outside ?? false)} className="gb-rows" {...fade}>
            {trips[beat.outside ? 'outside' : 'inside'].map(({ driver, left, from, to }, i) => (
              <div key={driver.plate} className="gb-row">
                <span>{i + 1}.</span>
                <span className="gb-who">
                  <Who driver={{ ...driver, status: 'Standby' }} />
                </span>
                <span>{driver.plate}</span>
                <span>{driver.car}</span>
                <span>{left}</span>
                <span>{from}</span>
                <span>{to}</span>
                <span>{words.state}</span>
                <span className="gb-do">
                  <i>
                    <Icon name="eye" size={17} />
                  </i>
                </span>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
      <i className="gb-bar" style={at(1106, 176)} />
    </Shell>
  );
}

/** "Kirim armada": the types, how many of each, and where to. */
function SendDialog({ beat }: { beat: TabletBeat }) {
  const words = app.send;
  const lines = beat.lines ?? [];
  const box = lines.length > 1 ? SEND.two : SEND.one;
  const list = typeof beat.open === 'number' ? beat.open : null;
  return (
    <div className="gb-dialog" style={at(SEND.left, box.top, 700, box.height)}>
      <b className="gb-dialog-title">{words.title}</b>
      <i className="gb-line" style={at(0, 54, 700)} />
      {lines.map((line, i) => (
        <div
          key={i}
          className="gb-send-line"
          style={{ top: lineAt(i, lines.length) - box.top - 28 }}
        >
          <Select ask={words.pick} label={words.type} value={line.car} open={list === i} />
          <p>
            {words.count}
            {line.car ? ` (${leftOf(pdct, line)})` : ''}
          </p>
          <span className="gb-count" data-ready={line.car ? true : undefined}>
            <i data-less>
              <Icon name="minus" size={20} thick={2.4} />
            </i>
            <b>{line.count}</b>
            <i>
              <Icon name="plus" size={20} thick={2.4} />
            </i>
          </span>
          <span className="gb-bin" data-ready={line.car ? true : undefined}>
            <Icon name="bin" size={24} />
          </span>
          {list === i ? (
            <TypeList
              head={[words.type, words.left]}
              order={cars}
              stock={pdct}
              lit={batch[i]?.car}
            />
          ) : null}
        </div>
      ))}
      <b
        className="gb-link"
        style={{ left: 36, bottom: box.height - (lines.length > 1 ? 276 : 184) }}
      >
        {words.more}
      </b>
      <i className="gb-line" style={at(8, box.height - 214, 684)} />
      <b className="gb-dialog-sub" style={{ bottom: 178 }}>
        {words.to}
      </b>
      <div className="gb-send-to" style={{ bottom: 110 }}>
        <Select
          ask={words.pickPlace}
          label={words.place}
          value={beat.chosen ? words.target : null}
          open={beat.open === 'to'}
        />
        {beat.open === 'to' ? (
          <div className="gb-list">
            {words.places.map((place) => (
              <p key={place} data-lit={place === words.target || undefined}>
                {place}
              </p>
            ))}
          </div>
        ) : null}
      </div>
      <b className="gb-link gb-no">{words.cancel}</b>
      <p className="gb-gold gb-yes" data-off={beat.chosen ? undefined : true}>
        {words.ok}
      </p>
    </div>
  );
}

/** The last check: which drivers go, any of whom PDCT can swap. */
function SureDialog({ beat }: { beat: TabletBeat }) {
  const words = app.send;
  return (
    <div className="gb-dialog" style={at(SEND.left, SURE.top, 700, SURE.height)}>
      <b className="gb-dialog-title">{words.sure}</b>
      <b className="gb-link" style={at(520, 17)}>
        {words.more}
      </b>
      <div className="gb-six">
        <div data-scrolled={beat.scrolled || undefined}>
          {beat.lines?.map(({ car: type, count }) => (
            <div key={type}>
              <b className="gb-six-type">
                {type} ({count})
              </b>
              {queue
                .filter((d) => d.goes && d.car === type)
                .map((driver) => (
                  <div key={driver.plate} className="gb-six-row">
                    <Who driver={driver} short />
                    <span>
                      <Icon name="phone" size={20} />
                      {driver.phone}
                    </span>
                    <span>
                      <Icon name="car" size={20} />
                      {driver.plate}
                    </span>
                    <em>
                      <Icon name="swap" size={15} thick={2} />
                      {words.swap}
                    </em>
                  </div>
                ))}
            </div>
          ))}
        </div>
      </div>
      <b className="gb-link gb-no">{words.back}</b>
      <p className="gb-gold gb-yes">{words.title}</p>
    </div>
  );
}

/** What stands over the page: the dim, the dialogs, the notice. */
export function Over({ beat }: { beat: TabletBeat }) {
  return (
    <AnimatePresence initial={false}>
      {beat.dialog ? <motion.div key="dim" className="gb-dim" {...fade} /> : null}
      {beat.dialog === 'send' ? (
        <motion.div key="send" className="gb-over" {...fade}>
          <SendDialog beat={beat} />
        </motion.div>
      ) : null}
      {beat.dialog === 'sure' ? (
        <motion.div key="sure" className="gb-over" {...fade}>
          <SureDialog beat={beat} />
        </motion.div>
      ) : null}
      {beat.toast ? (
        <motion.p key="toast" className="gb-notice" {...fade}>
          <Icon name="check" size={22} thick={1.8} />
          {app.send.sent}
        </motion.p>
      ) : null}
    </AnimatePresence>
  );
}
