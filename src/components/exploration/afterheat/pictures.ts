/**
 * The page's pictures, made in Figma for this design. Each comes twice: its heat, grey
 * (`heat/`), which `stove.ts` paints, and a still in colour for whoever gets no canvas.
 */
const sets = import.meta.glob<string>('/src/assets/explorations/afterheat/*.webp', {
  eager: true,
  import: 'default',
  query: '?w=480;800;1300&format=webp&quality=80&as=srcset',
});
const singles = import.meta.glob<string>('/src/assets/explorations/afterheat/*.webp', {
  eager: true,
  import: 'default',
  query: '?w=800&format=webp&quality=80&url',
});
const metas = import.meta.glob<{ width: number; height: number }>(
  '/src/assets/explorations/afterheat/*.webp',
  { eager: true, import: 'default', query: '?as=meta:width;height' },
);
const heats = import.meta.glob<string>('/src/assets/explorations/afterheat/heat/*.webp', {
  eager: true,
  import: 'default',
  query: '?url',
});

export type PictureName =
  | 'hand'
  | 'studio'
  | 'chilli'
  | 'tiger'
  | 'rooster'
  | 'gong'
  | 'pool'
  | 'fan'
  | 'crowd'
  | 'type'
  | 'sick';

export const heatUrl = (name: PictureName) =>
  heats[`/src/assets/explorations/afterheat/heat/${name}.webp`]!;

export function still(name: PictureName | 'hand-cool') {
  const file = `/src/assets/explorations/afterheat/${name}.webp`;
  const { width, height } = metas[file]!;
  return { src: singles[file]!, srcSet: sets[file]!, width, height };
}
