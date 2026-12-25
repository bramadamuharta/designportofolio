import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { nefton } from '@/content/explorations/nefton';
import { nextBid } from './bids';
import { eth } from './eth';
import type { Character } from './faces';
import { Button, Picture } from './parts';

const { trending, who } = nefton;
/** Each capsule with its colour, and how far down its picture starts. */
const shelf = [
  { key: 'gorilla', tone: 'orange', top: -22 },
  { key: 'proboscis', tone: 'peach', top: 24 },
  { key: 'macaque', tone: 'burnt', top: -10 },
  { key: 'orangutan', tone: 'mist', top: 0 },
  { key: 'tarsier', tone: 'burnt', top: -10 },
  { key: 'mandrill', tone: 'peach', top: 6 },
] as const;

/** Six capsules on a row: the one looked at is open, the others make room. */
export function Shelf({
  open,
  onOpen,
  onSpend,
}: {
  open: Character;
  onOpen: (who: Character) => void;
  onSpend: () => void;
}) {
  const [mine, setMine] = useState<Partial<Record<Character, number>>>({});
  const at = shelf.findIndex(({ key }) => key === open);
  const row = useRef<HTMLUListElement>(null);
  const shown = useRef(at);

  // On a phone the shelf is a row moved along with a finger: it goes to whoever was asked for.
  useEffect(() => {
    if (shown.current === at) return;
    shown.current = at;
    const [first, asked] = [row.current!.children[0], row.current!.children[at]] as HTMLElement[];
    row.current!.scrollTo({ left: asked!.offsetLeft - first!.offsetLeft });
  }, [at]);

  return (
    <section id="trending" className="nef-trending" aria-labelledby="nef-trending">
      <h2 id="nef-trending" className="nef-title" data-enter="title">
        {trending.title}
      </h2>
      <a href="#make" className="nef-link" data-enter="title">
        {trending.own}
      </a>
      <ul ref={row}>
        {shelf.map(({ key, tone, top }, i) => {
          const { name, maker, price, alt } = who[key];
          const next = nextBid([{ who: name, eth: price }]);
          return (
            <li
              key={key}
              data-awake={i === at ? '' : undefined}
              style={
                { '--i': i, '--after': Number(i > at), '--wide': Number(i === at) } as CSSProperties
              }
            >
              <div className="nef-capsule" data-tone={tone}>
                <Picture
                  name={key}
                  alt={alt}
                  sizes={['31vw', '68vw']}
                  style={{ '--top': top } as CSSProperties}
                />
                <button
                  type="button"
                  aria-label={trending.open(name)}
                  aria-pressed={i === at}
                  onClick={() => onOpen(key)}
                  onPointerEnter={({ pointerType }) => {
                    if (pointerType === 'mouse') onOpen(key);
                  }}
                />
              </div>
              <h3>{name}</h3>
              <p className="nef-price">{eth(mine[key] ?? price)} ETH</p>
              <p className="nef-offer">
                <span>
                  <strong>{name}</strong> {trending.by} {maker}
                </span>
                {key === 'mandrill' ? (
                  <a href="#auction" className="nef-button" data-tone="orange">
                    {trending.tonight}
                  </a>
                ) : (
                  <Button
                    disabled={mine[key] !== undefined}
                    onClick={() => {
                      setMine((before) => ({ ...before, [key]: next }));
                      onSpend();
                    }}
                  >
                    {mine[key] === undefined ? trending.bid(eth(next)) : trending.leads}
                  </Button>
                )}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
