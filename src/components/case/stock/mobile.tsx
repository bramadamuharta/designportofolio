import { AnimatePresence, motion } from 'motion/react';
import { app, pdct, phoneOrder, places, standby, stockAt } from '@/content/goldenbird-app';
import logo from '@/assets/case-studies/goldenbird-stock-management/app/logo.svg';
import { at } from '../tracker/parts';
import { Icon } from './icons';
import { Art, Select, TypeList } from './parts';
import { cardTop, countOf, leftOf, type PhoneBeat } from './scenes';

const words = app.phone;

/** Terminal 2's own page: what stands by there, and what every place has. */
export function ListScreen({ beat }: { beat: PhoneBeat }) {
  const summary = beat.view === 'summary';
  const place = beat.place ?? 'Terminal 2';
  const stock = stockAt[place];
  return (
    <div className="bb-page gb-terminal">
      <div className="gb-url">
        <Icon name="home" size={23} />
        <p>{words.url}</p>
        <Icon name="share" size={20} />
        <Icon name="dots" size={18} />
      </div>
      <span style={at(17, 123)}>
        <Icon name="menu" size={25} />
      </span>
      <span style={at(61, 119)}>
        <Art src={logo} width={41} height={32} />
      </span>
      <p className="gb-terminal-title">
        <b>{words.title}</b>
        {words.here}
      </p>
      <span style={at(366, 123)}>
        <Icon name="bell" size={26} />
      </span>
      <div className="gb-terminal-tabs" data-third={summary || undefined}>
        {words.tabs.map((tab, i) => (
          <b key={tab} data-on={i === (summary ? 2 : 0) || undefined}>
            {tab}
          </b>
        ))}
        <i />
      </div>
      <AnimatePresence initial={false}>
        <motion.div
          key={summary ? place : 'standby'}
          className="gb-terminal-body"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0.99 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
        >
          {summary ? (
            <>
              <div className="gb-places">
                {places.map((p) => (
                  <p key={p} data-on={p === place || undefined}>
                    {p}
                  </p>
                ))}
              </div>
              <div className="gb-free">
                <b>{words.summary}</b>
                <p>
                  <Icon name="medal" size={17} />
                  <b>{countOf(stock)}</b> {words.free}
                </p>
              </div>
              <div className="gb-stock">
                <p>
                  {words.head.map((h) => (
                    <span key={h}>{h}</span>
                  ))}
                </p>
                {phoneOrder
                  .filter((type) => stock[type])
                  .map((type) => (
                    <p key={type}>
                      <b>{type}</b>
                      <b>{stock[type]}</b>
                    </p>
                  ))}
              </div>
            </>
          ) : (
            <div className="gb-standby">
              {standby.map(({ car, plate, order }) => (
                <p key={plate}>
                  <b>{car}</b>
                  <b>{plate}</b>
                  {order ? <em>{words.order}</em> : null}
                </p>
              ))}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
      <div className="gb-ask">
        <p className="gb-gold" data-line>
          <Icon name="plus" size={20} thick={2} />
          {words.ask}
        </p>
      </div>
    </div>
  );
}

/** One request: types and numbers, as many as it needs. */
export function RequestScreen({ beat }: { beat: PhoneBeat }) {
  const lines = beat.lines ?? [];
  const many = lines.length > 1;
  const ready = lines.some((l) => l.car);
  return (
    <div className="bb-page gb-request">
      <div className="gb-request-bar">
        <Icon name="back" size={21} thick={1.8} />
        <b>{words.ask}</b>
      </div>
      <p className="gb-request-to">
        {words.target} <b>{words.targets[1]}</b>
      </p>
      {lines.map((line, i) => (
        <div
          key={i}
          className="gb-card"
          data-unfolded={beat.open === i || undefined}
          style={{ top: cardTop(i, lines.length) }}
        >
          {many ? (
            <em>
              <Icon name="bin" size={17} />
              {words.drop}
            </em>
          ) : null}
          <Select ask={words.pick} label={words.type} value={line.car} open={beat.open === i} />
          <p>
            {words.count} {line.car ? `(${leftOf(pdct, line)})` : ''}
          </p>
          <span className="gb-count" data-ready={line.car ? true : undefined}>
            <i data-off={line.count === 0 || undefined}>
              <Icon name="minus" size={17} />
            </i>
            <b>{line.count}</b>
            <i>
              <Icon name="plus" size={17} />
            </i>
          </span>
          {beat.open === i ? (
            <TypeList head={[words.type, words.left]} order={phoneOrder} stock={pdct} />
          ) : null}
        </div>
      ))}
      <p
        className="gb-gold gb-more"
        data-line
        style={{ top: cardTop(lines.length - 1, lines.length) + 158 }}
      >
        <Icon name="plus" size={18} thick={2} />
        {words.more}
      </p>
      <p className="gb-gold gb-submit" data-off={ready ? undefined : true}>
        {words.submit}
      </p>
    </div>
  );
}

/** Where to ask, then whether it is right. */
export function Ask({ beat }: { beat: PhoneBeat }) {
  if (beat.ask === 'to')
    return (
      <div className="gb-dialog gb-ask-box" style={at(27, 343, 364, 212)}>
        <b>{words.whereTo}</b>
        <div className="gb-targets">
          {words.targets.map((target, i) => (
            <p key={target} data-on={(i === 1 && beat.chosen) || undefined}>
              <Icon name={i ? 'building' : 'plane'} size={27} />
              {target}
            </p>
          ))}
        </div>
        <div className="gb-answers">
          <p>{words.cancel}</p>
          <p className="gb-gold" data-off={beat.chosen ? undefined : true}>
            {words.ok}
          </p>
        </div>
      </div>
    );
  return (
    <div className="gb-dialog gb-ask-box" style={at(27, 331, 364, 238)}>
      <b>{words.sure}</b>
      <p className="gb-ask-text">{words.sureText}</p>
      <div className="gb-ask-lines">
        {beat.lines?.map(({ car, count }) => (
          <b key={car}>
            {car} - {count}
          </b>
        ))}
      </div>
      <div className="gb-answers">
        <p>{words.check}</p>
        <p className="gb-gold">{words.send}</p>
      </div>
    </div>
  );
}
