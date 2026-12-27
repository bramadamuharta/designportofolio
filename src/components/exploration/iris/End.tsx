import { useCallback, useEffect, useRef } from 'react';
import { iris } from '@/content/explorations/iris';
import { first, picture } from './pictures';
import { porthole, reach, shutter } from './porthole';

const { title, line, action, alt } = iris.end;

/** The last picture, closed to a point as films once ended, and the credits under it. */
export function End({ moving }: { moving: boolean }) {
  const root = useRef<HTMLElement>(null);

  const draw = useCallback(() => {
    const section = root.current;
    if (!section) return;
    const window_ = section.firstElementChild as HTMLElement;
    const { top, bottom, width, height } = section.getBoundingClientRect();
    const size = [width, height] as const;
    const screen = window.innerHeight;
    const { opened, left, leaving } = shutter(top, bottom, screen);
    // It opens round the words and closes round whoever is still sitting there.
    const at = [width / 2, height * (leaving ? (width < 1024 ? 0.54 : 0.66) : 0.42)] as const;
    const r = reach(at, size) * (moving ? (leaving ? left : opened) : 1);
    porthole(window_, at, r, size);
  }, [moving]);

  useEffect(() => {
    const section = root.current!;
    let frame = 0;
    const scrolled = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        draw();
      });
    };
    draw();
    const sizes = new ResizeObserver(draw);
    sizes.observe(section);
    const near = new IntersectionObserver(([entry]) => {
      if (entry!.isIntersecting && moving) window.addEventListener('scroll', scrolled);
      else window.removeEventListener('scroll', scrolled);
      draw();
    });
    near.observe(section);
    return () => {
      sizes.disconnect();
      near.disconnect();
      window.removeEventListener('scroll', scrolled);
      cancelAnimationFrame(frame);
    };
  }, [draw, moving]);

  return (
    <>
      <section ref={root} id="end" className="iris-part iris-end">
        <div className="iris-night">
          <div>
            <img
              src={first(picture('cinema'))}
              srcSet={picture('cinema')}
              sizes="(max-width: 64rem) 170vw, 100vw"
              width={1024}
              height={1024}
              alt={alt}
              loading="lazy"
              draggable={false}
            />
            <div className="iris-screen">
              <h2>{title}</h2>
              <p>{line}</p>
              <a href="#plans" className="iris-button" data-first="">
                {action}
              </a>
            </div>
          </div>
        </div>
      </section>
      <footer className="iris-part iris-credits">
        <dl>
          {iris.credits.map(([job, who]) => (
            <div key={job} data-enter="">
              <dt>{job}</dt>
              <dd>{who}</dd>
            </div>
          ))}
        </dl>
        <a href="#top" className="iris-mark">
          <span />
          {iris.name}
        </a>
        <p>{iris.note}</p>
      </footer>
    </>
  );
}
