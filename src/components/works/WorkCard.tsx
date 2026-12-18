import type { CSSProperties, MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { Arrow } from '@/components/universe/Arrow';
import { workTypes, worksPage, type WorkItem } from '@/content/site';
import { useI18n } from '@/lib/i18n';

/** Places a part in the order the card's content comes in. */
const turn = (i: number) => ({ '--i': i }) as CSSProperties;

/** Hands a picture to the stylesheet. */
const picture = (name: string, src: string) => ({ [name]: `url("${src}")` }) as CSSProperties;

/** A result whose number counts up as the card arrives; read out as written. */
function Result({ value }: { value: string }) {
  const [, before = '', number = '', after = value] = /^(\D*)(\d+)(\D*)$/.exec(value) ?? [];
  return (
    <strong>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true">
        {before}
        {number ? (
          <span className="work-count" style={{ '--to': number } as CSSProperties} />
        ) : null}
        {after}
      </span>
    </strong>
  );
}

/**
 * One work as an object made of glass: a lit rim, a pane the sky shows
 * through, and a window sunk into it. In the window lies the brand's picture,
 * and before it the product on its own devices, standing a little out of the
 * frame. The devices move against the card as it turns and travels (Deck.tsx
 * writes `--offset` and `--lean-x/y`; index.css, `.work-device`), and the parts
 * come in one after another while `data-front` is set on its holder.
 *
 * The card must stay cheap to move: blurs and masks are worked out beforehand
 * (scripts/work-pictures.mjs), and nothing but the devices may change while
 * the deck scrolls, or the browser paints the whole card again every frame.
 *
 * The whole card is the link. A work still being written says so, with a
 * planet not visited yet for a picture, and links nowhere.
 */
export function WorkCard({
  item,
  eager,
  repeat = false,
  onOpen,
}: {
  item: WorkItem;
  /** The picture is on the first screen. */
  eager: boolean;
  /** The same work shown again: out of the tab order. */
  repeat?: boolean;
  onOpen: (event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  const { t } = useI18n();
  const loading = eager ? 'eager' : 'lazy';

  if (item.status === 'in-progress') {
    return (
      <article className="work-card" data-pending="">
        <div className="work-words">
          <h2 className="work-name">
            <span>{t(item.note)}</span>
          </h2>
          <p className="work-impact" data-in style={turn(1)}>
            {t(item.kind)}
          </p>
        </div>
        <div className="work-picture">
          <div className="work-window">
            <img
              src={item.planet}
              width={1080}
              height={720}
              alt=""
              loading={loading}
              decoding="async"
            />
          </div>
        </div>
      </article>
    );
  }

  const facts = [
    { label: worksPage.company, value: item.company },
    { label: worksPage.year, value: String(item.year) },
    { label: worksPage.platform, value: item.types.map((type) => t(workTypes[type])).join(', ') },
  ];

  return (
    // The picture's own light is spilled into the glass beside it.
    <article className="work-card" style={picture('--spill', item.pane.spill)}>
      <div className="work-words">
        <h2 className="work-name">
          {item.to ? (
            <Link to={item.to} onClick={onOpen} tabIndex={repeat ? -1 : undefined}>
              <span>{item.title}</span>
            </Link>
          ) : (
            <span>{item.title}</span>
          )}
        </h2>
        <p className="work-impact" data-in style={turn(1)}>
          {t(item.impact)}
        </p>
        {item.results ? (
          <ul className="work-results">
            {item.results.map((result, i) => (
              <li key={result.value} data-in style={turn(2 + i)}>
                <Result value={result.value} />
                <span>{t(result.label)}</span>
              </li>
            ))}
          </ul>
        ) : null}
        <dl className="work-facts" data-in style={turn(4)}>
          {facts.map((fact) => (
            <div key={fact.value}>
              <dt>{t(fact.label)}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="work-picture">
        <div className="work-window" data-cover="" style={picture('--glow', item.pane.glow)}>
          <img
            src={item.pane.art}
            width={1024}
            height={672}
            alt={t(item.cover.alt)}
            loading={loading}
            decoding="async"
          />
        </div>
        <div className="work-devices" data-count={item.devices.length}>
          {item.devices.map((device) => (
            <div key={device.src} className="work-device" data-kind={device.kind}>
              <img
                src={device.src}
                width={device.width}
                height={device.height}
                alt={t(device.alt)}
                loading={loading}
                decoding="async"
              />
            </div>
          ))}
        </div>
        {item.to ? (
          <span className="space-glass space-button work-open" aria-hidden="true">
            {t(worksPage.open)}
            <Arrow />
          </span>
        ) : null}
      </div>
    </article>
  );
}
