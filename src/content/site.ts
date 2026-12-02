/*
 * Images are imported through vite-imagetools, which re-encodes and resizes
 * them at build time. Each one yields a `srcset` of three widths plus a plain
 * `src` fallback, so a phone downloads roughly a tenth of what the desktop
 * does instead of the full-resolution original.
 */
import kawahPutihSet from '@/assets/images/brama-kawah-putih.webp?w=640;1024;1600&format=webp&quality=78&as=srcset';
import kawahPutihSrc from '@/assets/images/brama-kawah-putih.webp?w=1024&format=webp&quality=78&url';
import siapBantuSet from '@/assets/images/siap-bantu.webp?w=640;1024;1600;2000&format=webp&quality=78&as=srcset';
import siapBantuSrc from '@/assets/images/siap-bantu.webp?w=1600&format=webp&quality=78&url';
import bigbirdSet from '@/assets/images/work-bigbird.png?w=512;768;1024&format=webp&quality=82&as=srcset';
import bigbirdSrc from '@/assets/images/work-bigbird.png?w=768&format=webp&quality=82&url';
import goldenbirdSet from '@/assets/images/work-goldenbird.png?w=512;768;1024&format=webp&quality=82&as=srcset';
import goldenbirdSrc from '@/assets/images/work-goldenbird.png?w=768&format=webp&quality=82&url';

/**
 * Every string on the site, in both languages.
 *
 * Content lives here rather than in components, so a wording change never
 * touches layout and the two languages can be diffed against each other.
 *
 * ── NEEDS REAL VALUES BEFORE LAUNCH ─────────────────────────────────────────
 * Every `href: '#'` below is a placeholder. They are left as '#' rather than
 * guessed, because a plausible-looking profile URL that belongs to someone else
 * is worse than a link that visibly goes nowhere.
 *   · profiles.cv · profiles.linkedin · profiles.dribbble · profiles.instagram
 *   · work.items[].to (until the case studies are published)
 *
 * ── NEEDS REAL PICTURES ─────────────────────────────────────────────────────
 *   · gallery.shots — only the two project covers exist so far; add real shots.
 *   · journey.stops[].photo — no team / office photos yet; a stop without one
 *     shows its place name handwritten on the print instead of a grey box.
 * ────────────────────────────────────────────────────────────────────────────
 */

export type Language = 'id' | 'en';

/** A string that exists in both languages. */
export type Bilingual = Record<Language, string>;

/** An imported, pre-sized picture. */
export type Picture = {
  src: string;
  srcSet: string;
  width: number;
  height: number;
  alt: Bilingual;
};

export const languageNames: Record<Language, string> = {
  id: 'Bahasa Indonesia',
  en: 'English',
};

export const identity = {
  fullName: 'Brama Damuharta',
  firstName: 'Brama',
};

/** One place for every outside link, so the bar and the footer never disagree. */
export const profiles = {
  cv: { label: { en: 'Download CV', id: 'Unduh CV' } as Bilingual, href: '#' },
  linkedin: { label: { en: 'LinkedIn', id: 'LinkedIn' } as Bilingual, href: '#' },
  dribbble: { label: { en: 'Dribbble', id: 'Dribbble' } as Bilingual, href: '#' },
  instagram: { label: { en: 'Instagram', id: 'Instagram' } as Bilingual, href: '#' },
};

/* ── Pictures ─────────────────────────────────────────────────────────────── */

const siapBantu: Picture = {
  src: siapBantuSrc,
  srcSet: siapBantuSet,
  width: 2000,
  height: 1265,
  alt: {
    en: 'Brama with the Siap Bantu volunteers and the children they hosted, gathered on the steps of a gallery.',
    id: 'Brama bersama relawan Siap Bantu dan anak-anak yang mereka dampingi, berkumpul di tangga sebuah galeri.',
  },
};

const kawahPutih: Picture = {
  src: kawahPutihSrc,
  srcSet: kawahPutihSet,
  width: 1753,
  height: 2000,
  alt: {
    en: 'Brama standing among the bare trees of Kawah Putih, West Java, with the crater ridge behind him.',
    id: 'Brama berdiri di antara pohon-pohon gundul Kawah Putih, Jawa Barat, dengan punggungan kawah di belakangnya.',
  },
};

const bigbird: Picture = {
  src: bigbirdSrc,
  srcSet: bigbirdSet,
  width: 1024,
  height: 672,
  alt: {
    en: 'Bigbird brand artwork: a blue shuttle bus under the Bigbird logo on a blue-to-teal field.',
    id: 'Artwork brand Bigbird: bus antar-jemput biru di bawah logo Bigbird pada bidang biru ke tosca.',
  },
};

const goldenbird: Picture = {
  src: goldenbirdSrc,
  srcSet: goldenbirdSet,
  width: 1024,
  height: 672,
  alt: {
    en: 'Goldenbird brand artwork: a gold executive van under the Goldenbird logo on a gold field.',
    id: 'Artwork brand Goldenbird: van eksekutif emas di bawah logo Goldenbird pada bidang emas.',
  },
};

/* ── Navigation ───────────────────────────────────────────────────────────── */

/**
 * Routes for Works, Playground and About are built in later phases; until
 * then they land on a holding page, not a 404.
 */
export const nav: { links: ReadonlyArray<{ label: Bilingual; to: string }> } = {
  links: [
    { label: { en: 'Works', id: 'Karya' }, to: '/works' },
    { label: { en: 'Playground', id: 'Playground' }, to: '/playground' },
    { label: { en: 'Experience', id: 'Pengalaman' }, to: '/#experience' },
    { label: { en: 'About me', id: 'Tentang saya' }, to: '/about' },
  ],
};

/* ── Home ─────────────────────────────────────────────────────────────────── */

export const hero: {
  /** Shown full-bleed behind the note; the first one loads eagerly. */
  photos: readonly Picture[];
  /** The note's first line is the page's h1. */
  greeting: Bilingual;
  belief: Bilingual;
  scroll: Bilingual;
  /** "Photo 1 of 2", for the index under the picture. */
  photoOf: { en: (n: number, total: number) => string; id: (n: number, total: number) => string };
} = {
  photos: [siapBantu, kawahPutih],
  greeting: {
    en: "Hi, I'm Brama, a designer with 6+ years of experience.",
    id: 'Halo, saya Brama, desainer dengan 6+ tahun pengalaman.',
  },
  belief: {
    en: 'I believe in making a positive impact not only through my work, but also through kindness and meaningful contributions to others.',
    id: 'Saya percaya dampak baik tidak hanya lahir dari karya, tapi juga dari kebaikan dan kontribusi yang berarti bagi orang lain.',
  },
  scroll: { en: 'scroll to see how I work', id: 'gulir untuk melihat cara saya bekerja' },
  photoOf: {
    en: (n, total) => `Photo ${n} of ${total}`,
    id: (n, total) => `Foto ${n} dari ${total}`,
  },
};

export const work: {
  /** Two lines: the second is set in slate. */
  title: readonly [Bilingual, Bilingual];
  cta: { label: Bilingual; to: string };
  items: ReadonlyArray<{
    title: string;
    kind: Bilingual;
    year: number;
    /** Case-study route; omitted until the case study is published. */
    to?: string;
    cover: Picture;
  }>;
} = {
  title: [
    { en: 'A few projects', id: 'Beberapa proyek' },
    { en: "I'm proud of", id: 'yang saya banggakan' },
  ],
  cta: { label: { en: 'View all works', id: 'Lihat semua karya' }, to: '/works' },
  items: [
    {
      title: 'School Bus Tracker',
      kind: { en: 'Mobile app', id: 'Aplikasi mobile' },
      year: 2024,
      cover: bigbird,
    },
    {
      title: 'Goldenbird Stock Management',
      kind: { en: 'Integrated platform', id: 'Platform terintegrasi' },
      year: 2024,
      cover: goldenbird,
    },
  ],
};

export const gallery: {
  title: readonly [Bilingual, Bilingual];
  cta: { label: Bilingual; to: string };
  shots: readonly Picture[];
} = {
  title: [
    { en: 'Design', id: 'Galeri' },
    { en: 'Gallery', id: 'Desain' },
  ],
  cta: { label: { en: 'Go to Playground', id: 'Ke Playground' }, to: '/playground' },
  shots: [bigbird, goldenbird],
};

export const journey: {
  title: readonly [Bilingual, Bilingual];
  range: Bilingual;
  startNote: Bilingual;
  nextNote: Bilingual;
  nextLabel: Bilingual;
  /** Oldest first. */
  stops: ReadonlyArray<{
    role: string;
    place: string;
    from: string;
    to: Bilingual;
    photo?: Picture;
  }>;
} = {
  title: [
    { en: 'Career', id: 'Perjalanan' },
    { en: 'Journey', id: 'Karier' },
  ],
  range: { en: '2019 → now', id: '2019 → sekarang' },
  startNote: { en: 'it all started here ↓', id: 'semua bermula di sini ↓' },
  nextNote: { en: 'next stop: your team? →', id: 'pemberhentian berikutnya: timmu? →' },
  nextLabel: { en: 'Next stop, not yet known', id: 'Pemberhentian berikutnya, belum diketahui' },
  // Job titles stay in English in both languages: that is how they are written
  // in the Indonesian design industry, and translating them would read as odd.
  stops: [
    { role: 'Freelance Designer', place: 'Humblebee', from: '2019', to: { en: 'Present', id: 'Sekarang' } },
    { role: 'Product Designer', place: 'Bluebird Group', from: '2022', to: { en: '2024', id: '2024' } },
    { role: 'Lead Product Design', place: 'Transjakarta', from: '2024', to: { en: '2025', id: '2025' } },
    { role: 'UI/UX Lead', place: 'Bali Love', from: '2025', to: { en: '2026', id: '2026' } },
  ],
};

export const letter: {
  /** Behind the letter, desaturated and dimmed. */
  backdrop: Picture;
  greeting: Bilingual;
  body: Bilingual;
  afterthought: Bilingual;
  signature: string;
  cta: { label: Bilingual; to: string };
} = {
  backdrop: kawahPutih,
  greeting: { en: 'hey you,', id: 'hai kamu,' },
  body: {
    en: 'Every design here started from below zero, with no map, no shortcuts, just stubborn curiosity and a lot of late nights.',
    id: 'Setiap desain di sini dimulai dari nol, tanpa peta, tanpa jalan pintas, hanya rasa penasaran yang keras kepala dan banyak malam panjang.',
  },
  afterthought: {
    en: "Six years and a few stops later, I'm still sketching my way forward.",
    id: 'Enam tahun dan beberapa persinggahan kemudian, saya masih terus membuat sketsa ke depan.',
  },
  signature: '— Brama',
  cta: { label: { en: 'Read about me →', id: 'Baca tentang saya →' }, to: '/about' },
};

export const footer: {
  title: readonly [Bilingual, Bilingual];
  links: ReadonlyArray<keyof typeof profiles>;
  copyright: string;
  backToTop: Bilingual;
} = {
  title: [
    { en: "Let's create", id: 'Mari ciptakan' },
    { en: 'magic together', id: 'keajaiban bersama' },
  ],
  links: ['cv', 'linkedin', 'dribbble', 'instagram'],
  copyright: '© 2026 Brama Damuharta',
  backToTop: { en: 'Back to top ↑', id: 'Kembali ke atas ↑' },
};

/* ── Other pages ──────────────────────────────────────────────────────────── */

export const placeholderPage: { heading: Bilingual; body: Bilingual; back: Bilingual } = {
  heading: { en: 'This page is on the drawing board', id: 'Halaman ini masih di meja gambar' },
  body: {
    en: 'It is being built right now. The home page has the selected works in the meantime.',
    id: 'Sedang dibangun. Sementara itu, karya pilihan ada di halaman beranda.',
  },
  back: { en: 'Back to home', id: 'Kembali ke beranda' },
};

export const ui = {
  skipToContent: { en: 'Skip to content', id: 'Lompat ke konten' },
  languageLabel: { en: 'Language', id: 'Bahasa' },
  mainNav: { en: 'Main', id: 'Utama' },
  openMenu: { en: 'Menu', id: 'Menu' },
  closeMenu: { en: 'Close', id: 'Tutup' },
  home: { en: 'Brama Damuharta, home', id: 'Brama Damuharta, beranda' },
  opensInNewTab: { en: 'opens in a new tab', id: 'buka di tab baru' },
} satisfies Record<string, Bilingual>;
