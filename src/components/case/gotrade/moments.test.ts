import { describe, expect, it } from 'vitest';
import { journey, stepStates, type MomentName } from './moments';

const moment = (name: MomentName) => journey.find((one) => one.name === name)!;

describe('the way of an account', () => {
  it('goes from signing up to trading, then asks what happens if it is refused', () => {
    expect(journey.map((one) => one.name)).toEqual([
      'signed',
      'checked',
      'approved',
      'pending',
      'ready',
      'question',
      'rejected',
      'refunding',
      'refunded',
    ]);
  });

  it('takes its three steps one after the other', () => {
    expect(stepStates(moment('signed'))).toEqual(['done', 'ahead', 'ahead']);
    expect(stepStates(moment('checked'))).toEqual(['done', 'now', 'ahead']);
    expect(stepStates(moment('approved'))).toEqual(['done', 'done', 'now']);
    expect(stepStates(moment('pending'))).toEqual(['done', 'done', 'now']);
    expect(stepStates(moment('ready'))).toEqual(['done', 'done', 'done']);
  });

  it('is refused at the second step, and stays refused while the money goes back', () => {
    expect(stepStates(moment('question'))).toEqual(['done', 'now', 'ahead']);
    for (const name of ['rejected', 'refunding', 'refunded'] as const)
      expect(stepStates(moment(name))).toEqual(['done', 'failed', 'ahead']);
  });

  it('moves the rocket forward until the account can trade, to where the screens have it', () => {
    const way = journey.slice(0, 5).map((one) => one.rocket);
    expect(way).toEqual([55.5, 196, 266.5, 304.5, 420]);
    expect(moment('rejected').rocket).toBe(73.5);
  });

  it('is green only once the account can trade', () => {
    expect(journey.filter((one) => one.screen === 'ready').map((one) => one.name)).toEqual([
      'ready',
    ]);
  });

  it('leaves time to read each moment, and is over in less than forty seconds', () => {
    for (const one of journey) expect(one.for).toBeGreaterThanOrEqual(3000);
    expect(journey.reduce((sum, one) => sum + one.for, 0)).toBeLessThan(40000);
  });
});
