import { describe, expect, it } from 'vitest';
import { pdct, queue, standby, stockAt } from '@/content/goldenbird-app';
import { bring, closeUp, countOf, leftOf, onPhone, onTablet, pdctAt, without } from './scenes';

describe('the example data', () => {
  it('adds up', () => {
    expect(countOf(pdct)).toBe(37);
    expect(countOf(stockAt['Sayap 2'])).toBe(23);
    expect(countOf(stockAt['Terminal 2'])).toBe(standby.length);
    for (const [car, count] of Object.entries(stockAt['Terminal 2']))
      expect(standby.filter((s) => s.car === car)).toHaveLength(count);
  });
  it('sends four Innova and two Camry, all of them standing by', () => {
    const six = queue.filter((d) => d.goes);
    expect(six.map((d) => d.car).sort()).toEqual([
      'Camry',
      'Camry',
      'Innova',
      'Innova',
      'Innova',
      'Innova',
    ]);
    expect(six.every((d) => d.status === 'Standby')).toBe(true);
  });
  it('gives every car a plate of its own', () => {
    const plates = [...queue, ...standby].map((c) => c.plate);
    expect(new Set(plates).size).toBe(plates.length);
  });
});

describe('leftOf', () => {
  it('counts down as cars are added', () => {
    expect(leftOf(pdct, { car: 'Innova', count: 0 })).toBe(10);
    expect(leftOf(pdct, { car: 'Innova', count: 4 })).toBe(6);
  });
});

describe('without', () => {
  it('leaves 31 of the 37 once the six have gone', () => {
    const after = without(pdct, [
      { car: 'Innova', count: 4 },
      { car: 'Camry', count: 2 },
    ]);
    expect(after).toEqual({ Innova: 6, Avanza: 9, Alphard: 8, Camry: 4, Ioniq: 4 });
    expect(countOf(pdctAt({ sent: true }))).toBe(31);
  });
});

describe('bring', () => {
  it('shows the whole screen when nothing is looked at', () => {
    expect(bring(undefined)).toEqual({ x: 0, y: 0, zoom: 1 });
  });
  it('puts what is looked at in the middle', () => {
    // Half the width: twice as large, so the middle (700, 500) lands on (720, 478).
    expect(bring({ x: 700, y: 500, width: 720 })).toEqual({ x: -680, y: -522, zoom: 2 });
  });
  it('stops at the edge of the screen', () => {
    expect(bring({ x: 0, y: 956, width: 720 })).toEqual({ x: 0, y: -956, zoom: 2 });
  });
});

describe('closeUp', () => {
  it('goes to what is pressed next', () => {
    const look = { x: 720, y: 505, width: 960 };
    expect(closeUp({ for: 1, view: 'queue', look, tap: [962, 359] })).toEqual({
      x: 962,
      y: 359,
      width: 620,
    });
  });
  it('leans in closer to the driver’s phone, where the scene says', () => {
    const look = { x: 1131, y: 396, width: 560 };
    expect(closeUp({ for: 1, view: 'gate', look, near: [1131, 500], tap: [1, 1] })).toEqual({
      x: 1131,
      y: 500,
      width: 300,
    });
  });
  it('leaves the whole screen whole', () => {
    expect(closeUp({ for: 1, view: 'queue', tap: [1, 1] })).toBeUndefined();
  });
});

describe('the scenes', () => {
  it('rest on a beat they have', () => {
    for (const scene of [...Object.values(onPhone), ...Object.values(onTablet)])
      expect(scene.beats[scene.rest]).toBeDefined();
  });
  it('rest on the request ready to be sent, and on the batch just sent', () => {
    expect(onPhone.request.beats[onPhone.request.rest]).toMatchObject({
      view: 'request',
      lines: [
        { car: 'Innova', count: 4 },
        { car: 'Camry', count: 2 },
      ],
    });
    expect(onTablet.dispatch.beats[onTablet.dispatch.rest]).toMatchObject({ dialog: 'sure' });
  });
});
