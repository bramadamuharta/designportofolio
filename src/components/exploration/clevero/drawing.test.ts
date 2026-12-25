import { describe, expect, it } from 'vitest';
import { clock, drawnAt, follow, LENGTH, nextStop, stageOf, TURN } from './drawing';

describe('drawnAt', () => {
  it('starts with an empty sheet and ends in full colour', () => {
    const start = drawnAt(0);
    expect([start.box, start.body, start.handle, start.yellow]).toEqual([0, 0, 0, 0]);
    const end = drawnAt(LENGTH);
    expect([end.body, end.handle, end.yellow, end.pink]).toEqual([1, 1, 1, 1]);
    expect(end.sketch).toBe(0);
  });
  it('leaves the handle to the visitor', () => {
    const turn = drawnAt(TURN.from);
    expect([turn.body, turn.saucer, turn.steam]).toEqual([1, 1, 1]);
    expect(turn.handle).toBe(0);
    expect(drawnAt(276).handle).toBeCloseTo(0.5);
    expect(drawnAt(TURN.to).handle).toBe(1);
  });
  it('is what the three stages say', () => {
    expect(drawnAt(60)).toMatchObject({ box: 1, circle: 1, dashes: 1, body: 0 });
    expect(drawnAt(300)).toMatchObject({ handle: 1, yellow: 0 });
  });
  it('names the stroke the pencil is on', () => {
    expect(drawnAt(100).pen).toBe('body');
    expect(drawnAt(260).pen).toBe('handle');
  });
  it('carries the pencil from one stroke to the next', () => {
    expect(drawnAt(159)).toMatchObject({ last: 'body', pen: 'saucer', air: 0.5 });
    expect(drawnAt(0)).toMatchObject({ last: null, pen: 'box', air: 1 });
  });
});

describe('clock', () => {
  it('writes minutes and seconds', () => {
    expect(clock(0)).toBe('0.00');
    expect(clock(252)).toBe('4.12');
    expect(clock(479.9)).toBe('7.59');
    expect(clock(480)).toBe('8.00');
  });
});

describe('nextStop', () => {
  it('stops at the visitor’s turn, and then at the end', () => {
    expect(nextStop(0)).toBe(252);
    expect(nextStop(251.9)).toBe(252);
    expect(nextStop(252)).toBe(480);
  });
});

describe('stageOf', () => {
  it('is the last stage reached', () => {
    expect(stageOf(59)).toBe(-1);
    expect(stageOf(60)).toBe(0);
    expect(stageOf(299)).toBe(0);
    expect(stageOf(300)).toBe(1);
    expect(stageOf(480)).toBe(2);
  });
});

describe('follow', () => {
  const line = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((x) => [x, 0] as const);
  it('goes along with a hand that stays near the line', () => {
    expect(follow(line, 0, 20, 8)).toBeCloseTo(0.2);
    expect(follow(line, 0.2, 41, -5)).toBeCloseTo(0.4);
  });
  it('never goes back, and never jumps ahead', () => {
    expect(follow(line, 0.4, 10, 0)).toBe(0.4);
    expect(follow(line, 0, 90, 0)).toBe(0);
  });
  it('lets go of a hand that has gone astray', () => {
    expect(follow(line, 0.2, 40, 200)).toBe(0.2);
  });
});
