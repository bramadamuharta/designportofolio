import { useEffect, useRef, type ReactNode } from 'react';

/**
 * The same cards on a page that simply scrolls: two columns for the Grid view
 * and for a very low screen, one for the List view under reduced motion. Each
 * card's content comes in when it is first seen.
 */
export function WorksColumns({
  cards,
  layout,
  startAt,
}: {
  cards: ReadonlyArray<{ key: string; node: ReactNode }>;
  layout: 'grid' | 'column';
  /** Where the page was scrolled when the visitor left it. */
  startAt: number | null;
}) {
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (startAt !== null) window.scrollTo(0, startAt);
    const seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute('data-front', '');
          seen.unobserve(entry.target);
        }
      },
      { threshold: 0.2 },
    );
    for (const holder of list.current!.children) seen.observe(holder);
    return () => seen.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <ul ref={list} className="work-columns" data-layout={layout}>
      {cards.map((card) => (
        <li key={card.key} className="work-holder" data-near="">
          {card.node}
        </li>
      ))}
    </ul>
  );
}
