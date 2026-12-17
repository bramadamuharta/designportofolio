/**
 * The planet, ring and sky maps (Solar System Scope, CC BY 4.0), written by
 * scripts/space-textures.mjs. Only their URLs are bundled; the scene loads the
 * set it needs: 1k on phones, 2k elsewhere.
 */
import type { PlanetId } from '@/content/site';

export type TextureKey = PlanetId | 'sun' | 'clouds' | 'ring' | 'sky';

const files = import.meta.glob<string>('../../assets/space/*.webp', {
  eager: true,
  import: 'default',
  query: '?url',
});

function url(name: string): string {
  const found = files[`../../assets/space/${name}.webp`];
  if (!found) throw new Error(`Missing texture ${name}.webp in src/assets/space`);
  return found;
}

const keys: ReadonlyArray<Exclude<TextureKey, 'sky'>> = [
  'sun',
  'mercury',
  'venus',
  'earth',
  'clouds',
  'mars',
  'jupiter',
  'saturn',
  'ring',
  'uranus',
  'neptune',
];

export function textureUrls(size: '1k' | '2k'): Record<TextureKey, string> {
  const set = Object.fromEntries(keys.map((key) => [key, url(`${size}-${key}`)]));
  return { ...set, sky: url('sky') } as Record<TextureKey, string>;
}
