import type { Key, ShowKey } from '@/content/explorations/iris';

/** The page's pictures, made in Figma for this design; resized when the site is built. */
const sets = import.meta.glob<string>('/src/assets/explorations/iris/{world,cast,disc}-*.webp', {
  eager: true,
  import: 'default',
  query: '?w=640;1000;1536&withoutEnlargement&format=webp&quality=84&as=srcset',
});
const small = import.meta.glob<string>('/src/assets/explorations/iris/disc-*.webp', {
  eager: true,
  import: 'default',
  query: '?w=168&format=webp&quality=82',
});

const large = import.meta.glob<string>(
  '/src/assets/explorations/iris/{film-*,still-*,sofa,cinema}.webp',
  {
    eager: true,
    import: 'default',
    query: '?w=640;1000;1536&withoutEnlargement&format=webp&quality=82&as=srcset',
  },
);
const posters = import.meta.glob<string>('/src/assets/explorations/iris/poster-*.webp', {
  eager: true,
  import: 'default',
  query: '?w=360;720&withoutEnlargement&format=webp&quality=82&as=srcset',
});

type Part = 'world' | 'cast' | 'disc';
const path = (part: Part, key: ShowKey) => `/src/assets/explorations/iris/${part}-${key}.webp`;

export const pictures = (part: Part, key: ShowKey) => sets[path(part, key)]!;
export const thumb = (key: ShowKey) => small[path('disc', key)]!;

/** How wide each cast is for its height, as it was cut out. */
export const casting: Record<ShowKey, readonly [wide: number, tall: number]> = {
  tide: [934, 1280],
  side: [977, 1269],
  hour: [1008, 1280],
  broth: [1024, 1280],
  never: [1024, 1280],
};

const own = (name: string) => `/src/assets/explorations/iris/${name}.webp`;
/** What stands in the lens, round, and the still of each episode, 1 to 6. */
export const film = (key: Key) => large[own(`film-${key}`)]!;
export const still = (episode: number) => large[own(`still-${episode}`)]!;
export const picture = (name: 'sofa' | 'cinema') => large[own(name)]!;
export const poster = (key: Key) => posters[own(`poster-${key}`)]!;

/** The first address of a `srcSet`, for browsers that read no further. */
export const first = (set: string) => set.split(' ')[0];
