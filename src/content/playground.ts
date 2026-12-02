/**
 * The Playground: design shots on an endless canvas.
 *
 * Shots are listed here by file name; the pictures live in
 * `src/assets/shots/` and are picked up by an import glob, resized and
 * re-encoded at build time. Every entry is validated when the module loads, so
 * a typo in a category or a missing title fails the build with the shot named.
 *
 * The 13 shots come from the Framer Playground
 * (myhumblebee.framer.website/Playground). Their categories were read from the
 * pictures themselves (a phone app or a website); the Framer page had none.
 *
 * ── NEEDS CONFIRMING ────────────────────────────────────────────────────────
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
  /** What the picture shows, for screen readers. */
  alt: Bilingual;
  /** Case-study slug, when the shot belongs to a published case study. */
  caseSlug?: string;
};

const entries: ShotEntry[] = [
  {
    file: 'transjakarta-app.png',
    title: 'Transjakarta App',
    category: 'mobile',
    alt: {
      en: 'Two phones showing the Transjakarta app: a ticket home screen and a live route map.',
      id: 'Dua ponsel menampilkan aplikasi Transjakarta: layar beranda tiket dan peta rute langsung.',
    },
  },
  {
    file: 'lumen-web.png',
    title: 'Lumen Web',
    category: 'web',
    alt: {
      en: 'Lumen trading website hero, "Trade with Confidence, Grow with Certainty", beside a phone with the account balance.',
      id: 'Hero situs trading Lumen, "Trade with Confidence, Grow with Certainty", di samping ponsel berisi saldo akun.',
    },
  },
  {
    file: 'lumen-app.png',
    title: 'Lumen App',
    category: 'mobile',
    alt: {
      en: 'Two phones showing the Lumen trading app: account balance with open positions, and an onboarding screen.',
      id: 'Dua ponsel menampilkan aplikasi trading Lumen: saldo akun dengan posisi terbuka, dan layar onboarding.',
    },
  },
  {
    file: 'nefton.png',
    title: 'Nefton',
    category: 'web',
    alt: {
      en: 'Nefton NFT marketplace landing page in black and orange, "Create and Sell Amazing NFTs", with trending collections.',
      id: 'Landing page marketplace NFT Nefton bernuansa hitam-oranye, "Create and Sell Amazing NFTs", dengan koleksi populer.',
    },
  },
  {
    file: 'gotrade-option.png',
    title: 'Gotrade Option',
    category: 'mobile',
    alt: {
      en: 'Two phones on green showing Gotrade options trading: a price chart and an options chain.',
      id: 'Dua ponsel berlatar hijau menampilkan trading opsi Gotrade: grafik harga dan rantai opsi.',
    },
  },
  {
    file: 'ternak-uang.png',
    title: 'Ternak Uang',
    category: 'web',
    alt: {
      en: 'Ternak Uang website hero, "The best app to learn investment", with the app on two phones and press logos.',
      id: 'Hero situs Ternak Uang, "The best app to learn investment", dengan aplikasinya di dua ponsel dan logo media.',
    },
  },
  {
    file: 'gotrade-demo.png',
    title: 'Gotrade Demo',
    category: 'mobile',
    alt: {
      en: 'Two phones on blue showing the Gotrade demo account: welcome screen and US market overview.',
      id: 'Dua ponsel berlatar biru menampilkan akun demo Gotrade: layar sambutan dan ringkasan pasar AS.',
    },
  },
  {
    file: 'swish.png',
    title: 'Swish',
    category: 'web',
    alt: {
      en: 'Swish solar company website hero, "The Future of Solar Efficiency Starts Here", over a photo of a solar farm.',
      id: 'Hero situs perusahaan surya Swish, "The Future of Solar Efficiency Starts Here", di atas foto ladang panel surya.',
    },
  },
  {
    file: 'gotrade-referral.png',
    title: 'Gotrade Referral',
    category: 'mobile',
    alt: {
      en: 'Two phones showing the Gotrade referral flow: invite friends for free stock, and a reward card reveal.',
      id: 'Dua ponsel menampilkan alur referral Gotrade: undang teman untuk saham gratis, dan kartu hadiah yang terbuka.',
    },
  },
  {
    file: 'gomoon-ai.png',
    title: 'GoMoon.ai',
    category: 'web',
    alt: {
      en: 'GoMoon.ai landing page, "The AI-Powered Economic Calendar for Smarter Trading", on a dark blue horizon.',
      id: 'Landing page GoMoon.ai, "The AI-Powered Economic Calendar for Smarter Trading", di atas cakrawala biru gelap.',
    },
  },
  {
    file: 'gotrade-referral-2.png',
    title: 'Gotrade Referral 2',
    category: 'mobile',
    alt: {
      en: 'Two phones showing Gotrade referral tiers and account settings.',
      id: 'Dua ponsel menampilkan tingkatan referral Gotrade dan pengaturan akun.',
    },
  },
  {
    file: 'clevero-education.png',
    title: 'Clevero Education',
    category: 'web',
    alt: {
      en: 'Clevero education website hero, "Grow Up Your Skills, Level Up Your Career", with three smiling students.',
      id: 'Hero situs edukasi Clevero, "Grow Up Your Skills, Level Up Your Career", dengan tiga pelajar tersenyum.',
    },
  },
  {
    file: 'musiculo.png',
    title: 'Musiculo',
    category: 'mobile',
    alt: {
      en: 'Two phones showing the Musiculo concert app: live concert listings and a festival ticket page.',
      id: 'Dua ponsel menampilkan aplikasi konser Musiculo: daftar konser dan halaman tiket festival.',
    },
  },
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
  alt: Bilingual;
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
    if (!entry.alt.en.trim() || !entry.alt.id.trim()) fail(entry.file, 'alt text is required in both languages');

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
      alt: entry.alt,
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
