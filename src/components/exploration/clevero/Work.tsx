import type { CSSProperties, ReactNode } from 'react';
import { clevero } from '@/content/explorations/clevero';
import { App } from './App';
import { family } from './icons';
import { Lines, Picture } from './parts';

const { work } = clevero;

const Piece = ({
  kind,
  of,
  children,
}: {
  kind: 'bag' | 'app' | 'shop' | 'icons';
  of: { name: string; by: string };
  children: ReactNode;
}) => (
  <li data-piece={kind} data-enter={kind}>
    <figure>
      {children}
      <figcaption>
        <b>{of.name}</b> <span>{of.by}</span>
      </figcaption>
    </figure>
  </li>
);

/** What the students made: a bag to look at, an app to use, a shop and a set of icons. */
export const Work = () => (
  <section id="work" className="clev-work" aria-labelledby="clev-work">
    <h2 id="clev-work" className="clev-title" data-enter="title">
      <Lines of={work.title} />
    </h2>
    <ul className="clev-pieces">
      <Piece kind="bag" of={work.bag}>
        <Picture name="tote" alt={work.bag.alt} sizes={['26vw', '66vw']} />
      </Piece>
      <Piece kind="app" of={work.app}>
        <App live />
      </Piece>
      <Piece kind="shop" of={work.shop}>
        <div className="clev-laptop" role="img" aria-label={work.shop.alt}>
          <div className="clev-lid">
            <div className="clev-site">
              <p>
                <b>{work.shop.brand}</b>
                {work.shop.links.map((link) => (
                  <span key={link}>{link}</span>
                ))}
              </p>
              <Picture name="ceramics" alt="" sizes={['17vw', '46vw']} className="" />
              <p className="clev-bowls">
                <Lines of={work.shop.line} />
              </p>
              <span className="clev-see">{work.shop.button}</span>
            </div>
          </div>
        </div>
      </Piece>
      <Piece kind="icons" of={work.icons}>
        <div className="clev-family" role="img" aria-label={work.icons.alt}>
          {family.map(({ key, shapes }, i) => (
            <svg key={key} viewBox="0 0 48 48" style={{ '--i': i } as CSSProperties}>
              {shapes}
            </svg>
          ))}
        </div>
      </Piece>
    </ul>
  </section>
);
