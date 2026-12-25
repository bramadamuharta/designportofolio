import type { Character } from './faces';

/** The page's pictures, made in Figma for this design; resized when the site is built. */
const sets = import.meta.glob<string>('/src/assets/explorations/nefton/*.webp', {
  eager: true,
  import: 'default',
  query: '?w=300;560;840;1024;1892&withoutEnlargement&format=webp&quality=84&as=srcset',
});
const singles = import.meta.glob<string>('/src/assets/explorations/nefton/*.webp', {
  eager: true,
  import: 'default',
  query: '?w=840&withoutEnlargement&format=webp&quality=84&url',
});
const metas = import.meta.glob<{ width: number; height: number }>(
  '/src/assets/explorations/nefton/*.webp',
  { eager: true, import: 'default', query: '?as=meta:width;height' },
);

/** The six, and the tarsier's eyes from near by without their pupils (scripts/nefton-eyes.mjs). */
export type PictureName = Character | 'eyes';

export function picture(name: PictureName) {
  const file = `/src/assets/explorations/nefton/${name}.webp`;
  const { width, height } = metas[file]!;
  return { src: singles[file]!, srcSet: sets[file]!, width, height };
}

/** Where the eyes are, in px down each picture of 1536: the reels line them up. */
export const EYES: Record<Character, number> = {
  orangutan: 543,
  proboscis: 397,
  tarsier: 574,
  gorilla: 652,
  macaque: 543,
  mandrill: 490,
};

/** Where the neck is, as a share of the height: above it a head stands out of its ring. */
export const NECK: Record<Character, number> = {
  orangutan: 0.61,
  proboscis: 0.56,
  tarsier: 0.535,
  gorilla: 0.53,
  macaque: 0.59,
  mandrill: 0.61,
};
