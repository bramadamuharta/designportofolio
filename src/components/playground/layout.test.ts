import { describe, expect, it } from 'vitest';
import { layoutBlock, visibleBlocks } from '@/components/playground/layout';

describe('layoutBlock', () => {
  it('lays out no cells for no shots', () => {
    expect(layoutBlock(0, 400, 24).cells).toEqual([]);
  });

  it('uses 4:3 cells and sizes the block to whole columns and rows', () => {
    // 13 shots: 5 columns, 3 rows; a cell is 400 × 300, a step 424 × 324.
    const block = layoutBlock(13, 400, 24);
    expect([block.cellW, block.cellH]).toEqual([400, 300]);
    expect([block.width, block.height]).toEqual([5 * 424, 3 * 324]);
    expect(block.cells).toHaveLength(15);
  });

  it('shows every shot at least once in a block', () => {
    const shown = new Set(layoutBlock(13, 400, 24).cells.map((cell) => cell.shot));
    expect([...shown].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  });

  it('never puts the same shot next to itself, across or down', () => {
    const { cells } = layoutBlock(13, 400, 24);
    const at = new Map(cells.map((cell) => [`${cell.x}`, [] as number[]]));
    for (const cell of cells) at.get(`${cell.x}`)!.push(cell.shot);
    const columns = [...at.values()];
    for (const column of columns)
      for (let r = 1; r < column.length; r++) expect(column[r]).not.toBe(column[r - 1]);
    for (let c = 1; c < columns.length; c++)
      for (let r = 0; r < columns[c]!.length; r++)
        expect(columns[c]![r]).not.toBe(columns[c - 1]![r]);
  });

  it('tiles even one shot into a field of three columns and two rows', () => {
    const block = layoutBlock(1, 400, 24);
    expect(block.cells).toHaveLength(6);
    expect(block.cells.every((cell) => cell.shot === 0)).toBe(true);
  });
});

describe('visibleBlocks', () => {
  const block = { width: 2000, height: 972 };

  it('covers the viewport plus a 320px margin on every side', () => {
    // x: -320 … 1320 → blocks -1 … 0; y: -320 … 1120 → blocks -1 … 1.
    expect(visibleBlocks(0, 0, 1000, 800, block)).toEqual({ x0: -1, x1: 0, y0: -1, y1: 1 });
  });

  it('follows the world offset as the canvas is panned', () => {
    // Panned 3000px left: x runs 2680 … 4320 → blocks 1 … 2.
    expect(visibleBlocks(-3000, 0, 1000, 800, block)).toMatchObject({ x0: 1, x1: 2 });
  });

  it('returns an empty range for an empty block', () => {
    const range = visibleBlocks(0, 0, 1000, 800, { width: 0, height: 0 });
    expect(range.x1).toBeLessThan(range.x0);
  });
});
