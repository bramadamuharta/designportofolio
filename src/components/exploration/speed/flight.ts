import { cssEase } from '@/lib/motion';
import type { ShotKey } from '@/content/explorations/speed';
import type { Flight, Layout, Piece, Rest } from './layouts';
import { outline, reach, reachKeys, sampleAt, STEPS, trace, type Sample } from './ribbon';

/**
 * Draws the shuttle and the ribbon it leaves behind, off React. The hero's ribbon draws
 * itself when the page opens and goes on with the scroll until the shuttle is hit; then
 * the chosen shot flies, in its own time. The long ribbon through the rest of the page
 * follows the scroll both ways. Nothing is drawn while nothing moves.
 */
export type SpeedFlight = {
  /** The opening may start: the pictures and the letters are in. */
  open: () => void;
  /** Hits the shuttle again, along another shot. */
  shoot: (shot: ShotKey) => void;
  dispose: () => void;
};

type Hosts = Record<Piece['layer'], HTMLElement>;

const SVG = 'http://www.w3.org/2000/svg';
/** Samples in one path: only the path the tip is in is drawn again. */
const CHUNK = 20;
/** Where the reader's eye is taken to be, as a share of the window's height. */
const EYE = { hero: 0.5, page: 0.68 };
/** The opening's length, ms. */
const OPENING = 1900;
/** How quickly the shuttle closes in on where it should be, a second. */
const PULL = { hero: 7, shot: 6, page: 6 };
/** And the least it flies while it is on its way, in page widths a second, or the last
    stretch before a hit would hang in the air. */
const LEAST = { hero: 0.45, shot: 0.12, page: 0.05 };
/** The cork points down and to the left in the picture. */
const CORK = 135;

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

/** One ribbon, cut into short paths on a drawing just large enough for each piece. */
function draw({ points, pieces }: Flight, hosts: Hosts) {
  const samples = trace(points);
  const length = samples.at(-1)!.s;
  const chunks: { path: SVGPathElement; from: number; to: number; drawn: number }[] = [];
  const drawings = pieces.map(({ from, to, layer, color, above, below }) => {
    const first = from * STEPS;
    const last = Math.min(samples.length - 1, to * STEPS);
    const part = samples.slice(first, last + 1);
    const span = (read: (sample: Sample) => number) => part.map(read);
    const left = Math.min(...span(({ x, w }) => x - w)) - 2;
    const right = Math.max(...span(({ x, w }) => x + w)) + 2;
    const top = Math.max(below ?? -Infinity, Math.min(...span(({ y, w }) => y - w)) - 2);
    const bottom = Math.min(above ?? Infinity, Math.max(...span(({ y, w }) => y + w)) + 2);
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', `${left} ${top} ${right - left} ${bottom - top}`);
    svg.setAttribute('aria-hidden', 'true');
    svg.dataset.color = color;
    const [x, y, w, h] = [left, top, right - left, bottom - top];
    svg.style.cssText = `--x:${x};--y:${y};--w:${w};--h:${h}`;
    for (let i = first; i < last; i += CHUNK) {
      const path = document.createElementNS(SVG, 'path');
      // Each begins a little early, or a hair of the ground shows at every joint.
      const start = Math.max(0, samples[i]!.s - 1);
      chunks.push({ path, from: start, to: samples[Math.min(last, i + CHUNK)]!.s, drawn: 0 });
      svg.append(path);
    }
    hosts[layer].append(svg);
    return svg;
  });
  return {
    samples,
    length,
    to(s: number) {
      for (const chunk of chunks) {
        const end = Math.min(chunk.to, Math.max(chunk.from, s));
        if (end === chunk.drawn) continue;
        chunk.drawn = end;
        chunk.path.setAttribute('d', outline(samples, chunk.from, end));
      }
    },
    remove: () => drawings.forEach((svg) => svg.remove()),
  };
}

export function createFlight({
  sheet,
  layout,
  shot: firstShot,
  reduced,
}: {
  sheet: HTMLElement;
  layout: Layout;
  shot: ShotKey;
  reduced: boolean;
}): SpeedFlight {
  const find = <T extends Element>(selector: string) => sheet.querySelector<T>(selector)!;
  const hosts: Hosts = {
    behind: find('[data-ribbon="behind"]'),
    front: find('[data-ribbon="front"]'),
  };
  const shuttles = {
    shot: find<HTMLElement>('[data-shuttle="shot"]'),
    page: find<HTMLElement>('[data-shuttle="page"]'),
  };
  const impact = find<SVGElement>('[data-impact]');

  const line = (flight: Flight) => ({ ribbon: draw(flight, hosts), now: 0 });
  const hero = line(layout.flights.hero);
  const page = line(layout.flights.page);
  const keys = { hero: reachKeys(hero.ribbon.samples), page: reachKeys(page.ribbon.samples) };
  const asFlight = (key: ShotKey): Flight => {
    const { points } = layout.shots[key];
    return {
      points,
      pieces: [{ from: 0, to: points.length - 1, layer: 'behind', color: 'flame' }],
    };
  };
  let chosen = firstShot;
  let shot = line(asFlight(chosen));

  const opening = hero.ribbon.samples[Math.round(layout.opening * STEPS)]!.s;
  // Behind the player at first, then round the ankle in front of the player, then behind again.
  const inFront = layout.flights.hero.pieces.find(({ layer }) => layer === 'front')!;
  const front = [inFront.from, inFront.to].map((i) => hero.ribbon.samples[i * STEPS]!.s);

  // The CSS gives a shuttle its largest size, so that it is only ever drawn smaller.
  const largest = layout.shots.smash.rest.size;

  let unit = 1;
  let opened: number | null = null;
  let hit = false;
  let landed = false;
  let frame = 0;
  let last = 0;

  /** The shuttle flies cork first; at the end of its way it settles into `rest`. */
  const place = (
    element: HTMLElement,
    { samples, length }: { samples: readonly Sample[]; length: number },
    s: number,
    rest: Rest | null,
    full: number,
  ) => {
    const at = sampleAt(samples, s);
    const settle = rest ? smooth(clamp(1 - (length - s) / (layout.shuttle * 2.4))) : 0;
    const size = mix(layout.shuttle, rest?.size ?? layout.shuttle, settle);
    const heading = (at.angle * Math.PI) / 180;
    // Always from the tip of the ribbon, so that it never lets go of it.
    const end = samples.at(-1)!;
    const x = at.x + mix(Math.cos(heading) * size * 0.34, (rest?.x ?? 0) - end.x, settle);
    const y = at.y + mix(Math.sin(heading) * size * 0.34, (rest?.y ?? 0) - end.y, settle);
    const turn = ((((at.angle - CORK) % 360) + 540) % 360) - 180;
    element.style.transform = `translate(${(x * unit).toFixed(1)}px, ${(y * unit).toFixed(1)}px) translate(-50%, -50%) rotate(${(turn * (1 - settle)).toFixed(2)}deg) scale(${(size / full).toFixed(4)})`;
  };

  const show = () => {
    hero.ribbon.to(hero.now);
    page.ribbon.to(page.now);
    shot.ribbon.to(shot.now);
    const { rest } = layout.shots[chosen];
    if (hit) place(shuttles.shot, shot.ribbon, shot.now, rest, largest);
    else place(shuttles.shot, hero.ribbon, hero.now, null, largest);
    const ahead = !hit && hero.now > front[0]! && hero.now < front[1]!;
    shuttles.shot.dataset.layer = hit || ahead ? 'front' : 'behind';
    shuttles.shot.hidden = hero.now <= 0;
    place(shuttles.page, page.ribbon, page.now, layout.landing, layout.landing.size);
    shuttles.page.hidden = page.now <= 0;
  };
  const burst = () => {
    if (reduced) return;
    impact.animate(
      [
        { opacity: 0, transform: 'scale(0.2)' },
        { opacity: 1, transform: 'scale(1.25)', offset: 0.35 },
        { opacity: 1, transform: 'scale(1)' },
      ],
      { duration: 420, easing: cssEase('expo') },
    );
  };

  const goals = (time: number) => {
    const eye = (share: number) => (window.scrollY + window.innerHeight * share) / unit;
    const begun = opened === null ? 0 : clamp((time - opened) / OPENING);
    const drawn = opening * (1 - (1 - begun) ** 3);
    return {
      hero: hit
        ? hero.ribbon.length
        : opened === null
          ? 0
          : Math.max(drawn, reach(hero.ribbon.samples, keys.hero, eye(EYE.hero))),
      shot: hit ? shot.ribbon.length : 0,
      page: reach(page.ribbon.samples, keys.page, eye(EYE.page)),
      // From the first frame, whose own time can be a moment before `opened`.
      opening: opened !== null && begun < 1,
    };
  };

  const close = (line: { now: number }, goal: number, kind: keyof typeof PULL, dt: number) => {
    const left = goal - line.now;
    const least = LEAST[kind] * layout.width * dt;
    const by = Math.max(Math.abs(left) * (1 - Math.exp(-PULL[kind] * dt)), least);
    line.now = by >= Math.abs(left) ? goal : line.now + Math.sign(left) * by;
    return line.now !== goal;
  };

  const tick = (time: number) => {
    const dt = Math.min(0.05, (time - last) / 1000);
    last = time;
    const goal = goals(time);
    let moving = goal.opening;
    moving = close(hero, goal.hero, 'hero', dt) || moving;
    if (!hit && hero.now >= hero.ribbon.length - 1) {
      hit = true;
      hero.now = hero.ribbon.length;
      sheet.dataset.hit = '';
      burst();
      moving = true;
    }
    moving = close(shot, goal.shot, 'shot', dt) || moving;
    moving = close(page, goal.page, 'page', dt) || moving;
    if (!landed && page.now >= page.ribbon.length - 1) {
      landed = true;
      sheet.dataset.landed = '';
    }
    show();
    frame = moving ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => {
    if (frame || reduced) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  /** Everything where it ends, without the way there. */
  const finish = () => {
    hit = true;
    landed = true;
    for (const each of [hero, shot, page]) each.now = each.ribbon.length;
    sheet.dataset.hit = '';
    sheet.dataset.landed = '';
    show();
  };

  const measure = new ResizeObserver(() => {
    unit = sheet.clientWidth / layout.width;
    show();
    wake();
  });
  unit = sheet.clientWidth / layout.width;
  measure.observe(sheet);
  if (reduced) finish();
  else {
    // Arriving further down (a reload, the breakpoint crossed): what lies above is
    // there already, not drawn while the visitor waits.
    if (window.scrollY > window.innerHeight * 0.5) opened = -OPENING;
    const goal = goals(OPENING);
    if (opened !== null) hero.now = goal.hero;
    page.now = goal.page;
    show();
    window.addEventListener('scroll', wake, { passive: true });
  }

  return {
    open() {
      if (reduced || opened !== null) return;
      opened = performance.now();
      wake();
    },
    shoot(next) {
      if (next === chosen) return;
      chosen = next;
      shot.ribbon.remove();
      shot = line(asFlight(next));
      if (reduced) {
        finish();
        return;
      }
      show();
      if (hit) burst();
      wake();
    },
    dispose() {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', wake);
      measure.disconnect();
      for (const each of [hero, shot, page]) each.ribbon.remove();
      delete sheet.dataset.hit;
      delete sheet.dataset.landed;
    },
  };
}
