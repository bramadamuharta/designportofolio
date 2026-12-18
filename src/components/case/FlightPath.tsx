import {
  useCallback,
  useEffect,
  useState,
  type CSSProperties,
  type MouseEvent,
  type RefObject,
} from 'react';
import { useReducedMotion } from 'motion/react';
import { caseStudyUi } from '@/content/site';
import { useI18n } from '@/lib/i18n';
import { OUTWARD } from '@/components/works/route';
import { textureUrls } from '@/components/universe/textures';

type Item = { id: string; label: string };

/** Where on screen a chapter counts as "being read": a third of the way down. */
const READ_LINE = 0.34;
/** The planets' small maps: the same files the planets behind the page are drawn from. */
const maps = textureUrls('1k');

/**
 * The chapters as a flight path (Brama, 2026-12-18; it was a pinned paper
 * index card): a thin line down the left of the screen with a small planet for
 * each chapter, Earth first, in the order they pass behind the page. The
 * chapter being read is the larger planet with a ring of sunlight; those passed
 * stay lit, those ahead are quieter. Every planet is a link that flies to its
 * chapter.
 *
 * It reads the chapters from the page (`data-case-section`), so the .mdx file
 * is the only list of them. Shown from 80rem up, where the margin has room;
 * below that the page reads straight down without it.
 */
export function FlightPath({ root }: { root: RefObject<HTMLElement | null> }) {
  const { t } = useI18n();
  const reduced = useReducedMotion() ?? false;
  const [items, setItems] = useState<Item[]>([]);
  const [active, setActive] = useState(-1);

  // The body is lazy, so chapters arrive after the first render: read them
  // again whenever the article changes. Passive on purpose: the article's ref
  // is attached only after this component's layout effects run.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const read = () => {
      const sections = [...el.querySelectorAll<HTMLElement>('[data-case-section]')];
      setItems((prev) => {
        const next = sections.map((s) => ({ id: s.id, label: s.dataset.caseSection ?? s.id }));
        return prev.length === next.length && prev.every((p, i) => p.id === next[i]!.id)
          ? prev
          : next;
      });
    };
    read();
    const mo = new MutationObserver(read);
    mo.observe(el, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, [root]);

  useEffect(() => {
    if (items.length === 0) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * READ_LINE;
      let current = -1;
      items.forEach((item, i) => {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= line) current = i;
      });
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [items]);

  const jump = useCallback(
    (event: MouseEvent<HTMLAnchorElement>, id: string) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      const target = document.getElementById(id);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      target.focus({ preventScroll: true });
      history.replaceState(history.state, '', `#${id}`);
    },
    [reduced],
  );

  if (items.length === 0) return null;

  return (
    <nav aria-label={t(caseStudyUi.flightPath)} className="flight-path">
      <ol>
        {items.map((item, i) => {
          const planet = OUTWARD[i];
          const state = i === active ? 'here' : i < active ? 'passed' : 'ahead';
          return (
            <li key={item.id} data-state={state}>
              <a
                href={`#${item.id}`}
                onClick={(e) => jump(e, item.id)}
                aria-current={state === 'here' ? 'location' : undefined}
              >
                <span
                  className="flight-planet"
                  aria-hidden="true"
                  style={
                    planet ? ({ '--map': `url(${maps[planet.id]})` } as CSSProperties) : undefined
                  }
                />
                <span className="flight-label">{item.label}</span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
