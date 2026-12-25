import { cover, type Box } from './cover';
import { cool, makeField, touch, type Field } from './field';
import { rampAt } from './ramp';
import { footprints, lastStep, stepsAt } from './steps';
import { heatOf, paint, type HeatPicture } from './stove';

/** One picture on the page: it warms up as it comes in, and wherever it is touched. */
export interface GlassOptions {
  canvas: HTMLCanvasElement;
  /** The box the picture fills; the glass itself may be larger. */
  slot: HTMLElement;
  /** Where a pointer warms it: more than the glass where words lie over it. */
  area: HTMLElement;
  focus: readonly [x: number, y: number];
  /** Its warmth goes up and down a little, as someone asleep. */
  breathes: boolean;
  /** The footprints in it come one by one. */
  steps: boolean;
  onHot: () => void;
  onCold: () => void;
}
export interface GlassState {
  url: string;
  /** Not to begin yet. */
  wait: boolean;
  warmth: number;
  /** How long a change of warmth takes, ms. */
  pace: number;
}

/** One cell of warmth, in px. */
const CELL = 10;
/** A finger, in px, and how warm it is. */
const FINGER = 58;
const WARM = 0.66;
const PRINT = 0.9;
const RISE = 1500;
const SWAP = [240, 800] as const;
/** The most a glass may be painted with. */
const PIXELS = 1_300_000;
/** Between two frames while nobody touches it, ms. */
const CALM = 32;
/** And while somebody does: sixty a second, on a faster screen too. */
const BUSY = 15;
const BREATH = { every: 125, lasts: 5200, deep: 0.05 };

const smooth = (t: number) => t * t * (3 - 2 * t);

export function makeGlass(options: GlassOptions, first: GlassState) {
  const { canvas, slot, area, focus } = options;
  const target = canvas.getContext('2d', { alpha: false })!;
  let state = first;
  let picture: HeatPicture | null = null;
  let shown = '';
  let field: Field = makeField(1, 1);
  let hidden: Float32Array | null = null;
  let scale = 1;
  let near = false;
  let seen = false;
  let arrived = false;
  let entered = false;
  /** 0 to 1, and which way it is going: `falls` before another picture takes its place. */
  let risen = 0;
  let falls = false;
  let rising: number = RISE;
  let warmth = first.warmth;
  let walked = options.steps ? 0 : lastStep;
  let hot = 0;
  let touchedAt = -1e9;
  let last = 0;
  let frame = 0;
  let gone = false;

  const boxOf = (): Box => {
    const { offsetWidth: w, offsetHeight: h } = canvas;
    const {
      x,
      y,
      w: wide,
      h: high,
    } = cover(
      { x: slot.offsetLeft, y: slot.offsetTop, w: slot.offsetWidth, h: slot.offsetHeight },
      picture!.ratio,
      focus,
    );
    return { x: x / w, y: y / h, w: wide / w, h: high / h };
  };

  const hide = (box: Box) => {
    if (!options.steps || walked >= lastStep) return null;
    const { cols, rows } = field;
    const left = stepsAt(walked);
    hidden ??= new Float32Array(cols * rows);
    hidden.fill(0);
    footprints.forEach(({ x, y, r }, k) => {
      if (!left[k]) return;
      const [cx, cy] = [(box.x + x * box.w) * cols, (box.y + y * box.h) * rows];
      const reach = Math.max(1.6, r * box.w * cols);
      for (let j = Math.max(0, Math.floor(cy - reach)); j < Math.min(rows, cy + reach); j++)
        for (let i = Math.max(0, Math.floor(cx - reach)); i < Math.min(cols, cx + reach); i++) {
          const far = Math.hypot(i + 0.5 - cx, j + 0.5 - cy) / reach;
          const own = left[k]! * Math.max(0, Math.min(1, (1 - far) * 4));
          hidden![j * cols + i] = Math.max(hidden![j * cols + i]!, own);
        }
    });
    return hidden;
  };

  const draw = (now: number) => {
    if (!picture) return;
    const box = boxOf();
    const breath = options.breathes
      ? (BREATH.deep * (Math.cos((now / BREATH.lasts) * 2 * Math.PI) - 1)) / 2
      : 0;
    paint(target, {
      picture,
      box,
      warmth: warmth + breath,
      risen: smooth(risen),
      field,
      hidden: hide(box),
    });
  };

  const step = (now: number) => {
    frame = 0;
    const still = now - touchedAt > 400;
    if (now - last < (still ? CALM : BUSY)) return wake();
    const ms = Math.min(64, now - last);
    last = now;

    if (falls) {
      risen = Math.max(0, risen - ms / SWAP[0]);
      if (!risen) {
        falls = false;
        rising = SWAP[1];
        picture = null;
        void fetchPicture();
        return;
      }
    } else if (entered) risen = Math.min(1, risen + ms / rising);
    if (risen === 1 && walked < lastStep) walked = Math.min(lastStep, walked + ms);
    if (warmth !== state.warmth) {
      const way = Math.sign(state.warmth - warmth);
      warmth += (way * ms) / state.pace;
      if ((state.warmth - warmth) * way <= 0) {
        warmth = state.warmth;
        if (way > 0) options.onHot();
        else options.onCold();
      }
    }
    if (hot) hot = cool(field, ms);
    draw(now);
    const more = risen < 1 || falls || walked < lastStep || hot > 0 || warmth !== state.warmth;
    if (more) wake();
    else if (options.breathes) breathe();
  };

  let breathing = 0;
  const breathe = () => {
    clearTimeout(breathing);
    breathing = window.setTimeout(wake, BREATH.every);
  };
  /** Paints on, unless there is nothing to see. */
  function wake() {
    if (gone || frame || !seen || !entered || !picture) return;
    frame = requestAnimationFrame(step);
  }
  const begin = () => {
    if (!entered && arrived && picture && !state.wait) entered = true;
    last = performance.now();
    wake();
  };

  async function fetchPicture() {
    const { url } = state;
    const got = await heatOf(url).catch(() => null);
    if (gone || !got || url !== state.url || falls) return;
    picture = got;
    shown = url;
    begin();
  }

  /* ── Fingers ── */

  let before: { x: number; y: number } | null = null;
  const warm = (event: PointerEvent, print = false) => {
    if (!entered) return;
    const at = canvas.getBoundingClientRect();
    const x = ((event.clientX - at.left) / at.width) * field.cols;
    const y = ((event.clientY - at.top) / at.height) * field.rows;
    const reach = (FINGER * (print ? 1.25 : 1)) / CELL;
    const from = before ?? { x, y };
    // A quick hand leaves a line, not dots.
    const parts = Math.max(1, Math.ceil(Math.hypot(x - from.x, y - from.y) / (reach / 3)));
    for (let i = 1; i <= parts; i++)
      touch(
        field,
        from.x + ((x - from.x) * i) / parts,
        from.y + ((y - from.y) * i) / parts,
        reach,
        print ? PRINT : WARM,
      );
    before = { x, y };
    const now = performance.now();
    if (!hot) last = now;
    hot = 1;
    touchedAt = now;
    wake();
  };
  const onMove = (event: PointerEvent) => warm(event);
  const onDown = (event: PointerEvent) => {
    before = null;
    warm(event, true);
  };
  const onLeave = () => (before = null);
  area.addEventListener('pointermove', onMove, { passive: true });
  area.addEventListener('pointerdown', onDown, { passive: true });
  area.addEventListener('pointerleave', onLeave, { passive: true });
  area.addEventListener('pointercancel', onLeave, { passive: true });

  /* ── Its size, and whether it is looked at ── */

  const sizes = new ResizeObserver(() => {
    const { offsetWidth: w, offsetHeight: h } = canvas;
    if (!w || !h) return;
    scale = Math.min(window.devicePixelRatio, 1.5, Math.sqrt(PIXELS / (w * h)));
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    field = makeField(Math.ceil(w / CELL), Math.ceil(h / CELL));
    hidden = null;
    hot = 0;
    // Not black while its picture is on the way.
    target.fillStyle = `rgb(${rampAt(0).join()})`; // token-ignore: the page's own ground, from its ramp
    target.fillRect(0, 0, canvas.width, canvas.height);
    draw(performance.now());
  });
  sizes.observe(canvas);
  const coming = new IntersectionObserver(
    ([entry]) => {
      if (near || !entry!.isIntersecting) return;
      near = true;
      coming.disconnect();
      void fetchPicture();
    },
    { rootMargin: '80% 0px' },
  );
  coming.observe(canvas);
  // The footprints are worth waiting for; anything else begins at once.
  const enough = options.steps ? 0.4 : 0.15;
  const inView = new IntersectionObserver(
    ([entry]) => {
      seen = entry!.isIntersecting;
      arrived ||= entry!.intersectionRatio >= enough;
      if (seen) begin();
    },
    { threshold: [0, enough] },
  );
  inView.observe(canvas);

  return {
    set(next: GlassState) {
      state = next;
      if (near && next.url !== shown) {
        if (picture && entered) falls = true;
        else void fetchPicture();
      } else falls = false;
      begin();
    },
    end() {
      gone = true;
      cancelAnimationFrame(frame);
      clearTimeout(breathing);
      sizes.disconnect();
      coming.disconnect();
      inView.disconnect();
      area.removeEventListener('pointermove', onMove);
      area.removeEventListener('pointerdown', onDown);
      area.removeEventListener('pointerleave', onLeave);
      area.removeEventListener('pointercancel', onLeave);
    },
  };
}
