/** The page's pictures, made in Figma for this design; resized when the site is built. */
const sets = import.meta.glob<string>('/src/assets/explorations/clevero/*.webp', {
  eager: true,
  import: 'default',
  query: '?w=240;480;860&format=webp&quality=82&as=srcset',
});
const singles = import.meta.glob<string>('/src/assets/explorations/clevero/*.webp', {
  eager: true,
  import: 'default',
  query: '?w=480&format=webp&quality=82&url',
});
const metas = import.meta.glob<{ width: number; height: number }>(
  '/src/assets/explorations/clevero/*.webp',
  { eager: true, import: 'default', query: '?as=meta:width;height' },
);

export type PictureName =
  | 'design'
  | 'code'
  | 'business'
  | 'nadia'
  | 'bima'
  | 'ratna'
  | 'yoga'
  | 'pencil'
  | 'cap'
  | 'jars'
  | 'ceramics'
  | 'tote';

export function picture(name: PictureName) {
  const file = `/src/assets/explorations/clevero/${name}.webp`;
  const { width, height } = metas[file]!;
  return { src: singles[file]!, srcSet: sets[file]!, width, height };
}

/** The pencil as it lies in a drawing: its size there, with its point at (0, 0). */
export const pencil = {
  href: singles['/src/assets/explorations/clevero/pencil.webp']!,
  ratio: 695 / 861,
};
