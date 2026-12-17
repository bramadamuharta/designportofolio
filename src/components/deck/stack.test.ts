import { describe, expect, it } from 'vitest';
import { interleave, loopOf, placement, relOf, settle, stackHeight, wrap } from './stack';

describe('wrap', () => {
  it('keeps a value inside 0..length, either way round', () => {
    expect(wrap(9, 8)).toBe(1);
    expect(wrap(-1, 8)).toBe(7);
    expect(wrap(16, 8)).toBe(0);
  });
});

describe('relOf', () => {
  // Deck of 8, position 0: card 0 is in front, card 7 directly behind it,
  // card 1 waits below the front (it is the next to rise).
  it('puts the card at the position in front', () => {
    expect(relOf(0, 0, 8)).toBe(0);
    expect(relOf(3, 3, 8)).toBe(0);
  });
  it('puts the cards already passed behind it', () => {
    expect(relOf(0, 7, 8)).toBe(1);
    expect(relOf(0, 6, 8)).toBe(2);
  });
  it('puts the next card just below the front', () => {
    expect(relOf(0, 1, 8)).toBe(-1);
    expect(relOf(0.5, 1, 8)).toBe(-0.5);
  });
  it('carries on past the end without a seam', () => {
    expect(relOf(8, 0, 8)).toBe(0);
    expect(relOf(9, 1, 8)).toBe(0);
    expect(relOf(-1, 7, 8)).toBe(0);
  });
});

describe('placement', () => {
  it('sets the front card down whole', () => {
    expect(placement(0, 1, 200)).toEqual({ y: 0, scale: 1, tilt: 0, opacity: 1, veil: 0, z: 1000 });
  });
  it('lifts the card behind by the first gap and shrinks it one step', () => {
    const behind = placement(1, 1, 200);
    expect(behind.y).toBeCloseTo(-94); // 0.47 of the card's height
    expect(behind.scale).toBeCloseTo(0.915);
    expect(behind.veil).toBeCloseTo(0.1);
    expect(behind.z).toBe(900);
  });
  it('holds the next card in the slot below, upright and whole', () => {
    const below = placement(-1, 1, 200);
    expect(below.y).toBe(228); // the card's height plus 28px, out of the slot
    expect(below.opacity).toBe(1);
    expect(below.z).toBe(1100);
  });
  it('fades the rearmost card out at the top', () => {
    expect(placement(5, 1, 200).opacity).toBe(1);
    expect(placement(5.5, 1, 200).opacity).toBeCloseTo(0.5);
    expect(placement(6, 1, 200).opacity).toBe(0);
  });
  it('stacks every card on the front one before the deck fans out', () => {
    expect(placement(3, 0, 200).y).toBe(0);
    expect(placement(3, 0, 200).scale).toBe(1);
  });
});

describe('stackHeight', () => {
  it('is the card plus every visible gap and a little room', () => {
    expect(stackHeight()).toBeCloseTo(2.571, 2);
  });
});

describe('settle', () => {
  it('rounds to the nearest card with no movement', () => {
    expect(settle(3.4, 3.4)).toBe(3);
  });
  it('counts a small nudge forward as a request for the next card', () => {
    expect(settle(3.25, 3)).toBe(4);
  });
  it('counts a small nudge back as a request for the previous card', () => {
    expect(settle(2.75, 3)).toBe(2);
  });
  it('ignores a nudge too small to mean anything', () => {
    expect(settle(3.1, 3)).toBe(3);
  });
});

describe('loopOf', () => {
  it('repeats a short list until it fills the loop', () => {
    expect(loopOf(['a', 'b', 'c'], 8)).toEqual(['a', 'b', 'c', 'a', 'b', 'c', 'a', 'b', 'c']);
  });
  it('leaves a long list as it is', () => {
    expect(loopOf(['a', 'b', 'c'], 2)).toEqual(['a', 'b', 'c']);
  });
  it('gives nothing for nothing', () => {
    expect(loopOf([], 8)).toEqual([]);
  });
});

describe('interleave', () => {
  it('deals one from each group in turn', () => {
    expect(interleave([['w1', 'w2'], ['j1'], ['m1', 'm2', 'm3']])).toEqual([
      'w1',
      'j1',
      'm1',
      'w2',
      'm2',
      'm3',
    ]);
  });
});
