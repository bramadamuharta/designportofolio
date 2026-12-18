import { useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { entranceAt, hiddenShare, nearestTo, offsetOf, poseAt, settleOn } from './stack';

/** How long the scroll must be quiet before the deck settles on a card, ms. */
const QUIET = 140;

/**
 * Rounds of the list on either side of where the page starts. The scrolling
 * never reaches them: it is put back in the middle whenever it rests, and on
 * the way if it has come half as far.
 */
const ROUNDS = 40;

/**
 * The List view: one large card, and behind it a narrow edge of the ones
 * before it above and of the ones to come below (Brama, 2026-12-17, after
 * dylanblaty.com). Scrolling on, the card in front lifts away and slips behind
 * while the next one swings out from below and takes its place, round and round
 * without an end in either direction.
 *
 * The scrolling is the page's own: a tall section holds a stage that sticks to
 * the screen, so touch, trackpad and keyboard work as anywhere. Moving the page
 * by whole rounds of the list changes nothing on screen, which is how it never
 * runs out. The cards are moved by hand, off React, and only while something
 * is moving.
 */
export function Deck({
  cards,
  startAt,
}: {
  /** `repeat` marks a card shown again to fill the ring: seen, but not read or tabbed to. */
  cards: ReadonlyArray<{ key: string; node: ReactNode; repeat: boolean }>;
  /** Where the page was scrolled when the visitor left it; null plays the entrance. */
  startAt: number | null;
}) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLUListElement>(null);
  const holders = useRef<Array<HTMLLIElement | null>>([]);
  const goTo = useRef<(i: number) => void>(() => {});
  const front = useRef(0);
  const count = cards.length;

  useLayoutEffect(() => {
    const middle = ROUNDS * count;
    const measure = () =>
      (section.current!.offsetHeight - stage.current!.offsetHeight) / (2 * middle);
    let step = measure();
    const scrolled = () => window.scrollY / step;

    // With nothing to come back to, the first card comes in by itself and the
    // others slide out from behind it (`entranceAt`); the deck does not turn.
    window.scrollTo(0, startAt ?? middle * step);
    let place = startAt === null ? middle : scrolled();
    let rested = Math.round(place);
    /** When the entrance began; null once it is over, or with none to play. */
    let began: number | null = startAt === null ? -1 : null;
    let entrance = { front: 1, behind: 1 };
    let frame = 0;
    let last = 0;
    let quiet = 0;
    let touching = false;
    /** On the way to a card by itself, until a wheel or a finger takes over. */
    let sliding = false;
    /** The pointer over the card in front, −1 to 1 each way, and the lean that follows it. */
    const pointer = { x: 0, y: 0 };
    const lean = { x: 0, y: 0 };

    /** Back to the middle by whole rounds, which nobody can see. */
    const recentre = () => {
      const away = Math.round((scrolled() - middle) / count) * count;
      if (!away) return;
      place -= away;
      rested -= away;
      window.scrollTo({ top: window.scrollY - away * step, behavior: 'instant' });
    };

    const draw = () => {
      front.current = ((Math.round(place) % count) + count) % count;
      const ahead = offsetOf(front.current, place, count);
      const edge = poseAt(ahead, count).peek;
      const rest = 1 - Math.min(1, Math.abs(Math.sin(Math.PI * ahead)) * 1.6);
      holders.current.slice(0, count).forEach((holder, i) => {
        if (!holder) return;
        const offset = offsetOf(i, place, count);
        const pose = poseAt(offset, count);
        const { lift, scale, tilt, dim, show } = pose;
        const away = Math.abs(offset);
        const back = away >= 1;
        // Entering, a card behind starts with its edge tucked under the front
        // one (its lift already lines the two up) and slides out to it.
        const peek = pose.peek * (i === front.current ? 1 : entrance.behind);
        const coming = i === front.current ? entrance.front : entrance.behind;
        // Further back it sinks into the dark; while two pass it is gone.
        const light = show * (1 - dim) * (back ? rest : 1) * coming;
        if (light === 0) {
          if (holder.style.visibility !== 'hidden') {
            holder.style.visibility = 'hidden';
            holder.removeAttribute('data-front');
          }
          return;
        }
        // The card in front leans a little toward the pointer.
        const near = Math.max(0, 1 - away * 2);
        const style = holder.style;
        const turnX = tilt - lean.y * 2.4 * near;
        const turnY = lean.x * 3.2 * near;
        // A card that stands straight is cheaper to cut than one in perspective.
        const turned =
          Math.abs(turnX) + Math.abs(turnY) > 0.01
            ? ` perspective(1800px) rotateX(${turnX}deg) rotateY(${turnY}deg)`
            : '';
        // The card in front rises a little into its place as it comes in.
        const rise = i === front.current ? (1 - entrance.front) * 2 : 0;
        const grow = i === front.current ? 0.97 + 0.03 * entrance.front : 1;
        style.transform = `translate3d(0, calc(${lift * 100}% + var(--peek) * ${peek} + ${rise}rem), 0)${turned} scale(${scale * grow})`;
        style.opacity = String(light);
        style.zIndex = String(100 - Math.round(away * 20));
        style.visibility = '';
        style.pointerEvents = show < 0.5 ? 'none' : '';
        // Only what stands out from behind the card in front is drawn. The
        // cards further back keep to their edge, and are gone while two pass.
        const hidden = back ? 1 : hiddenShare(offset, ahead, count);
        const past = Math.abs(back ? peek : peek - edge);
        const cut = `calc(${hidden * 100}% - var(--peek) * ${past} - 0.25rem)`;
        style.clipPath =
          i === front.current
            ? ''
            : offset > 0
              ? `inset(${cut} -8rem -8rem)`
              : `inset(-8rem -8rem ${cut})`;
        // The devices move against the card; nothing else on it may change here.
        const devices = holder.querySelector<HTMLElement>('.work-devices');
        if (devices && !back) {
          devices.style.opacity = String(Math.min(1, (1 - away) * 3));
          devices.style.setProperty('--offset', offset.toFixed(4));
          devices.style.setProperty('--lean-x', (lean.x * near).toFixed(3));
          devices.style.setProperty('--lean-y', (lean.y * near).toFixed(3));
        } else if (devices) devices.style.opacity = '0';
        holder.toggleAttribute('data-back', away > 0.8);
        holder.toggleAttribute('data-front', i === front.current && away < 0.45);
      });
    };

    const tick = (now: number) => {
      if (began === -1) began = now;
      if (began !== null) {
        entrance = entranceAt(now - began);
        if (entrance.behind === 1) began = null;
      }
      const target = scrolled();
      // Fallen behind by whole rounds (a throw, or the page put elsewhere):
      // skip them, they all look the same.
      place += Math.trunc((target - place) / count) * count;
      const delta = Math.min(0.05, (now - last) / 1000);
      last = now;
      place += (target - place) * (1 - Math.exp(-delta * 9));
      const follow = 1 - Math.exp(-delta * 7);
      lean.x += (pointer.x - lean.x) * follow;
      lean.y += (pointer.y - lean.y) * follow;
      const level = Math.abs(pointer.x - lean.x) + Math.abs(pointer.y - lean.y) < 0.004;
      const arrived = Math.abs(target - place) < 0.0008;
      if (arrived) place = target;
      const still = arrived && level && began === null;
      draw();
      frame = still ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const slideTo = (i: number) => {
      rested = i;
      sliding = true;
      window.scrollTo({ top: rested * step, behavior: 'smooth' });
    };
    goTo.current = (i) => slideTo(nearestTo(i, rested, count));

    const settle = () => {
      if (touching) return;
      const at = scrolled();
      // A slide that stalled goes on to its card; only the visitor changes its mind.
      const on = sliding ? rested : settleOn(at, rested);
      if (Math.abs(at - on) > 0.005) slideTo(on);
      else {
        sliding = false;
        rested = on;
        recentre();
      }
    };
    const onScroll = () => {
      if (!touching && Math.abs(scrolled() - middle) > middle / 2) recentre();
      wake();
      clearTimeout(quiet);
      quiet = window.setTimeout(settle, QUIET);
    };
    // The same card stays in front when the screen changes its height.
    const onResize = () => {
      const next = measure();
      if (next === step) return;
      step = next;
      place = rested;
      window.scrollTo({ top: rested * step, behavior: 'instant' });
      onScroll();
    };
    const onTouch = (event: TouchEvent) => {
      touching = event.touches.length > 0;
      sliding = false;
      if (!touching) onScroll();
    };
    const onWheel = () => {
      sliding = false;
    };
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const holder = holders.current[front.current];
      const over = holder?.contains(event.target as Node);
      pointer.x = over ? (event.clientX / window.innerWidth) * 2 - 1 : 0;
      pointer.y = over ? (event.clientY / window.innerHeight) * 2 - 1 : 0;
      wake();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      const to = {
        ArrowDown: rested + 1,
        PageDown: rested + 1,
        ArrowUp: rested - 1,
        PageUp: rested - 1,
        Home: nearestTo(0, rested, count),
        End: nearestTo(count - 1, rested, count),
      }[event.key];
      if (to === undefined) return;
      event.preventDefault();
      slideTo(to);
    };

    if (began !== null) entrance = entranceAt(0);
    draw();
    wake();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouch, { passive: true });
    window.addEventListener('touchend', onTouch, { passive: true });
    window.addEventListener('touchcancel', onTouch, { passive: true });
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(quiet);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouch);
      window.removeEventListener('touchend', onTouch);
      window.removeEventListener('touchcancel', onTouch);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('keydown', onKey);
    };
    // The place to come back to is read once, on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  /* A click on a card further back brings it forward instead of opening it.
     Listened to on the way down, before the card's own link hears it. */
  useEffect(() => {
    const list = stage.current!;
    const onClick = (event: MouseEvent) => {
      const i = holders.current.findIndex((holder) => holder?.contains(event.target as Node));
      if (i < 0 || i === front.current || event.metaKey || event.ctrlKey) return;
      event.preventDefault();
      event.stopPropagation();
      goTo.current(i);
    };
    list.addEventListener('click', onClick, true);
    return () => list.removeEventListener('click', onClick, true);
  }, []);

  return (
    <section
      ref={section}
      className="work-deck"
      style={{ '--steps': 2 * ROUNDS * count } as CSSProperties}
    >
      <ul ref={stage} className="work-stage">
        {cards.map((card, i) => (
          <li
            key={card.key}
            ref={(node) => {
              holders.current[i] = node;
            }}
            className="work-holder"
            aria-hidden={card.repeat || undefined}
            // Tabbing to a card brings it forward; a click does so by itself.
            onFocus={(event) => {
              if (event.target.matches(':focus-visible')) goTo.current(i);
            }}
          >
            {card.node}
          </li>
        ))}
      </ul>
    </section>
  );
}
