import { describe, expect, it } from 'vitest';
import { fingerAt, flows, lastOf, layersAt, screens, visitOf, type Flow } from './flows';
import { SCREEN } from './reading';

const all = Object.entries(flows) as [string, { beats: Flow }][];

describe('the two ways through an order', () => {
  it('goes from finding an option to the order being in', () => {
    const path = (flow: Flow) =>
      flow.map((beat) => beat.screen).filter((name, i, names) => name !== names[i - 1]);
    expect(path(flows.basic.beats)).toEqual(['stock', 'list', 'order', 'buy', 'bought']);
    expect(path(flows.advanced.beats)).toEqual([
      ...['advanced', 'chosen', 'multi', 'type', 'multi', 'review', 'sent'],
    ]);
  });

  it.each(all)('%s takes its six steps in order, each long enough to read', (_, { beats }) => {
    const steps = beats.map((beat) => beat.step);
    expect([...new Set(steps)]).toEqual([0, 1, 2, 3, 4, 5]);
    expect(steps).toEqual([...steps].sort());
    for (const step of new Set(steps)) {
      const time = beats.filter((b) => b.step === step).reduce((sum, b) => sum + b.for, 0);
      expect(time).toBeGreaterThanOrEqual(3400);
    }
  });

  it.each(all)('%s presses inside the screen and never scrolls past its end', (_, { beats }) => {
    for (const { screen, scroll = 0, tap, drag } of beats) {
      for (const [x, y] of [tap, drag].filter((at) => at !== undefined)) {
        expect(x > 0 && x < SCREEN.width).toBe(true);
        expect(y > 0 && y < SCREEN.height).toBe(true);
      }
      expect(scroll).toBeLessThanOrEqual(screens[screen].height - SCREEN.height);
    }
  });

  it('counts a screen once while it only scrolls, and again when it is come back to', () => {
    expect(flows.basic.beats.map((_, i) => visitOf(flows.basic.beats, i))).toEqual([
      0, 1, 1, 2, 3, 3, 4,
    ]);
    // The order, its menu, and the order again.
    expect(visitOf(flows.advanced.beats, 3)).toBe(2);
    expect(visitOf(flows.advanced.beats, 5)).toBe(4);
  });

  it('brings a screen in over the one before, which stays as it was left', () => {
    const at = (index: number, round = 0) =>
      layersAt(flows.basic.beats, index, round).map(({ key, beat, way }) => [
        ...[key, beat.screen, beat.scroll ?? 0, way],
      ]);
    expect(at(0)).toEqual([['0-0', 'stock', 0, 'still']]);
    expect(at(1)).toEqual([
      ['0-0', 'stock', 0, 'still'],
      ['0-1', 'list', 0, 'fade'],
    ]);
    // Scrolled, it is still the same screen, over the same one.
    expect(at(2)).toEqual([
      ['0-0', 'stock', 0, 'still'],
      ['0-1', 'list', 188, 'fade'],
    ]);
    expect(at(3)).toEqual([
      ['0-1', 'list', 188, 'fade'],
      ['0-2', 'order', 0, 'push'],
    ]);
    // Starting again, over the last screen of the round before.
    expect(at(0, 1)).toEqual([
      ['0-4', 'bought', 0, 'push'],
      ['1-0', 'stock', 0, 'fade'],
    ]);
  });

  it('keeps the finger where it last pressed, and starts it where it presses first', () => {
    expect(fingerAt(flows.basic.beats, 0)).toEqual([140, 190]);
    expect(fingerAt(flows.basic.beats, 1)).toEqual([140, 190]);
    expect(fingerAt(flows.advanced.beats, 0)).toEqual([46, 420]);
  });

  it('shows each step, standing still, as it ends', () => {
    expect(lastOf(flows.basic.beats, 2)).toMatchObject({ screen: 'list', scroll: 188 });
    expect(lastOf(flows.advanced.beats, 2).screen).toBe('type');
  });
});
