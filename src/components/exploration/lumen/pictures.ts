/** The page's pictures, made in Figma for this design; resized when the site is built. */
const sets = import.meta.glob<string>('/src/assets/explorations/lumen/*.webp', {
  eager: true,
  import: 'default',
  query: '?w=360;720;1200;1800&withoutEnlargement&format=webp&quality=84&as=srcset',
});
const singles = import.meta.glob<string>('/src/assets/explorations/lumen/*.webp', {
  eager: true,
  import: 'default',
  query: '?w=1200&withoutEnlargement&format=webp&quality=84&url',
});
const metas = import.meta.glob<{ width: number; height: number }>(
  '/src/assets/explorations/lumen/*.webp',
  { eager: true, import: 'default', query: '?as=meta:width;height' },
);

export type PictureName =
  | 'light'
  | 'gold'
  | 'coins'
  | 'chip'
  | 'columns'
  | 'laptop'
  | 'sydney'
  | 'tokyo'
  | 'london'
  | 'newyork'
  | 'study'
  | 'switch-on'
  | 'switch-off'
  | 'glow';

export function picture(name: PictureName) {
  const file = `/src/assets/explorations/lumen/${name}.webp`;
  const { width, height } = metas[file]!;
  return { src: singles[file]!, srcSet: sets[file]!, width, height };
}
