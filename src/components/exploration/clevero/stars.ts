import { angleAt, pointAt } from './orbits';

/** Between two frames once every star has caught up, ms: they go too slowly to need more. */
const GAP = 32;
const CATCHING_UP = 5000;

/** Sends every `[data-start]` in `sky` round its orbit, while it can be seen. */
export function turnSky(sky: HTMLElement): () => void {
  const stars = [...sky.querySelectorAll<HTMLElement>('[data-start]')].map((element) => ({
    element,
    ring: element.parentElement!,
    start: Number(element.dataset.start),
    speed: Number(element.dataset.speed),
    radius: 0,
  }));
  let frame = 0;
  let last = 0;
  /** How long they have been going: time out of sight does not count. */
  let gone = 0;

  const place = () => {
    for (const { element, radius, start, speed } of stars) {
      const angle = angleAt(start, speed, gone);
      const [x, y] = pointAt(radius, angle);
      element.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(angle - start).toFixed(1)}deg)`;
    }
  };
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    last ||= now;
    if (now - last < GAP && gone > CATCHING_UP) return;
    gone += Math.min(100, now - last);
    last = now;
    place();
  };
  const measure = new ResizeObserver(() => {
    for (const star of stars) star.radius = star.ring.offsetWidth / 2;
    place();
  });
  measure.observe(sky);
  const watcher = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    last = 0;
    if (entry!.isIntersecting) frame = requestAnimationFrame(tick);
  });
  watcher.observe(sky);
  return () => {
    cancelAnimationFrame(frame);
    measure.disconnect();
    watcher.disconnect();
  };
}
