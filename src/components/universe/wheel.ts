/**
 * What a wheel event on the home page means, as a trackpad does everywhere
 * (Brama, 2026-12-18): two fingers swiped turn the system, as a drag does;
 * two fingers pinched zoom; a mouse's wheel zooms.
 */

export type WheelLike = {
  ctrlKey: boolean;
  deltaMode: number;
  deltaX: number;
  deltaY: number;
  /** The old, unstandard delta, still sent by Chrome and Safari: how a trackpad is told apart. */
  wheelDeltaY?: number;
};

export function wheelKind(event: WheelLike): 'zoom' | 'turn' {
  // A pinch comes as a wheel with Ctrl held.
  if (event.ctrlKey) return 'zoom';
  // Counted in lines or pages: a mouse's wheel (Firefox).
  if (event.deltaMode !== 0) return 'zoom';
  if (event.deltaX !== 0) return 'turn';
  // Without the old delta (Firefox in pixels) it is a trackpad.
  if (event.wheelDeltaY === undefined) return 'turn';
  // A trackpad's old delta is exactly three times the new one, the other way;
  // a mouse's comes in steps of 120.
  return event.deltaY !== 0 && event.wheelDeltaY === -3 * event.deltaY ? 'turn' : 'zoom';
}

/**
 * How far a swipe turns the view, radians: as far as dragging the same distance
 * the other way (the content follows the fingers), at the drag's own speed.
 */
export function swipeTurn(deltaX: number, deltaY: number, height: number) {
  return { theta: (Math.PI * deltaX) / height, phi: (Math.PI * deltaY) / height };
}
