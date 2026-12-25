/** Draws `part` of a line (its `pathLength` is 1) and says where its end is. */
export function drawPart(line: SVGPathElement, part: number): DOMPoint {
  line.style.strokeDashoffset = String(1 - part);
  // Nothing of it yet: without this its round end would stand there as a dot.
  line.style.visibility = part > 0 ? '' : 'hidden';
  return line.getPointAtLength(part * line.getTotalLength());
}

export const putAt = (pencil: SVGGElement, x: number, y: number, more = '') =>
  pencil.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})${more}`);

/** Calls `each` with 0 to 1 over `ms`, once a frame, and returns how to stop it. */
export function over(ms: number, each: (t: number) => void, done?: () => void): () => void {
  let start = 0;
  let frame = requestAnimationFrame(function tick(now) {
    start ||= now;
    const t = Math.min(1, (now - start) / ms);
    each(t);
    if (t < 1) frame = requestAnimationFrame(tick);
    else done?.();
  });
  return () => cancelAnimationFrame(frame);
}

export const smooth = (t: number) => t * t * (3 - 2 * t);
