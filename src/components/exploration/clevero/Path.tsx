import { useEffect, useRef, type CSSProperties } from 'react';
import { clevero } from '@/content/explorations/clevero';
import { Lines, Pencil, Picture } from './parts';
import { drawnBy } from './scrolled';
import { drawPart, putAt } from './pencil';

const { path } = clevero;
/** The way across a wide page, and down a tall one: how it goes, when each month is reached. */
const ways = [
  {
    key: 'wide',
    box: '0 0 760 500',
    d: 'M0 30C94-30 203 10 195 100 189 170 125 160 137 86 156-10 328 10 406 100 499 210 437 320 367 290 304 262 351 160 437 180 593 216 499 430 608 490 671 525 725 460 749 410',
    months: [0.22, 0.56, 0.84, 1],
    pencil: 186,
  },
  {
    key: 'tall',
    box: '0 0 80 640',
    d: 'M-30 6C30-14 80 40 50 96S-4 170 30 220s54 60 24 120-54 70-22 124 50 60 26 116',
    months: [0.06, 0.32, 0.6, 0.88],
    pencil: 96,
  },
] as const;

/** The months of a course, reached one after another as the visitor scrolls the line on. */
export function Path({ moving }: { moving: boolean }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!moving) return;
    const months = [...root.current!.querySelectorAll<HTMLElement>('[data-month]')];
    const drawings = [...root.current!.querySelectorAll<SVGSVGElement>('.clev-way')];
    let frame = 0;
    const draw = () => {
      frame = 0;
      const i = drawings.findIndex((drawing) => drawing.getClientRects().length > 0);
      const [drawing, way] = [drawings[i], ways[i]];
      if (!drawing || !way) return;
      const { top, height } = drawing.getBoundingClientRect();
      const done = drawnBy(top, height, window.innerHeight);
      const { x, y } = drawPart(drawing.querySelector('path')!, done);
      const tilt = Math.sin(done * 60) * 4;
      const turned = way.key === 'tall' ? ' scale(-1 1)' : '';
      putAt(drawing.querySelector('g')!, x, y, `${turned} rotate(${tilt.toFixed(1)})`);
      months.forEach((month, m) => {
        if (done >= way.months[m]! - 0.005) month.dataset.in = '';
      });
    };
    const soon = () => (frame ||= requestAnimationFrame(draw));
    draw();
    const watcher = new IntersectionObserver(([entry]) => {
      if (entry!.isIntersecting) window.addEventListener('scroll', soon, { passive: true });
      else window.removeEventListener('scroll', soon);
      soon();
    });
    watcher.observe(root.current!);
    window.addEventListener('resize', soon);
    return () => {
      watcher.disconnect();
      window.removeEventListener('scroll', soon);
      window.removeEventListener('resize', soon);
      cancelAnimationFrame(frame);
    };
  }, [moving]);

  return (
    <section ref={root} id="path" className="clev-path" aria-labelledby="clev-path">
      <h2 id="clev-path" className="clev-title" data-enter="title">
        <Lines of={path.title} />
      </h2>
      {ways.map(({ key, box, d, pencil }) => (
        <svg key={key} viewBox={box} aria-hidden="true" className="clev-way" data-way={key}>
          <path className="clev-line-drawn" d={d} pathLength={1} />
          <Pencil width={pencil} />
        </svg>
      ))}
      <ol className="clev-months">
        {path.months.map(({ name, text }, i) => (
          <li key={name} data-month={i}>
            <h3>{name}</h3>
            <p className="clev-text">{text}</p>
          </li>
        ))}
      </ol>
      <div className="clev-portfolio" data-enter="works">
        <p>
          <b>{path.page.name}</b> <span>{path.page.role}</span>
        </p>
        {(['jars', 'tote', 'ceramics'] as const).map((name, i) => (
          <span key={name} data-work={name} style={{ '--i': i } as CSSProperties}>
            <Picture name={name} alt={path.page[name]} sizes={['14vw', '48vw']} className="" />
          </span>
        ))}
      </div>
    </section>
  );
}
