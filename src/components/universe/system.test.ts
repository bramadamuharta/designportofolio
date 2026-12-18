import { describe, expect, it } from 'vitest';
import {
  bodies,
  buttonDelay,
  distanceOf,
  isOccluded,
  orbitPosition,
  periodOf,
  sizeOf,
  wordDelays,
  type Body,
} from './system';

const circle: Body = {
  id: 'earth',
  radius: 1,
  distance: 20,
  period: 40,
  spin: 1,
  tilt: 0,
  phase: 0,
};

describe('the compressed scale', () => {
  it('gives Earth a radius of 3.1 and Jupiter about twice that', () => {
    expect(sizeOf(6371)).toBe(3.1);
    expect(sizeOf(69911)).toBeCloseTo(6.36, 2);
  });

  it('puts one astronomical unit at 126 and Neptune at 429', () => {
    expect(distanceOf(1)).toBe(126);
    expect(distanceOf(30.07)).toBeCloseTo(429.04, 2);
  });

  it('turns slowly: Earth takes a quarter of an hour, Neptune over three hours', () => {
    expect(periodOf(1)).toBe(900);
    expect(periodOf(164.8)).toBeCloseTo(11553.7, 1);
  });

  it('lists the eight planets from the sun outward', () => {
    expect(bodies.map((body) => body.id)).toEqual([
      'mercury',
      'venus',
      'earth',
      'mars',
      'jupiter',
      'saturn',
      'uranus',
      'neptune',
    ]);
  });

  it('gives only Saturn a ring', () => {
    expect(bodies.filter((body) => body.ring).map((body) => body.id)).toEqual(['saturn']);
  });
});

describe('orbitPosition', () => {
  it('starts on the x axis and is a quarter round at a quarter period', () => {
    expect(orbitPosition(circle, 0)).toEqual([20, 0, 0]);
    const [x, y, z] = orbitPosition(circle, 10);
    expect(x).toBeCloseTo(0, 9);
    expect(y).toBe(0);
    expect(z).toBeCloseTo(20, 9);
  });

  it('keeps every planet on a perfect circle in one plane', () => {
    for (const body of bodies) {
      for (const t of [0, 37, 1000]) {
        const [x, y, z] = orbitPosition(body, t);
        expect(y).toBe(0);
        expect(Math.hypot(x, z)).toBeCloseTo(body.distance, 9);
      }
    }
  });
});

describe('the intro', () => {
  it('lets each word rise 140 ms after the one before it', () => {
    expect(wordDelays(4)).toEqual([250, 390, 530, 670]);
  });

  it('offers the button 1370 ms in, once four words have risen', () => {
    expect(buttonDelay(4)).toBe(1370);
  });
});

describe('isOccluded', () => {
  it('hides a point straight behind the sun', () => {
    expect(isOccluded([0, 0, -50], [0, 0, 50], 6)).toBe(true);
  });

  it('shows a point beside the sun', () => {
    expect(isOccluded([30, 0, -50], [0, 0, 50], 6)).toBe(false);
  });

  it('shows a point between the camera and the sun', () => {
    expect(isOccluded([0, 0, 20], [0, 0, 50], 6)).toBe(false);
  });
});
