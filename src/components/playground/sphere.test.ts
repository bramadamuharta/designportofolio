import { describe, expect, it } from 'vitest';
import {
  cellAt,
  CELL,
  coast,
  FRICTION,
  throwSpeed,
  dealSphere,
  globeRadius,
  nearestOf,
  pointUnder,
  readFilters,
  turnTo,
  writeFilters,
} from './sphere';

const DEG = Math.PI / 180;

describe('dealSphere', () => {
  const cells = dealSphere(13);

  it('lays the rows evenly from pole to pole, one of them on the equator', () => {
    const rows = [...new Set(cells.map((cell) => cell.lat))].sort((a, b) => a - b);
    expect(rows).toContain(0);
    expect(rows.at(-1)).toBeCloseTo(-rows[0]!, 9);
    expect(rows[1]! - rows[0]!).toBeCloseTo(CELL.height + CELL.gap, 9);
  });

  it('keeps the cards of a row apart, also at the edge nearer the pole', () => {
    for (const lat of new Set(cells.map((cell) => cell.lat))) {
      const row = cells.filter((cell) => cell.lat === lat);
      const edge = Math.cos(Math.min(Math.abs(lat) + CELL.height / 2, Math.PI / 2));
      const room = (2 * Math.PI * edge) / row.length;
      expect(room).toBeGreaterThanOrEqual(CELL.width);
    }
  });

  it('shows every shot, and never the same one side by side or above itself', () => {
    expect(new Set(cells.map((cell) => cell.shot)).size).toBe(13);
    for (const a of cells) {
      if (Math.abs(a.lat) > 50 * DEG) continue;
      for (const b of cells) {
        if (a === b || a.shot !== b.shot) continue;
        const cos =
          Math.sin(a.lat) * Math.sin(b.lat) +
          Math.cos(a.lat) * Math.cos(b.lat) * Math.cos(a.lon - b.lon);
        // Tiles of a row lie 1.06, 2.12, 3.18 widths apart: past 2.4, two others lie between.
        expect(Math.acos(Math.min(1, cos))).toBeGreaterThan(CELL.width * 2.4);
      }
    }
  });

  it('leaves a little room between the cards, at least 0.012 radians', () => {
    expect(CELL.gap).toBeGreaterThanOrEqual(0.012);
    const row = cells.filter((cell) => cell.lat === 0).sort((a, b) => a.lon - b.lon);
    expect(row[1]!.lon - row[0]!.lon - CELL.width).toBeGreaterThanOrEqual(0.012);
  });

  it('makes every tile 3:2, as most shots are', () => {
    expect(CELL.width / CELL.height).toBeCloseTo(1.5, 9);
  });

  it('fills the whole globe from a single shot', () => {
    expect(dealSphere(1)).toHaveLength(cells.length);
    expect(dealSphere(0)).toHaveLength(0);
  });
});

describe('cellAt', () => {
  const cells = dealSphere(13);

  it('finds the card under a point of the globe, and nothing between two cards', () => {
    const i = cells.findIndex((cell) => cell.lat === 0);
    const { lat, lon } = cells[i]!;
    expect(cellAt(cells, lat, lon)).toBe(i);
    expect(cellAt(cells, lat + CELL.height * 0.45, lon + CELL.width * 0.45)).toBe(i);
    expect(cellAt(cells, lat, lon + 4 * Math.PI)).toBe(i);
    expect(cellAt(cells, lat + CELL.height / 2 + CELL.gap / 2, lon)).toBe(-1);
  });

  it('counts a lifted card larger, so the pointer keeps it over the gap', () => {
    const i = cells.findIndex((cell) => cell.lat === 0);
    const { lat, lon } = cells[i]!;
    const past = lat + CELL.height / 2 + CELL.gap / 2;
    expect(cellAt([cells[i]!], past, lon, 1.16)).toBe(0);
    expect(cellAt([cells[i]!], lat + CELL.height * 0.6, lon, 1.16)).toBe(-1);
  });
});

describe('pointUnder', () => {
  it('is the middle of the globe straight ahead, and nothing beside the globe', () => {
    expect(pointUnder(0, 0, { yaw: 0, pitch: 0 })).toEqual({ lat: 0, lon: 0 });
    expect(pointUnder(1.01, 0, { yaw: 0, pitch: 0 })).toBeNull();
  });

  it('follows the turn of the globe', () => {
    const at = pointUnder(0, 0, { yaw: -0.5, pitch: 0.3 })!;
    expect(at.lon).toBeCloseTo(0.5, 9);
    expect(at.lat).toBeCloseTo(0.3, 9);
    // Right on the screen is east, up is north.
    expect(pointUnder(0.3, 0, { yaw: 0, pitch: 0 })!.lon).toBeGreaterThan(0);
    expect(pointUnder(0, 0.3, { yaw: 0, pitch: 0 })!.lat).toBeGreaterThan(0);
  });
});

describe('turnTo', () => {
  it('brings a card to the front the short way round', () => {
    const to = turnTo({ lat: 0.2, lon: 3 }, { yaw: 3.1, pitch: 0 });
    // −3 is the same turn as 3.2832, which is closer to 3.1.
    expect(to.yaw).toBeCloseTo(2 * Math.PI - 3, 9);
    expect(to.pitch).toBeCloseTo(0.2, 9);
  });
});

describe('nearestOf', () => {
  it('takes the copy of a shot that is closest to the front', () => {
    const cells = [
      { lat: 0, lon: 2, shot: 4 },
      { lat: 0, lon: 0.4, shot: 4 },
      { lat: 0, lon: 0, shot: 1 },
    ];
    expect(nearestOf(cells, 4, { yaw: 0, pitch: 0 })).toBe(1);
    expect(nearestOf(cells, 4, { yaw: -1.9, pitch: 0 })).toBe(0);
    expect(nearestOf(cells, 9, { yaw: 0, pitch: 0 })).toBe(-1);
  });
});

describe('throwSpeed', () => {
  const moves = [
    { time: 0, yaw: 0, pitch: 0 },
    { time: 50, yaw: 0.05, pitch: 0 },
    { time: 120, yaw: 0.2, pitch: 0.01 },
    { time: 170, yaw: 0.3, pitch: 0.02 },
    { time: 200, yaw: 0.36, pitch: 0.02 },
  ];

  it('is the turn over the last tenth of a second before letting go, per second', () => {
    // From the move at 120 ms to the one at 200 ms: 0.16 rad of yaw in 0.08 s.
    const speed = throwSpeed(moves, 210);
    expect(speed.yaw).toBeCloseTo(2, 9);
    expect(speed.pitch).toBeCloseTo(0.125, 9);
  });

  it('is nothing when the hand rested before letting go, or never moved', () => {
    expect(throwSpeed(moves, 290)).toEqual({ yaw: 0, pitch: 0 });
    expect(throwSpeed(moves.slice(0, 1), 10)).toEqual({ yaw: 0, pitch: 0 });
  });
});

describe('coast', () => {
  it('runs down to the slow turn of its own, not to a stop', () => {
    const later = coast({ yaw: 2, pitch: 0.5 }, -0.03, 1 / FRICTION);
    // One time constant on: a third of the way left between the throw and the drift.
    expect(later.yaw).toBeCloseTo(-0.03 + 2.03 / Math.E, 9);
    expect(later.pitch).toBeCloseTo(0.5 / Math.E, 9);
    expect(coast({ yaw: 2, pitch: 0.5 }, -0.03, 60).yaw).toBeCloseTo(-0.03, 6);
  });

  it('glides for well over a second after a throw', () => {
    // Still more than half the throw after half a second.
    expect(coast({ yaw: 2, pitch: 0 }, 0, 0.5).yaw).toBeGreaterThan(1);
  });
});

describe('globeRadius', () => {
  it('outgrows the screen each way, yet leaves its corners to the sky', () => {
    for (const [w, h] of [
      [1440, 900],
      [1920, 1080],
      [1280, 700],
    ] as const) {
      const radius = globeRadius(w, h);
      expect(radius).toBeGreaterThan(w / 2);
      expect(radius).toBeLessThan(Math.hypot(w, h) / 2);
    }
  });
});

describe('filters in the address', () => {
  it('reads them back as written, and leaves the usual ones out', () => {
    expect(writeFilters({ view: 'grid', category: 'all' })).toBe('');
    expect(writeFilters({ view: 'list', category: 'web' })).toBe('?view=list&category=web');
    const params = new URLSearchParams('?view=list&category=web');
    expect(readFilters(params, 'grid')).toEqual({ view: 'list', category: 'web' });
    expect(readFilters(new URLSearchParams('?category=nope'), 'grid')).toEqual({
      view: 'grid',
      category: 'all',
    });
  });

  it('opens on the list when motion is reduced, unless the grid is asked for', () => {
    expect(readFilters(new URLSearchParams(), 'list').view).toBe('list');
    expect(readFilters(new URLSearchParams('?view=grid'), 'list').view).toBe('grid');
    expect(readFilters(new URLSearchParams('?view=globe'), 'list').view).toBe('list');
  });
});
