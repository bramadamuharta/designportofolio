/**
 * The canvas is one rectangular block of tiles repeated forever in both
 * directions. Every tile has the same cell size, and each column of the block
 * is pushed down by its own offset, which gives the masonry stagger without
 * leaving holes: a column is periodic with the block height, so its last tile
 * in one block meets its first tile in the next exactly one gap apart.
 */

export type Cell = {
  /** Index into the shot list. */
  shot: number;
  /** Position inside the block, px. */
  x: number;
  y: number;
  /** Small rotation, degrees. */
  tilt: number;
};

export type Block = {
  cells: Cell[];
  width: number;
  height: number;
  cellW: number;
  cellH: number;
};

/** Stagger per column as a share of a cell's height; repeats past six columns. */
const STAGGER = [0, 0.42, 0.14, 0.58, 0.28, 0.7];
const TILTS = [1.2, -0.8, 0.5, -1.4, 0.9, -0.4, 1.5, -1.1];

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/** A stride through the list that visits every shot before repeating one. */
function strideFor(count: number) {
  return [7, 5, 3, 2, 1].find((s) => gcd(s, count) === 1) ?? 1;
}

export function layoutBlock(count: number, cellW: number, gap: number): Block {
  // 4:3 cells — the common shape of a presentation shot.
  const cellH = Math.round(cellW * 0.75);
  if (count === 0) return { cells: [], width: 0, height: 0, cellW, cellH };

  // At least three columns and two rows, so even one or two shots tile into a
  // field rather than a row; at most five columns, so a block stays near the
  // width of a screen and every shot appears early.
  const cols = Math.min(5, Math.max(3, count));
  const rows = Math.max(2, Math.ceil(count / cols));

  const stride = strideFor(count);
  const cells: Cell[] = [];
  for (let c = 0; c < cols; c++) {
    const offset = (STAGGER[c % STAGGER.length] ?? 0) * (cellH + gap);
    for (let r = 0; r < rows; r++) {
      // Walk the list diagonally so neighbours, across and down, differ.
      const i = r * cols + c;
      cells.push({
        shot: (i * stride) % count,
        x: c * (cellW + gap),
        y: r * (cellH + gap) + offset,
        tilt: TILTS[(i + c) % TILTS.length] ?? 0,
      });
    }
  }

  return { cells, width: cols * (cellW + gap), height: rows * (cellH + gap), cellW, cellH };
}

/** Margin around the viewport that is kept mounted, px: enough for a fling's first frames. */
const MARGIN = 320;

/** Which blocks cover the viewport plus a margin, for a world offset. */
export function visibleBlocks(
  offsetX: number,
  offsetY: number,
  viewW: number,
  viewH: number,
  block: Pick<Block, 'width' | 'height'>,
) {
  if (block.width === 0 || block.height === 0) return { x0: 0, x1: -1, y0: 0, y1: -1 };
  return {
    x0: Math.floor((-offsetX - MARGIN) / block.width),
    x1: Math.floor((-offsetX + viewW + MARGIN) / block.width),
    y0: Math.floor((-offsetY - MARGIN) / block.height),
    y1: Math.floor((-offsetY + viewH + MARGIN) / block.height),
  };
}
