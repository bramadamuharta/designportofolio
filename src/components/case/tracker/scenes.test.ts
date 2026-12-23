import { describe, expect, it } from 'vitest';
import { trips } from '@/content/school-bus-app';
import { camera, monthDays, scenes, stepTops, wayTo } from './scenes';

describe('stepTops', () => {
  it('puts the next step first, then the current one, then those done', () => {
    // On step 2 of 5, whose card is absent: next 0, current 57, done 114 and 171.
    expect(stepTops(5, 2, false)).toEqual([171, 114, 57, 0, -57]);
  });
  it('makes room for the place card under the current step', () => {
    expect(stepTops(5, 1, true)).toEqual([224, 57, 0, -57, -114]);
  });
  it('puts the last step first, as nothing comes after it', () => {
    expect(stepTops(4, 3, false)).toEqual([171, 114, 57, 0]);
  });
});

describe('camera', () => {
  it('puts the point it looks at in the middle of the open map', () => {
    expect(camera({ x: 207, y: 235, zoom: 1 })).toEqual({ x: 0, y: 0, zoom: 1 });
    expect(camera({ x: 600, y: 400, zoom: 0.5 })).toEqual({ x: -93, y: 35, zoom: 0.5 });
  });
});

describe('monthDays', () => {
  it('starts March 2023 on a Wednesday', () => {
    const days = monthDays(2023, 2);
    expect(days.slice(0, 5)).toEqual([null, null, null, 1, 2]);
    expect(days.at(-1)).toBe(31);
    expect(days).toHaveLength(34);
  });
});

describe('wayTo', () => {
  const [list, state] = scenes.children.beats;
  it('slides a deeper screen over the one before', () => {
    expect(wayTo(list!, state!)).toBe('over');
  });
  it('slides it off again on the way back', () => {
    expect(wayTo(state!, list!)).toBe('back');
  });
  it('dissolves between two beats on the same screen', () => {
    expect(wayTo(scenes.pickup.beats[1]!, scenes.pickup.beats[0]!)).toBe('dissolve');
  });
});

describe('scenes', () => {
  it('skips the same four days as the recordings', () => {
    expect(scenes.calendar.beats.at(-1)!.gone).toEqual([7, 10, 14, 16]);
  });
  it.each(Object.entries(scenes))('%s can be played from start to end', (_, scene) => {
    expect(scene.beats[scene.rest]).toBeDefined();
    for (const beat of scene.beats) {
      expect(beat.for).toBeGreaterThanOrEqual(900);
      if (beat.trip) expect(trips[beat.trip.name][beat.trip.step]).toBeDefined();
      if (beat.tap) {
        expect(beat.tap[0]).toBeLessThan(414);
        expect(beat.tap[1]).toBeLessThan(896);
      }
      // The map never shows its own edge: 414 × 450 points of it are in view.
      if (beat.map) {
        const at = camera(beat.map.look);
        expect(at.x).toBeLessThanOrEqual(0);
        expect(at.y).toBeLessThanOrEqual(0);
        expect(at.x + 1200 * at.zoom).toBeGreaterThanOrEqual(414);
        expect(at.y + 800 * at.zoom).toBeGreaterThanOrEqual(450);
      }
    }
  });
});
