import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { animate, useMotionValue } from 'motion/react';
import { DeckFace } from '@/components/deck/DeckFace';
import { placement, RATIO, relOf, settle, stackHeight } from '@/components/deck/stack';
import type { DeckController } from '@/components/deck/useDeck';
import type { DeckCard } from '@/content/deck';
import { deckUi } from '@/content/site';
import { useI18n } from '@/lib/i18n';
import { ease } from '@/lib/motion';

/** Below this many pixels a press is a click, not a drag. */
const DRAG_THRESHOLD = 6;

/**
 * The deck: one stack of cards in perspective that cycles without end.
 *
 * The front card is the one in hand; the cards behind it are the ones already
 * passed, receding up the stage and sinking into the ground colour. Moving on
 * lifts the next card out of the slot at the stage's foot and pushes the whole
 * stack back by one; the rearmost card fades out at the top and comes round
 * again later. Geometry is in stack.ts.
 *
 * Every card's transform is written straight to the DOM from the deck's
 * position on each frame, so a drag or a trackpad scroll moves the stack
 * continuously without re-rendering React.
 *
 * Inputs: the wheel over the stage (elsewhere it scrolls the page on to the
 * gallery), a vertical drag, the arrow keys while a card has focus,
 * a click on a rear card to bring it forward. Only the front card is a
 * reachable control; it opens its sheet.
 */
export function DeckStage({
  cards,
  controller,
  entranceKey,
  reduced,
  onOpen,
  className = '',
}: {
  /** The looped list: the filtered cards, repeated until the stack is full. */
  cards: readonly DeckCard[];
  controller: DeckController;
  /** Changing it replays the entrance, e.g. when the filter changes. */
  entranceKey: string;
  reduced: boolean;
  /** The card, and the front card's face element for the sheet's flight. */
  onOpen: (card: DeckCard, face: HTMLElement | null) => void;
  className?: string;
}) {
  const { t } = useI18n();
  const { progress, target, front, goTo, step } = controller;

  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const veilRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const tiltRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const cardHeight = useRef(0);
  const spread = useMotionValue(reduced ? 1 : 0);

  const count = cards.length;

  /* ---- Layout: place every card from the deck's position ---- */
  const layout = useCallback(() => {
    const position = progress.get();
    const fan = spread.get();
    const height = cardHeight.current;

    cardRefs.current.forEach((card, index) => {
      if (!card) return;
      const p = placement(relOf(position, index, count), fan, height);
      card.style.transform = `translate3d(-50%, ${p.y.toFixed(2)}px, 0) rotateX(${p.tilt.toFixed(2)}deg) scale(${p.scale.toFixed(4)})`;
      card.style.opacity = p.opacity.toFixed(3);
      card.style.zIndex = String(p.z);
      card.style.visibility = p.opacity <= 0.002 ? 'hidden' : 'visible';
      const veil = veilRefs.current[index];
      if (veil) veil.style.opacity = p.veil.toFixed(3);
    });
  }, [count, progress, spread]);

  /* ---- Size: the card is as large as the stage lets the whole stack be ---- */
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => {
      const height = Math.min(stage.clientHeight / stackHeight(), stage.clientWidth / RATIO);
      cardHeight.current = height;
      stage.style.setProperty('--card-h', `${height}px`);
      stage.style.setProperty('--card-w', `${height * RATIO}px`);
      layout();
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [layout]);

  useEffect(() => {
    const offProgress = progress.on('change', layout);
    const offSpread = spread.on('change', layout);
    layout();
    return () => {
      offProgress();
      offSpread();
    };
  }, [layout, progress, spread]);

  /* ---- Entrance: the stack fans up out of the front card ---- */
  useEffect(() => {
    if (reduced) {
      spread.jump(1);
      return;
    }
    spread.jump(0);
    const controls = animate(spread, 1, { duration: 1.1, ease: ease.expo, delay: 0.2 });
    return () => controls.stop();
  }, [entranceKey, reduced, spread]);

  /* ---- Keep focus on the front card as the deck moves under it ---- */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !stage.contains(document.activeElement)) return;
    cardRefs.current[front]?.focus({ preventScroll: true });
  }, [front]);

  /* ---- Wheel: over the stage; a passive listener cannot hold the page still ---- */
  useEffect(() => {
    const area = stageRef.current;
    if (!area) return;
    let gestureStart: number | null = null;
    let idle = 0;
    let stepped = 0;

    const onWheel = (event: WheelEvent) => {
      const raw = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      if (raw === 0) return;
      event.preventDefault();

      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
      const delta = raw * unit;

      if (gestureStart === null) {
        gestureStart = target.current;
        stepped = 0;
      }

      if (reduced) {
        // No travel: one gesture is one card, never a fraction of one.
        stepped += delta;
        if (Math.abs(stepped) > 60) {
          step(Math.sign(stepped));
          stepped = -Math.sign(stepped) * 400;
        }
      } else {
        goTo(target.current + Math.max(-0.7, Math.min(0.7, delta / 260)));
      }

      window.clearTimeout(idle);
      idle = window.setTimeout(() => {
        const start = gestureStart ?? target.current;
        gestureStart = null;
        if (!reduced) goTo(settle(target.current, start));
      }, 140);
    };

    area.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      area.removeEventListener('wheel', onWheel);
      window.clearTimeout(idle);
    };
  }, [goTo, reduced, step, target]);

  /* ---- Drag: vertical, with a pointer or a finger ---- */
  const drag = useRef<{
    id: number;
    startY: number;
    startProgress: number;
    lastY: number;
    lastTime: number;
    velocity: number;
    moving: boolean;
  } | null>(null);
  const suppressClick = useRef(false);

  const resetTilt = () => {
    tiltRefs.current.forEach((node) => {
      if (node) node.style.transform = '';
    });
  };

  /* The front card leans toward the cursor. */
  const tiltFront = (event: PointerEvent<HTMLDivElement>) => {
    const node = tiltRefs.current[front];
    if (!node) return;
    const box = node.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    if (Math.abs(x) > 0.6 || Math.abs(y) > 0.6) {
      node.style.transform = '';
      return;
    }
    node.style.transform = `rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg)`;
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    drag.current = {
      id: event.pointerId,
      startY: event.clientY,
      startProgress: progress.get(),
      lastY: event.clientY,
      lastTime: event.timeStamp,
      velocity: 0,
      moving: false,
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) {
      if (event.pointerType === 'mouse' && !reduced) tiltFront(event);
      return;
    }
    const pulled = current.startY - event.clientY;
    if (!current.moving) {
      if (Math.abs(pulled) < DRAG_THRESHOLD) return;
      current.moving = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      progress.stop();
      resetTilt();
    }
    const span = Math.max(cardHeight.current * 0.9, 120);
    const elapsed = Math.max(event.timeStamp - current.lastTime, 1);
    current.velocity = ((current.lastY - event.clientY) / span / elapsed) * 1000;
    current.lastY = event.clientY;
    current.lastTime = event.timeStamp;
    target.current = current.startProgress + pulled / span;
    if (!reduced) progress.set(target.current);
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    drag.current = null;
    if (!current || !current.moving) return;
    suppressClick.current = true;
    window.setTimeout(() => {
      suppressClick.current = false;
    }, 0);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    // A release after the pointer has rested is not a throw.
    const thrown = event.timeStamp - current.lastTime > 80 ? 0 : current.velocity;
    goTo(settle(target.current + thrown * 0.12, current.startProgress));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault();
      step(1);
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault();
      step(-1);
    }
  };

  const onCardClick = (index: number, card: DeckCard) => {
    if (suppressClick.current) return;
    if (index === front) {
      onOpen(card, tiltRefs.current[index] ?? null);
      return;
    }
    // A rear card: bring it to the front by the shortest way round.
    goTo(Math.round(target.current) - Math.round(relOf(progress.get(), index, count)));
  };

  return (
    <div
      ref={stageRef}
      className={`deck-stage ${className}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onPointerLeave={resetTilt}
      onKeyDown={onKeyDown}
    >
      {cards.map((card, index) => {
        const isFront = index === front;
        return (
          <button
            key={`${entranceKey}-${index}`}
            ref={(node) => {
              cardRefs.current[index] = node;
            }}
            type="button"
            className="deck-card"
            tabIndex={isFront ? 0 : -1}
            aria-hidden={isFront ? undefined : true}
            aria-label={isFront ? `${t(deckUi.open)}: ${t(card.title)}` : undefined}
            onClick={() => onCardClick(index, card)}
          >
            <span
              ref={(node) => {
                tiltRefs.current[index] = node;
              }}
              className="deck-tilt"
            >
              <span className="deck-face">
                <DeckFace card={card} variant="card" eager={index < 3} />
                <span
                  ref={(node) => {
                    veilRefs.current[index] = node;
                  }}
                  className="deck-veil"
                />
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
