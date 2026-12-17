import { describe, expect, it } from 'vitest';
import {
  bodies,
  distanceOf,
  fitCamera,
  introLength,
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
  eccentricity: 0,
  inclination: 0,
  period: 40,
  spin: 1,
  tilt: 0,
  phase: 0,
};

describe('the compressed scale', () => {
  it('shrinks a planet by the square root of its radius', () => {
    expect(sizeOf(6371)).toBeCloseTo(0.8834, 4);
    expect(sizeOf(69911)).toBeCloseTo(2.9264, 3);
  });

  it('puts one astronomical unit at 22 and Neptune at 93.74', () => {
    expect(distanceOf(1)).toBe(22);
    expect(distanceOf(30.07)).toBeCloseTo(93.74, 2);
  });

  it('gives Earth a 24 second year and Neptune 308 seconds', () => {
    expect(periodOf(1)).toBe(24);
    expect(periodOf(164.8)).toBeCloseTo(308.1, 1);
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

  it('tips the orbit up out of the plane by its inclination', () => {
    const [x, y, z] = orbitPosition({ ...circle, inclination: Math.PI / 2 }, 10);
    expect(x).toBeCloseTo(0, 9);
    expect(y).toBeCloseTo(20, 9);
    expect(z).toBeCloseTo(0, 9);
  });

  it('is nearest the sun at its starting angle on an eccentric orbit', () => {
    const [x] = orbitPosition({ ...circle, eccentricity: 0.5 }, 0);
    expect(x).toBeCloseTo(10, 9); // a(1 - e²)/(1 + e) = 20 · 0.75 / 1.5
  });
});

describe('the intro', () => {
  it('lets each word rise 140 ms after the one before it', () => {
    expect(wordDelays(4)).toEqual([250, 390, 530, 670]);
  });

  it('lands the camera 3770 ms in for four words', () => {
    expect(introLength(4)).toBe(3770);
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

describe('fitCamera', () => {
  it('frames the whole system across the narrower side', () => {
    expect(fitCamera(1.6).fov).toBe(40);
    expect(fitCamera(1.6).distance).toBeCloseTo(279.5, 1);
    expect(fitCamera(0.46).distance).toBeCloseTo(607.7, 1);
  });
});
