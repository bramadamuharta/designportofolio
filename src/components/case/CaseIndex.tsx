import { useCallback, useEffect, useState, type MouseEvent, type RefObject } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { caseStudyUi } from '@/content/site';
import { useI18n } from '@/lib/i18n';
import pushPin from '@/assets/fasteners/push-pin.svg';

type Item = { id: string; label: string };

/** Where on screen a section counts as "being read": a third of the way down. */
const READ_LINE = 0.34;

/**
 * The sticky case index — Figma "Case index (sticky nav)" (72:1175): an index
 * card pinned in the left margin that follows the scroll, the section being
 * read circled by hand, every entry a link that jumps to its section.
 *
 * It reads the sections from the page (`data-case-section`), so the .mdx file
 * is the only list of chapters. Shown from 80rem up, where the margin has
 * room; below that the page reads straight down without it. Changes from
 * Figma: no index numbers (house rules), the hand circle is redrawn inline
 * (the Figma export could not be downloaded), labels in Patrick Hand.
 */
export function CaseIndex({ root }: { root: RefObject<HTMLElement | null> }) {
  const { t } = useI18n();
  const reduced = useReducedMotion() ?? false;
  const [items, setItems] = useState<Item[]>([]);
  const [top, setTop] = useState(0);
  const [active, setActive] = useState(0);

  // The body is lazy, so sections arrive after the first render: re-read them
  // whenever the article changes or resizes. A passive effect on purpose: the
  // article's ref is attached only after this component's layout effects run.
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
      // Start level with the first section's heading ("Case brief"), not at
      // the section's top edge, so the card does not crowd the cover folder.
      // The 12px is the card's own top padding (pt-3) below.
      const first = sections[0];
      setTop(first ? first.offsetTop + parseFloat(getComputedStyle(first).paddingTop) - 12 : 0);
    };
    read();
    const mo = new MutationObserver(read);
    mo.observe(el, { childList: true, subtree: true });
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => {
      mo.disconnect();
      ro.disconnect();
    };
  }, [root]);

  useEffect(() => {
    if (items.length === 0) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * READ_LINE;
      let current = 0;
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
    <nav
      aria-label={t(caseStudyUi.caseIndex)}
      className="pointer-events-none absolute bottom-0 left-0 hidden w-[11rem] xl:block"
      style={{ top }}
    >
      <div className="pointer-events-auto sticky top-28 pt-3">
        <div className="paper relative rotate-[1.5deg] rounded-[2px] px-2 pt-4 pb-2">
          <img
            src={pushPin}
            width={43}
            height={46}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -top-5 left-[calc(50%-20px)]"
          />
          <p className="px-2 text-[0.8125rem] font-semibold text-evidence">
            {t(caseStudyUi.caseIndex)}
          </p>
          <div
            className="mt-3 h-[2px] bg-paper-margin"
            aria-hidden="true" /* taste-skill-ignore: red rule of an index card */
          />
          <ol className="mt-1">
            {items.map((item, i) => {
              const on = i === active;
              return (
                <li
                  key={item.id}
                  className="border-b border-paper-rule last:border-b-0" /* taste-skill-ignore: index card rules */
                >
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => jump(e, item.id)}
                    aria-current={on ? 'location' : undefined}
                    className={`relative block px-2 py-1.5 font-hand text-[1.375rem] leading-tight transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${on ? 'text-paper-ink' : 'text-paper-ink-soft hover:text-paper-ink'}`}
                  >
                    {on ? (
                      <motion.span
                        layoutId="case-index-circle"
                        transition={
                          reduced
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 380, damping: 32 }
                        }
                        className="pointer-events-none absolute inset-x-0 -inset-y-0.5"
                        aria-hidden="true"
                      >
                        <HandCircle />
                      </motion.span>
                    ) : null}
                    <span className="relative">{item.label}</span>
                  </a>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </nav>
  );
}

/** A loop of red pen round the current entry, not quite closing on itself. */
function HandCircle() {
  return (
    <svg viewBox="0 0 160 40" preserveAspectRatio="none" className="size-full overflow-visible">
      <path
        d="M14 24 C 6 10, 60 3, 118 6 C 150 8, 158 20, 140 31 C 116 40, 40 39, 14 32 C 2 28, 6 14, 34 9"
        fill="none"
        stroke="var(--evidence)"
        strokeWidth="1.8"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
