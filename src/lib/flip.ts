/**
 * Geometry for FLIP flights (First, Last, Invert, Play): a sheet that flies
 * from where something sits on the page to where it opens, and back. Used by
 * the hero note and the career card; pure, so it is tested in flip.test.ts.
 */

/** A box by its centre and size. The size may differ from the rect's when the
    element is tilted: a rect grows with the tilt, the element does not. */
export type Box = { cx: number; cy: number; w: number; h: number };

type Rect = { left: number; top: number; width: number; height: number };

/** The box of a rect, optionally with the element's untilted size. */
export function centreOf(rect: Rect, w = rect.width, h = rect.height): Box {
  return { cx: rect.left + rect.width / 2, cy: rect.top + rect.height / 2, w, h };
}

/** The move and scale that put an element laid out at `to` exactly over `from`. */
export function invert(from: Box, to: Box) {
  return {
    x: from.cx - to.cx,
    y: from.cy - to.cy,
    scaleX: from.w / to.w,
    scaleY: from.h / to.h,
  };
}

/**
 * How much a sheet may grow when opened: up to `max`, and no further than
 * `width` and `height` (shares of the screen) allow.
 */
export function fitScale(
  size: { w: number; h: number },
  view: { width: number; height: number },
  limit: { max: number; width: number; height: number },
) {
  return Math.min(
    limit.max,
    (view.width * limit.width) / size.w,
    (view.height * limit.height) / size.h,
  );
}
