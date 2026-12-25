import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { nefton } from '@/content/explorations/nefton';
import { answered, clock, nextBid, placed, type Bid } from './bids';
import { eth } from './eth';
import { Button, Ring } from './parts';

const { auction } = nefton;
const { rival, you } = auction;
/** How long the other bidder thinks about it, ms. */
const THINKS = 1600;
const SHOWN = 4;

function Clock() {
  const [left, setLeft] = useState<number>(auction.seconds);
  useEffect(() => {
    const timer = setInterval(() => setLeft((before) => Math.max(0, before - 1)), 1000);
    return () => clearInterval(timer);
  }, []);
  const time = clock(left);
  return (
    <p className="nef-clock">
      <span className="sr-only">{time} </span>
      {/* Every figure in a place of its own, so that the rest stands still. */}
      <b aria-hidden="true">
        {[...time].map((figure, i) => (
          <i key={i}>{figure}</i>
        ))}
      </b>
      <span>{auction.left}</span>
    </p>
  );
}

/** Tonight's auction: a bid goes to the top, and is answered for as long as he will pay. */
export function Auction({ onSpend }: { onSpend: () => void }) {
  const [bids, setBids] = useState<readonly Bid[]>(auction.bids);
  const [value, setValue] = useState(() => nextBid(auction.bids).toFixed(2));
  const [says, setSays] = useState('');
  const baron = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const next = nextBid(bids);
  const low = bids.at(-1)!.eth;
  const place = () => {
    const mine = placed(bids, you, Number(value.replace(',', '.')));
    if (mine === bids) {
      field.current!.setCustomValidity(auction.low(eth(next)));
      field.current!.reportValidity();
      return;
    }
    const show = (list: readonly Bid[]) => {
      setBids(list);
      setValue(nextBid(list).toFixed(2));
    };
    show(mine);
    setSays(auction.lead(eth(mine[0]!.eth)));
    onSpend();
    // He nods to every bid.
    delete baron.current!.dataset.nods;
    void baron.current!.offsetWidth;
    baron.current!.dataset.nods = '';
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const more = answered(mine, rival.who, rival.most);
      if (more === mine) return setSays(auction.gone(rival.who));
      show(more);
      setSays(auction.over(rival.who, eth(more[0]!.eth)));
    }, THINKS);
  };

  return (
    <section id="auction" className="nef-auction" aria-labelledby="nef-auction">
      <div
        ref={baron}
        className="nef-baron"
        data-enter="rise"
        role="img"
        aria-label={nefton.who.mandrill.alt}
      >
        <Ring
          who="mandrill"
          size={[560, 740]}
          stroke={0}
          width={590}
          tone="burnt"
          sizes={['41vw', '94vw']}
        />
      </div>
      <div className="nef-room">
        <h2 id="nef-auction" className="nef-title" data-enter="title">
          {auction.title}
        </h2>
        <Clock />
        <ol data-enter="bids" aria-label={auction.listLabel}>
          {/* In one order on the page, so that they can change places. */}
          {bids
            .map((bid, rank) => ({ ...bid, rank }))
            .sort((a, b) => a.who.localeCompare(b.who))
            .map(({ who, eth: price, rank }) => (
              <li
                key={who}
                data-first={rank === 0 ? '' : undefined}
                aria-hidden={rank >= SHOWN || undefined}
                style={
                  {
                    '--rank': rank,
                    '--share': 0.54 + 0.46 * ((price - low) / (bids[0]!.eth - low)),
                  } as CSSProperties
                }
              >
                <span>{who}</span>
                <strong>{eth(price)} ETH</strong>
              </li>
            ))}
        </ol>
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            place();
          }}
        >
          <label>
            <span className="sr-only">{auction.field}</span>
            <input
              ref={field}
              inputMode="decimal"
              autoComplete="off"
              value={value}
              onChange={({ currentTarget }) => {
                currentTarget.setCustomValidity('');
                setValue(currentTarget.value);
              }}
            />
            <span aria-hidden="true">{auction.unit}</span>
          </label>
          <Button type="submit">{auction.place}</Button>
        </form>
        <p className="nef-says" role="status">
          {says}
        </p>
      </div>
    </section>
  );
}
