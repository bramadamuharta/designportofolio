import { describe, expect, it } from 'vitest';
import { CARDS, cardsAt, endOf, scenes, screens } from './scenes';

describe('the screens of Gotrade', () => {
  it('are green only on the old waiting home and once the account can trade', () => {
    const green = Object.entries(screens).filter(([, screen]) => screen.nav === 'green');
    expect(green.map(([name]) => name)).toEqual(['before', 'ready']);
  });

  it('scroll no further than their own foot', () => {
    expect(endOf('waiting')).toBe(206);
    expect(endOf('before')).toBe(0);
    expect(endOf('ready')).toBe(0);
    for (const [name, scene] of Object.entries(scenes)) {
      for (const beat of scene.beats) {
        expect(beat.y).toBeLessThanOrEqual(endOf(name as keyof typeof scenes));
      }
    }
  });

  it('rest at the top, where the state of the account is written', () => {
    for (const scene of Object.values(scenes)) expect(scene.beats[scene.rest]!.y).toBe(0);
  });
});

describe('the cards about Gotrade', () => {
  it('pass one after the other, four seconds each, once scrolled to', () => {
    const passing = scenes.waiting.beats.filter((beat) => beat.y === 206);
    expect(passing.map((beat) => beat.card)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(passing.every((beat) => beat.for === 4000)).toBe(true);
    expect(CARDS).toBe(6);
  });

  it('lie side by side, a gap of 40 between them', () => {
    expect(cardsAt(0)).toBe(24);
    expect(cardsAt(1)).toBe(-351);
    expect(cardsAt(5)).toBe(-1851);
  });
});
