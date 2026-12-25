import type { ReactNode } from 'react';
import { lumen } from '@/content/explorations/lumen';
import { MARK } from './mark';
import { ENTRY, GOAL, money, price } from './risk';

const { phone } = lumen;

/** The app's phone, in points of its own (393 × 852): a picture of an app, not a control. */
const Phone = ({ alt, children }: { alt: string; children: ReactNode }) => (
  <div className="lumen-phone" role="img" data-ui="" aria-label={alt}>
    <div aria-hidden="true">
      <span className="lumen-phone-light" />
      <span className="lumen-phone-time">{phone.time}</span>
      <span className="lumen-island" />
      <svg viewBox="0 0 54 16" className="lumen-bars">
        <path d="M0 9h3.5v6H0ZM5 6h3.5v9H5ZM10 3h3.5v12H10ZM15 0h3.5v15H15Z" />
        <rect x="28" y="2" width="26" height="13" rx="4" />
      </svg>
      {children}
    </div>
  </div>
);

export const HomePhone = () => (
  <Phone alt={lumen.devices.phoneAlt}>
    <div className="lumen-account">
      <svg viewBox="-11.5 -13 58 58">
        <path d={MARK} />
      </svg>
      <b>{phone.account}</b>
      <span>{phone.kind}</span>
    </div>
    <p className="lumen-sum">
      <span>{phone.have}</span>
      <strong>
        <i>{phone.whole[0]}</i>
        {phone.whole[1]}
        <small>{phone.rest}</small>
      </strong>
      <em>{phone.today}</em>
    </p>
    <p className="lumen-pills">
      {phone.actions.map((action) => (
        <span key={action}>{action}</span>
      ))}
    </p>
    <p className="lumen-session">
      <b>{phone.session.title}</b>
      <span>{phone.session.text}</span>
    </p>
    <p className="lumen-trades">{phone.trades}</p>
    <p className="lumen-tabs">
      {phone.tabs.map((tab) => (
        <span key={tab}>{tab}</span>
      ))}
    </p>
    <ul className="lumen-list">
      {phone.list.map(({ pair, signs, way, size, made }) => (
        <li key={pair}>
          <span className="lumen-signs">
            {signs.map((sign) => (
              <i key={sign}>{sign}</i>
            ))}
          </span>
          <b>{pair}</b>
          <span className="lumen-size">
            <i data-way={way}>{way}</i> {size}
          </span>
          <strong data-lost={made.startsWith('–') || undefined}>{made}</strong>
        </li>
      ))}
    </ul>
  </Phone>
);

/** The price in the phone, going on from the page: 393 × 852, the price of now at (270, 410). */
const PRICE =
  'M-10 441.7 0 436.5 10 444.3 20 441.8 30 445.2 40 434.7 50 428.7 60 437 70 437 80 430.6 90 434.5 100 429.5 110 433.6 120 429.8 130 427.7 140 422.2 150 417 160 423.2 170 427.2 180 420.7 190 423.3 200 418.7 210 422.5 220 418.6 230 410.6 240 405.9 250 403.1 260 407.4 270 410';

/** The order: its shaded part and its white line lie at `--depth`, set by the page. */
export const OrderPhone = ({ lost, alt }: { lost: number; alt: string }) => {
  const { order } = phone;
  return (
    <Phone alt={alt}>
      <p className="lumen-order-title">
        <svg viewBox="0 0 9 18">
          <path d="M9 0 0 9l9 9" />
        </svg>
        {order.title}
      </p>
      <p className="lumen-order-price">
        <b>{price(ENTRY)}</b>
        <span>{order.note}</span>
      </p>
      <span className="lumen-zone" data-zone="goal" />
      <span className="lumen-zone" data-zone="loss" />
      <svg viewBox="0 0 393 852" className="lumen-order-chart">
        <path d="M0 270h393" className="lumen-dash" />
        <path d={PRICE} pathLength={1} className="lumen-price" data-halo="" />
        <path d={PRICE} pathLength={1} className="lumen-price" />
        <circle cx="270" cy="410" r="9" />
      </svg>
      <span className="lumen-tag" data-tag="goal">
        {money((GOAL - ENTRY) * 10)}
      </span>
      <span className="lumen-stop">
        <svg viewBox="0 0 393 2">
          <path d="M0 1h393" className="lumen-dash" />
        </svg>
        <span className="lumen-tag">{money(lost)}</span>
      </span>
      <dl className="lumen-order-list">
        {[order.amount, order.cost, [order.most, money(lost, false)]].map(([what, much]) => (
          <div key={what}>
            <dt>{what}</dt>
            <dd>{much}</dd>
          </div>
        ))}
      </dl>
      <span className="lumen-order-buy">{order.title}</span>
      <span className="lumen-home-bar" />
    </Phone>
  );
};
