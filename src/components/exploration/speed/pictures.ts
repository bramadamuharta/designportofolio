/** The page's pictures, made in Figma for this design; resized when the site is built. */
const sets = import.meta.glob<string>('/src/assets/explorations/speed/*.webp', {
  eager: true,
  import: 'default',
  query: '?w=320;620;1000;1500&format=webp&quality=82&as=srcset',
});
const singles = import.meta.glob<string>('/src/assets/explorations/speed/*.webp', {
  eager: true,
  import: 'default',
  query: '?w=620&format=webp&quality=82&url',
});
const metas = import.meta.glob<{ width: number; height: number }>(
  '/src/assets/explorations/speed/*.webp',
  { eager: true, import: 'default', query: '?as=meta:width;height' },
);

export type PictureName =
  'player' | 'lunge' | 'shoe' | 'jacket' | 'bag' | 'shuttle' | 'hall' | 'hands' | 'bench';

export function picture(name: PictureName) {
  const file = `/src/assets/explorations/speed/${name}.webp`;
  const { width, height } = metas[file]!;
  return { src: singles[file]!, srcSet: sets[file]!, width, height };
}
