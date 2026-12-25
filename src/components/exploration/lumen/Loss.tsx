import { useState, type CSSProperties } from 'react';
import { lumen } from '@/content/explorations/lumen';
import { Lines } from './parts';
import { OrderPhone } from './Phone';
import { depthOf, GOAL, lineRange, money, price, riskAt } from './risk';

const { loss } = lumen;
const goal = riskAt(GOAL);

/** The price up to the phone, 1440 × 980: it goes on in the phone's own picture. */
const PRICE =
  'M-10 589 0 594 10 592 20 582 30 599 40 594 50 594 60 591 70 589 80 582 90 575 100 584 110 573 120 572 130 577 140 586 150 578 160 565 170 561 180 572 190 574 200 574 210 572 220 564 230 561 240 573 250 558 260 555 270 563 280 571 290 558 300 560 310 574 320 573 330 561 340 568 350 581 360 572 370 582 380 566 390 574 400 581 410 588 420 576 430 567 440 577 450 586 460 586 470 592 480 591 490 582 500 573 510 576 520 564 530 578 540 582 550 574 560 581 570 565 580 570 590 579 600 575 610 575 620 570 630 575 640 568 650 573 660 577 670 567 680 568 690 562 700 552 710 543 720 537 730 548 740 539 750 539 760 541 770 538 780 538 790 530 800 530 810 525 820 529 830 530 840 536 850 524 860 532 870 536 880 534 890 528 900 521 910 525 920 522 930 518 940 512 950 511.7 960 506.5 970 514.3 980 511.8 990 515.2 1000 504.7 1010 498.7 1020 507 1030 507 1040 500.6 1050 504.5 1060 499.5 1070 503.6 1080 499.8 1090 497.7 1100 492.2 1110 487 1120 493.2 1130 497.2 1140 490.7 1150 493.3 1160 488.7 1170 492.5 1180 488.6 1190 480.6 1200 475.9 1210 473.1 1220 477.4 1230 480';

/**
 * The live thing: the line under which the trade stops is dragged (it is a range input),
 * and the page and the phone both say what that is in money.
 */
export function Loss() {
  const [at, setAt] = useState<number>(lineRange.start);
  const lost = riskAt(at);
  return (
    <section
      id="loss"
      className="lumen-loss"
      aria-labelledby="lumen-loss"
      style={{ '--depth': depthOf(at) } as CSSProperties}
    >
      <h2 id="lumen-loss" className="lumen-title" data-enter="title">
        <Lines of={loss.title} />
      </h2>
      <div className="lumen-stage" data-enter="stage">
        <svg viewBox="0 0 1440 980" aria-hidden="true" className="lumen-chart">
          <path d="M0 340h1440" className="lumen-dash" />
          <path d={PRICE} pathLength={1} className="lumen-price" data-halo="" />
          <path d={PRICE} pathLength={1} className="lumen-price" />
          <circle cx="1230" cy="480" r="7" />
        </svg>
        <p className="lumen-label">
          {loss.goal} <span>{price(GOAL)}</span>
        </p>
        <div className="lumen-drag" aria-hidden="true">
          <svg viewBox="0 0 1440 2">
            <path d="M0 1h1440" className="lumen-dash" />
          </svg>
          <p className="lumen-label">
            {loss.line} <span>{price(at)}</span>
          </p>
          <svg viewBox="-16 -11 44 44" className="lumen-handle">
            <path d="M0 6 6 0l6 6M0 16l6 6 6-6" />
          </svg>
        </div>
        <input
          type="range"
          className="lumen-range"
          min={lineRange.min}
          max={lineRange.max}
          step={lineRange.step}
          value={at}
          aria-label={loss.control}
          aria-orientation="vertical"
          aria-valuetext={loss.said(price(at), money(lost, false))}
          onChange={(event) => setAt(Number(event.target.value))}
        />
      </div>
      <p className="lumen-how">{loss.text}</p>
      <dl className="lumen-money">
        <div>
          <dt>{loss.falls}</dt>
          <dd>{money(lost)}</dd>
        </div>
        <div>
          <dt>{loss.climbs}</dt>
          <dd>{money(goal)}</dd>
        </div>
      </dl>
      <div className="lumen-order" data-enter="rise">
        <OrderPhone
          lost={lost}
          alt={`${lumen.phone.order.title}: ${lumen.phone.order.most} ${money(lost, false)}.`}
        />
      </div>
    </section>
  );
}
