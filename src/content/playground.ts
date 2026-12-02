/**
 * The Playground: design shots on an endless canvas.
 *
 * Shots are listed here by file name; the pictures live in
 * `src/assets/shots/` and are picked up by an import glob, resized and
 * re-encoded at build time. Every entry is validated when the module loads, so
 * a typo in a category or a missing title fails the build with the shot named.
 *
 * ── NEEDS THE PICTURES ──────────────────────────────────────────────────────
 *   · The 13 files below come from the Framer Playground
 *     (myhumblebee.framer.website/Playground) and still have to be copied into
 *     src/assets/shots/ under these names.
 *
 * ── NEEDS CONFIRMING ────────────────────────────────────────────────────────
 *   · Categories below are proposals made from the titles alone (the Framer
 *     Playground had none). Correct any that are wrong.
 *   · `profile.available` — the status chip says Brama is taking work.
 * ────────────────────────────────────────────────────────────────────────────
 */
import kawahPutihSrc from '@/assets/images/brama-kawah-putih.webp?w=160&format=webp&quality=80&url';
import type { Bilingual } from './site';

export const categories = {
  mobile: { en: 'Mobile app', id: 'Aplikasi mobile' },
  web: { en: 'Web app', id: 'Aplikasi web' },
  exploration: { en: 'Exploration', id: 'Eksplorasi' },
} satisfies Record<string, Bilingual>;

export type CategoryKey = keyof typeof categories;

type ShotEntry = {
  /** File name inside src/assets/shots/. */
  file: string;
  title: string;
  category: CategoryKey;
  /** Case-study slug, when the shot belongs to a published case study. */
  caseSlug?: string;
};

const entries: ShotEntry[] = [
  { file: 'transjakarta-app.png', title: 'Transjakarta App', category: 'mobile' },
  { file: 'lumen-web.png', title: 'Lumen Web', category: 'web' },
  { file: 'lumen-app.png', title: 'Lumen App', category: 'mobile' },
  { file: 'nefton.png', title: 'Nefton', category: 'web' },
  { file: 'gotrade-option.png', title: 'Gotrade Option', category: 'mobile' },
  { file: 'ternak-uang.png', title: 'Ternak Uang', category: 'web' },
  { file: 'gotrade-demo.png', title: 'Gotrade Demo', category: 'mobile' },
  { file: 'swish.png', title: 'Swish', category: 'exploration' },
  { file: 'gotrade-referral.png', title: 'Gotrade Referral', category: 'mobile' },
  { file: 'gomoon-ai.png', title: 'GoMoon.ai', category: 'web' },
  { file: 'gotrade-referral-2.png', title: 'Gotrade Referral 2', category: 'mobile' },
  { file: 'clevero-education.png', title: 'Clevero Education', category: 'web' },
  { file: 'musiculo.png', title: 'Musiculo', category: 'exploration' },
];

export const playground = {
  title: { en: 'Playground', id: 'Playground' } as Bilingual,
  intro: {
    en: 'UI explorations and shots by Brama Damuharta',
    id: 'Eksplorasi UI dan shot oleh Brama Damuharta',
  } as Bilingual,
  profile: {
    name: 'Brama Damuharta',
    role: { en: 'Senior product designer', id: 'Desainer produk senior' } as Bilingual,
    avatar: { src: kawahPutihSrc, width: 160, height: 183 },
    available: true,
    status: { en: 'Available for work', id: 'Terbuka untuk proyek' } as Bilingual,
  },
  nav: [
    { label: { en: 'Home', id: 'Beranda' } as Bilingual, to: '/' },
    { label: { en: 'Works', id: 'Karya' } as Bilingual, to: '/works' },
    { label: { en: 'About me', id: 'Tentang saya' } as Bilingual, to: '/about' },
    { label: { en: 'Contact', id: 'Kontak' } as Bilingual, to: '/#contact' },
  ],
  all: { en: 'All', id: 'Semua' } as Bilingual,
  filterLabel: { en: 'Category', id: 'Kategori' } as Bilingual,
  viewLabel: { en: 'View', id: 'Tampilan' } as Bilingual,
  grid: { en: 'Canvas', id: 'Kanvas' } as Bilingual,
  list: { en: 'List', id: 'Daftar' } as Bilingual,
  canvasLabel: {
    en: 'Shots canvas. Drag, scroll or use the arrow keys to move around.',
    id: 'Kanvas shot. Geser, gulir, atau pakai tombol panah untuk berkeliling.',
  } as Bilingual,
  hint: { en: 'Drag to explore', id: 'Geser untuk menjelajah' } as Bilingual,
  empty: {
    en: 'No shots here yet.',
    id: 'Belum ada shot di sini.',
  } as Bilingual,
  open: { en: 'Open', id: 'Buka' } as Bilingual,
  close: { en: 'Close', id: 'Tutup' } as Bilingual,
  previous: { en: 'Previous shot', id: 'Shot sebelumnya' } as Bilingual,
  next: { en: 'Next shot', id: 'Shot berikutnya' } as Bilingual,
  readCase: { en: 'Read the case study →', id: 'Baca studi kasusnya →' } as Bilingual,
  /** Alt text built from the title, since a shot has no other description. */
  alt: {
    en: (title: string) => `${title}, interface design shot`,
    id: (title: string) => `${title}, shot desain antarmuka`,
  },
};

/* ── Pictures ─────────────────────────────────────────────────────────────── */

const srcSets = import.meta.glob<string>('/src/assets/shots/*.{png,jpg,jpeg,webp}', {
  eager: true,
  import: 'default',
  query: '?w=400;800;1200&format=webp&quality=80&as=srcset',
});
const srcs = import.meta.glob<string>('/src/assets/shots/*.{png,jpg,jpeg,webp}', {
  eager: true,
  import: 'default',
  query: '?w=800&format=webp&quality=80&url',
});
const metas = import.meta.glob<{ width: number; height: number }>('/src/assets/shots/*.{png,jpg,jpeg,webp}', {
  eager: true,
  import: 'default',
  query: '?as=meta:width;height',
});

export type Shot = {
  id: string;
  title: string;
  category: CategoryKey;
  caseSlug?: string;
  src: string;
  srcSet: string;
  width: number;
  height: number;
};

function fail(file: string, message: string): never {
  throw new Error(`Invalid playground shot "${file}": ${message}`);
}

function parse(list: ShotEntry[]): Shot[] {
  const seen = new Set<string>();
  const shots: Shot[] = [];
  for (const entry of list) {
    if (!/^[a-z0-9-]+\.(png|jpe?g|webp)$/.test(entry.file)) fail(entry.file, 'file must be a lowercase kebab-case image name');
    if (seen.has(entry.file)) fail(entry.file, 'listed twice');
    seen.add(entry.file);
    if (entry.title.trim() === '') fail(entry.file, 'title is empty');
    if (!(entry.category in categories)) fail(entry.file, `unknown category "${entry.category}"`);

    const key = `/src/assets/shots/${entry.file}`;
    const src = srcs[key];
    const srcSet = srcSets[key];
    const meta = metas[key];
    // A listed shot whose picture has not been added yet is left out rather
    // than shown as an empty frame.
    if (!src || !srcSet || !meta) {
      if (import.meta.env.DEV) console.warn(`[playground] ${entry.file} is listed but not in src/assets/shots/`);
      continue;
    }
    shots.push({
      id: entry.file.replace(/\.[a-z]+$/, ''),
      title: entry.title.trim(),
      category: entry.category,
      caseSlug: entry.caseSlug,
      src,
      srcSet,
      width: meta.width,
      height: meta.height,
    });
  }
  return shots;
}

export const shots: readonly Shot[] = parse(entries);
