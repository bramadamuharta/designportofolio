import { useLayoutEffect, useRef, useState } from 'react';
import pushPin from '@/assets/fasteners/push-pin.svg';

type Clue = { id: string; title: string; text: string };

/** Resting angles of the cards on the board, in order (Figma 71:995). */
const TILTS = [3, -2, 2, -3, 1.5, -2, 2.5, -1.5];

/**
 * The research findings pinned to an evidence board — Figma "Evidence board"
 * (71:995): dark wood in a frame, clue cards at their own angles, red string
 * from pin to pin. The board is one object (like the hero note), so its cards
 * keep their tilt; the string is measured through the pins' rendered positions
 * after layout and on resize, never drawn from fixed coordinates.
 *
 * Changes from Figma: only clue cards, no "evidence photos" (there are no
 * research photos, and the house rules forbid placeholder pictures).
 */
export function ClueBoard({ clues, label }: { clues: Clue[]; label: string }) {
  const board = useRef<HTMLDivElement>(null);
  const [path, setPath] = useState('');
  const [size, setSize] = useState({ w: 0, h: 0 });

  useLayoutEffect(() => {
    const el = board.current;
    if (!el) return;
    const draw = () => {
      const box = el.getBoundingClientRect();
      const pins = [...el.querySelectorAll<HTMLElement>('[data-pin]')].map((pin) => {
        const r = pin.getBoundingClientRect();
        return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height * 0.42 };
      });
      setSize({ w: box.width, h: box.height });
      // Run the string along each row and back along the next (a snake); from
      // one row to the next it drops down the board's edge, so it never cuts
      // across a card's text.
      if (pins.length < 2) return setPath('');
      const rows: (typeof pins)[] = [];
      for (const pin of pins) {
        const row = rows.find((r) => Math.abs(r[0]!.y - pin.y) < 60);
        if (row) row.push(pin);
        else rows.push([pin]);
      }
      // One card per row (phones): a string would only loop through the text.
      if (rows.every((r) => r.length < 2)) return setPath('');
      const route = rows.map((r, i) => (i % 2 ? [...r].reverse() : r));
      const gutter = Math.max(10, parseFloat(getComputedStyle(el).paddingLeft) * 0.32);
      let d = `M${route[0]![0]!.x} ${route[0]![0]!.y}`;
      route.forEach((row, ri) => {
        row.forEach((b, i) => {
          if (i === 0 && ri === 0) return;
          const a = i === 0 ? route[ri - 1]!.at(-1)! : row[i - 1]!;
          if (i === 0) {
            const x = ri % 2 ? box.width - gutter : gutter;
            d += ` C${x} ${a.y + 10} ${x} ${b.y - 10} ${b.x} ${b.y}`;
          } else {
            // Each length of string sags a little under its own weight.
            const sag = Math.min(40, Math.abs(b.x - a.x) * 0.07);
            d += ` Q${(a.x + b.x) / 2} ${(a.y + b.y) / 2 + sag} ${b.x} ${b.y}`;
          }
        });
      });
      setPath(d);
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    return () => ro.disconnect();
  }, [clues]);

  return (
    <div
      ref={board}
      role="group"
      aria-label={label}
      className="relative rounded-[6px] border-[clamp(8px,1vw,14px)] border-cork-frame bg-cork px-[clamp(1rem,3.5vw,3.5rem)] pt-[clamp(2rem,3.5vw,3rem)] pb-[clamp(2.5rem,4vw,3.5rem)] shadow-letter" /* taste-skill-ignore: the evidence board is a framed object on the ground */
    >
      <ul className="grid gap-x-[clamp(1.5rem,3vw,3rem)] gap-y-[clamp(2.5rem,4vw,3.5rem)] md:grid-cols-2 lg:grid-cols-3">
        {clues.map((clue, i) => (
          <li key={clue.id} className="relative pt-5">
            <div
              className="paper h-full rounded-[2px] px-5 pt-6 pb-5"
              style={{ rotate: `${TILTS[i % TILTS.length]}deg` }}
            >
              <p className="text-[0.8125rem] font-semibold text-evidence">{clue.id}</p>
              <h3 className="mt-1 font-hand text-[1.75rem] leading-[1.05] text-paper-ink">
                {clue.title}
              </h3>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-paper-ink">{clue.text}</p>
            </div>
            {/* The pin sits outside the tilted card so it can lie over the string. */}
            <img
              data-pin=""
              src={pushPin}
              width={43}
              height={46}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-[calc(50%-20px)] z-20"
            />
          </li>
        ))}
      </ul>

      {path ? (
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 overflow-visible"
          width={size.w}
          height={size.h}
          viewBox={`0 0 ${size.w} ${size.h}`}
        >
          <path
            d={path}
            fill="none"
            stroke="var(--thread-shade)"
            strokeWidth="2.5"
            transform="translate(1.5 3)"
          />
          <path
            d={path}
            fill="none"
            stroke="var(--evidence)"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      ) : null}
    </div>
  );
}
