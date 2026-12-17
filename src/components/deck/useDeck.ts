import { useCallback, useEffect, useRef, useState } from 'react';
import { animate, useMotionValue } from 'motion/react';
import { wrap } from './stack';

/** The spring the deck settles with. */
const SPRING = { type: 'spring', stiffness: 210, damping: 28, restDelta: 0.0005 } as const;

/**
 * The deck's one piece of state: a position along an endless loop of cards
 * (see stack.ts). The wheel, a drag and the buttons all drive the same
 * number, and the stack follows it continuously. With reduced motion the
 * position jumps from card to card and never springs.
 */
export function useDeck(length: number, reduced: boolean) {
  const progress = useMotionValue(0);
  const target = useRef(0);
  const [front, setFront] = useState(0);

  useEffect(() => {
    const update = (value: number) => {
      const next = wrap(Math.round(value), length);
      setFront((current) => (current === next ? current : next));
    };
    update(progress.get());
    return progress.on('change', update);
  }, [progress, length]);

  const goTo = useCallback(
    (next: number) => {
      target.current = next;
      if (reduced) {
        progress.jump(Math.round(next));
        return;
      }
      animate(progress, next, SPRING);
    },
    [progress, reduced],
  );

  /** One card on (+1: the next card rises from the slot) or back (-1). */
  const step = useCallback(
    (direction: number) => goTo(Math.round(target.current) + direction),
    [goTo],
  );

  /** Back to the first card, at once: the filter has changed the deck. */
  const reset = useCallback(() => {
    target.current = 0;
    progress.jump(0);
    setFront(0);
  }, [progress]);

  return { progress, target, front, goTo, step, reset };
}

export type DeckController = ReturnType<typeof useDeck>;
