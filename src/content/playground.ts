/**
 * Exploration: design shots on a globe (the page is /exploration).
 *
 * Shots are listed here by file name; the pictures live in
 * `src/assets/shots/` and are picked up by an import glob, resized and
 * re-encoded at build time. Every entry is validated when the module loads, so
 * a typo in a category or a missing title fails the build with the shot named.
 *
 * All but Redline, Nefton, Lumen, Clevero, Afterheat, Kedai Minggu and Speed come from the Framer
 * Playground (myhumblebee.framer.website/Playground). Their categories were read from the
 * pictures themselves (a phone app or a website); the Framer page had none.
 */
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
  /**
   * The design is a page of its own at /exploration/<page>, opened in a new tab. Its
   * short film is `src/assets/explorations/<page>/teaser.mp4` and the picture is that
   * film's first frame; scripts/exploration-teaser.mjs makes both.
   */
  page?: string;
};

const entries: ShotEntry[] = [
  {
    file: 'iris.png',
    title: 'Iris',
    category: 'web',
    page: 'iris',
    alt: {
      en: 'The first screen of a streaming service: a woman in a wet raincoat with a brass lantern and a man in a dark sweater before a full moon, beside the title "Last Tide".',
      id: 'Layar pertama layanan streaming: seorang perempuan berjas hujan basah membawa lentera kuningan dan seorang pria bersweter gelap di depan bulan purnama, di samping judul "Last Tide".',
    },
  },
  {
    file: 'redline.png',
    title: 'Redline',
    category: 'web',
    page: 'redline',
    alt: {
      en: 'A car showroom on one screen: a Soul Red Mazda3 on a dark, glossy floor before blue-black wooden boards, its name behind it in red letters as tall as the car.',
      id: 'Showroom mobil dalam satu layar: Mazda3 Soul Red di lantai gelap mengilap di depan papan kayu biru kehitaman, dengan namanya di belakang dalam huruf merah setinggi mobilnya.',
    },
  },
  {
    file: 'nefton.png',
    title: 'Nefton',
    category: 'web',
    page: 'nefton',
    alt: {
      en: 'The landing page of a marketplace for one-off characters, on charcoal: "One of one", its three Os lived in by an orangutan in a jumper, a mandrill in a suit and a tarsier in an orange raincoat.',
      id: 'Landing page marketplace karakter yang cuma ada satu, berlatar abu gelap: tulisan "One of one", tiga huruf O-nya dihuni orangutan bersweter, mandril berjas, dan tarsius berjas hujan oranye.',
    },
  },
  {
    file: 'lumen.png',
    title: 'Lumen',
    category: 'web',
    page: 'lumen',
    alt: {
      en: 'The landing page of a trading app on black: "Trade in full light" beside a glass crystal that splits a glowing price line into four beams, forex, gold, stocks and indices.',
      id: 'Landing page aplikasi trading berlatar hitam: tulisan "Trade in full light" di samping kristal kaca yang memecah garis harga menyala jadi empat berkas cahaya: forex, emas, saham, dan indeks.',
    },
  },
  {
    file: 'clevero.png',
    title: 'Clevero',
    category: 'web',
    page: 'clevero',
    alt: {
      en: 'The landing page of an online school: "Learn a skill you can show." under turning stars, a pencil that draws a yellow line, and three students on pink, blue and yellow cards.',
      id: 'Landing page kursus online: tulisan "Learn a skill you can show." di bawah bintang yang mengorbit, pensil yang menggambar garis kuning, dan tiga murid di kartu merah muda, biru, dan kuning.',
    },
  },
  {
    file: 'afterheat.png',
    title: 'Afterheat',
    category: 'web',
    page: 'afterheat',
    alt: {
      en: 'The landing page of a design studio seen through a heat camera: "Still warm." in letters that go from blue to orange, beside a glowing handprint on cold glass.',
      id: 'Landing page studio desain lewat kamera panas: tulisan "Still warm." yang berubah dari biru ke oranye, di samping cap tangan menyala di kaca dingin.',
    },
  },
  {
    file: 'minggu.png',
    title: 'Kedai Minggu',
    category: 'web',
    page: 'minggu',
    alt: {
      en: 'The landing page of a coffee house: the word Minggu in large red letters on yellow tiles, and a stern orange cat in a pink scarf behind a cup.',
      id: 'Landing page kedai kopi: tulisan Minggu besar berwarna merah di dinding ubin kuning, dan kucing oranye berwajah galak bersyal merah muda di belakang cangkir.',
    },
  },
  {
    file: 'speed.png',
    title: 'Speed',
    category: 'web',
    page: 'speed',
    alt: {
      en: 'Speed badminton website hero, "Made for the jump smash": a player leaps across huge green letters, an orange ribbon trailing the shuttle round her.',
      id: 'Hero situs bulu tangkis Speed, "Made for the jump smash": seorang pemain melompat di depan huruf hijau raksasa, pita oranye jejak kok melingkarinya.',
    },
  },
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
    file: 'lumen-app.png',
    title: 'Lumen App',
    category: 'mobile',
    alt: {
      en: 'Two phones showing the Lumen trading app: account balance with open positions, and an onboarding screen.',
      id: 'Dua ponsel menampilkan aplikasi trading Lumen: saldo akun dengan posisi terbuka, dan layar onboarding.',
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
    file: 'gotrade-demo.png',
    title: 'Gotrade Demo',
    category: 'mobile',
    alt: {
      en: 'Two phones on blue showing the Gotrade demo account: welcome screen and US market overview.',
      id: 'Dua ponsel berlatar biru menampilkan akun demo Gotrade: layar sambutan dan ringkasan pasar AS.',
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
    file: 'gotrade-referral-2.png',
    title: 'Gotrade Referral 2',
    category: 'mobile',
    alt: {
      en: 'Two phones showing Gotrade referral tiers and account settings.',
      id: 'Dua ponsel menampilkan tingkatan referral Gotrade dan pengaturan akun.',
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
  title: { en: 'Exploration', id: 'Eksplorasi' } as Bilingual,
  intro: {
    en: 'UI explorations and shots by Brama Damuharta',
    id: 'Eksplorasi UI dan shot oleh Brama Damuharta',
  } as Bilingual,
  all: { en: 'All', id: 'Semua' } as Bilingual,
  filterLabel: { en: 'Category', id: 'Kategori' } as Bilingual,
  viewLabel: { en: 'View', id: 'Tampilan' } as Bilingual,
  grid: { en: 'Grid', id: 'Grid' } as Bilingual,
  list: { en: 'List', id: 'Daftar' } as Bilingual,
  globeLabel: {
    en: 'Every shot on the globe. The arrow keys turn it.',
    id: 'Semua shot di globe ini. Tombol panah memutarnya.',
  } as Bilingual,
  open: { en: 'Open', id: 'Buka' } as Bilingual,
  close: { en: 'Close', id: 'Tutup' } as Bilingual,
  openPage: { en: 'See the live design', id: 'Lihat desainnya langsung' } as Bilingual,
  newTab: { en: '(opens in a new tab)', id: '(terbuka di tab baru)' } as Bilingual,
  readCase: { en: 'Read the case study', id: 'Baca studi kasusnya' } as Bilingual,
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
const metas = import.meta.glob<{ width: number; height: number }>(
  '/src/assets/shots/*.{png,jpg,jpeg,webp}',
  {
    eager: true,
    import: 'default',
    query: '?as=meta:width;height',
  },
);
/** Only their addresses: a film is fetched when its shot is opened. */
const films = import.meta.glob<string>('/src/assets/explorations/*/teaser.mp4', {
  eager: true,
  import: 'default',
  query: '?url',
});

export type Shot = {
  id: string;
  title: string;
  category: CategoryKey;
  alt: Bilingual;
  caseSlug?: string;
  page?: { path: string; film: string };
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
    if (!/^[a-z0-9-]+\.(png|jpe?g|webp)$/.test(entry.file))
      fail(entry.file, 'file must be a lowercase kebab-case image name');
    if (seen.has(entry.file)) fail(entry.file, 'listed twice');
    seen.add(entry.file);
    if (entry.title.trim() === '') fail(entry.file, 'title is empty');
    if (!(entry.category in categories)) fail(entry.file, `unknown category "${entry.category}"`);
    if (!entry.alt.en.trim() || !entry.alt.id.trim())
      fail(entry.file, 'alt text is required in both languages');

    const film = films[`/src/assets/explorations/${entry.page}/teaser.mp4`];
    if (entry.page !== undefined && !film)
      fail(entry.file, `no film at src/assets/explorations/${entry.page}/teaser.mp4`);

    const key = `/src/assets/shots/${entry.file}`;
    const src = srcs[key];
    const srcSet = srcSets[key];
    const meta = metas[key];
    // A listed shot whose picture has not been added yet is left out rather
    // than shown as an empty frame.
    if (!src || !srcSet || !meta) {
      if (import.meta.env.DEV)
        console.warn(`[playground] ${entry.file} is listed but not in src/assets/shots/`);
      continue;
    }
    shots.push({
      id: entry.file.replace(/\.[a-z]+$/, ''),
      title: entry.title.trim(),
      category: entry.category,
      alt: entry.alt,
      caseSlug: entry.caseSlug,
      page: film ? { path: `/exploration/${entry.page}`, film } : undefined,
      src,
      srcSet,
      width: meta.width,
      height: meta.height,
    });
  }
  return shots;
}

export const shots: readonly Shot[] = parse(entries);
