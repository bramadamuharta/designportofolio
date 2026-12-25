import type { CarKey } from './wheels';

/** The page's pictures, made in Figma for this design; resized when the site is built. */
const sets = import.meta.glob<string>('/src/assets/explorations/redline/{room,car}-*.webp', {
  eager: true,
  import: 'default',
  query: '?w=800;1536;1912&withoutEnlargement&format=webp&quality=84&as=srcset',
});
const files = import.meta.glob<string>('/src/assets/explorations/redline/*.{webp,svg}', {
  eager: true,
  import: 'default',
  query: '?url',
});

type Part = 'room' | 'letters' | 'floor' | 'car' | 'wheels' | 'logo';
const path = (part: Part, key: CarKey) =>
  `/src/assets/explorations/redline/${part}-${key}.${part === 'logo' ? 'svg' : 'webp'}`;

export const picture = (part: Part, key: CarKey) => ({
  src: files[path(part, key)]!,
  srcSet: sets[path(part, key)],
});
export const shade = files['/src/assets/explorations/redline/shade.webp']!;

/**
 * How wide each name stands, in units of the Figma frame; the size of the maker's sign and
 * how far it hangs above the letters.
 */
export const names: Record<
  CarKey,
  { wide: number; sign: readonly [wide: number, tall: number, gap: number] }
> = {
  mazda3: { wide: 1160, sign: [77.5, 62, 70] },
  rs5: { wide: 1000, sign: [133, 46, 66] },
  urus: { wide: 1120, sign: [68.6, 80, 50] },
  gt3rs: { wide: 1140, sign: [65.5, 84, 50] },
  supra: { wide: 1140, sign: [91.3, 62, 61] },
};
