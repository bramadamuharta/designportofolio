/**
 * Something that looks like the code at the gate, 37 squares a side, and leads
 * nowhere: the three corners a camera looks for, the rest filled by a fixed
 * sum. One path, so it is drawn once.
 */
const SIDE = 37;

function corner(x: number, y: number) {
  for (const [cx, cy] of [
    [0, 0],
    [SIDE - 7, 0],
    [0, SIDE - 7],
  ] as const) {
    const dx = x - cx;
    const dy = y - cy;
    if (dx < -1 || dy < -1 || dx > 7 || dy > 7) continue;
    const ring = Math.max(Math.abs(dx - 3), Math.abs(dy - 3));
    return ring === 3 || ring < 2;
  }
  return null;
}

let seed = 7;
export const qr = Array.from({ length: SIDE * SIDE }, (_, i) => {
  const x = i % SIDE;
  const y = Math.floor(i / SIDE);
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return (corner(x, y) ?? seed / 2147483648 < 0.5) ? `M${x} ${y}h1v1h-1z` : '';
}).join('');
