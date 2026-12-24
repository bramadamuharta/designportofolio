/*
 * Images are imported through vite-imagetools, which re-encodes and resizes
 * them at build time. Each one yields a `srcset` of three widths plus a plain
 * `src` fallback, so a phone downloads roughly a tenth of what the desktop
 * does instead of the full-resolution original.
 */
import kawahPutihSet from '@/assets/images/brama-kawah-putih.webp?w=640;1024;1600&format=webp&quality=78&as=srcset';
import kawahPutihSrc from '@/assets/images/brama-kawah-putih.webp?w=1024&format=webp&quality=78&url';
import kitaBisaSet from '@/assets/images/kitabisa.webp?w=640;1024;1600;2000&format=webp&quality=78&as=srcset';
import kitaBisaSrc from '@/assets/images/kitabisa.webp?w=1600&format=webp&quality=78&url';
import bigbirdSet from '@/assets/images/work-bigbird.png?w=512;768;1024&format=webp&quality=82&as=srcset';
import bigbirdSrc from '@/assets/images/work-bigbird.png?w=768&format=webp&quality=82&url';
import goldenbirdSet from '@/assets/images/work-goldenbird.png?w=512;768;1024&format=webp&quality=82&as=srcset';
import goldenbirdSrc from '@/assets/images/work-goldenbird.png?w=768&format=webp&quality=82&url';
import gotradeSet from '@/assets/images/work-gotrade.png?w=512;768;1024&format=webp&quality=82&as=srcset';
import gotradeSrc from '@/assets/images/work-gotrade.png?w=768&format=webp&quality=82&url';
import gotradeOptionsSet from '@/assets/images/work-gotrade-options.png?w=512;768;1024&format=webp&quality=82&as=srcset';
import gotradeOptionsSrc from '@/assets/images/work-gotrade-options.png?w=768&format=webp&quality=82&url';
import gotradeReferralSet from '@/assets/images/work-gotrade-referral.png?w=512;768;1024&format=webp&quality=82&as=srcset';
import gotradeReferralSrc from '@/assets/images/work-gotrade-referral.png?w=768&format=webp&quality=82&url';
import logoHumblebeeSet from '@/assets/images/journey/journey-humblebee.png?w=320;552;1104&format=webp&quality=86&as=srcset';
import logoHumblebeeSrc from '@/assets/images/journey/journey-humblebee.png?w=552&format=webp&quality=86&url';
import logoBluebirdSet from '@/assets/images/journey/journey-bluebird.png?w=320;552;1104&format=webp&quality=86&as=srcset';
import logoBluebirdSrc from '@/assets/images/journey/journey-bluebird.png?w=552&format=webp&quality=86&url';
import logoTransjakartaSet from '@/assets/images/journey/journey-transjakarta.png?w=320;552;1104&format=webp&quality=86&as=srcset';
import logoTransjakartaSrc from '@/assets/images/journey/journey-transjakarta.png?w=552&format=webp&quality=86&url';
import logoGotradeSet from '@/assets/images/journey/journey-gotrade.png?w=320;552;1104&format=webp&quality=86&as=srcset';
import logoGotradeSrc from '@/assets/images/journey/journey-gotrade.png?w=552&format=webp&quality=86&url';
import logoBaliLoveSet from '@/assets/images/journey/journey-bali-love.png?w=320;552;1104&format=webp&quality=86&as=srcset';
import logoBaliLoveSrc from '@/assets/images/journey/journey-bali-love.png?w=552&format=webp&quality=86&url';
import schoolBusPhone from '@/assets/works/school-bus-phone.webp';
import schoolBusArt from '@/assets/works/school-bus-art.webp';
import schoolBusGlow from '@/assets/works/school-bus-glow.webp';
import schoolBusSpill from '@/assets/works/school-bus-spill.webp';
import goldenbirdArt from '@/assets/works/goldenbird-art.webp';
import goldenbirdGlow from '@/assets/works/goldenbird-glow.webp';
import goldenbirdSpill from '@/assets/works/goldenbird-spill.webp';
import goldenbirdTablet from '@/assets/works/goldenbird-tablet.webp';
import goldenbirdPhone from '@/assets/works/goldenbird-phone.webp';
import gotradePhone from '@/assets/works/gotrade-phone.webp';
import gotradeArt from '@/assets/works/gotrade-art.webp';
import gotradeGlow from '@/assets/works/gotrade-glow.webp';
import gotradeSpill from '@/assets/works/gotrade-spill.webp';
import gotradeOptionsPhone from '@/assets/works/gotrade-options-phone.webp';
import gotradeOptionsArt from '@/assets/works/gotrade-options-art.webp';
import gotradeOptionsGlow from '@/assets/works/gotrade-options-glow.webp';
import gotradeOptionsSpill from '@/assets/works/gotrade-options-spill.webp';
import gotradeReferralPhone from '@/assets/works/gotrade-referral-phone.webp';
import gotradeReferralArt from '@/assets/works/gotrade-referral-art.webp';
import gotradeReferralGlow from '@/assets/works/gotrade-referral-glow.webp';
import gotradeReferralSpill from '@/assets/works/gotrade-referral-spill.webp';
import neptuneStill from '@/assets/space/works/neptune.webp';
import { shots } from './playground';

/**
 * Every string on the site, in both languages.
 *
 * Content lives here rather than in components, so a wording change never
 * touches layout and the two languages can be diffed against each other.
 *
 * ── NEEDS REAL VALUES BEFORE LAUNCH ─────────────────────────────────────────
 *   · work.items[].to (until the case studies are published)
 *
 * ── NEEDS REAL PICTURES ─────────────────────────────────────────────────────
 *   · journey.stops[].photos — the open card still uses placeholder photos;
 *     the prints themselves now show each company's logo.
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

export const identity = {
  fullName: 'Brama Damuharta',
  firstName: 'Brama',
};

/**
 * A CV in Brama's Drive (2026-12-23), as the address that downloads it at once.
 * A new version uploaded over the same file needs no change here; the file must
 * stay open to anyone with the link.
 */
const cvInDrive = (id: string) => `https://drive.google.com/uc?export=download&id=${id}`;

/** One place for every outside link, so the bar and the footer never disagree. */
export const profiles = {
  cv: {
    label: { en: 'Download CV', id: 'Unduh CV' } as Bilingual,
    /** The designed two-page CV. */
    href: cvInDrive('1RpSQPFIqnVTsGm-Z2EcIthbQZMa6fKOd'),
    download: true,
  },
  linkedin: {
    label: { en: 'LinkedIn', id: 'LinkedIn' } as Bilingual,
    href: 'https://www.linkedin.com/in/bramadamuharta/',
  },
  dribbble: {
    label: { en: 'Dribbble', id: 'Dribbble' } as Bilingual,
    href: 'https://dribbble.com/bramadamss',
  },
  instagram: {
    label: { en: 'Instagram', id: 'Instagram' } as Bilingual,
    href: 'https://www.instagram.com/bramadamss/',
  },
};

/* ── Pictures ─────────────────────────────────────────────────────────────── */

const kitaBisa: Picture = {
  src: kitaBisaSrc,
  srcSet: kitaBisaSet,
  width: 2000,
  height: 1265,
  alt: {
    en: 'Brama with the KitaBisa volunteers and the children they hosted, gathered on the steps of a gallery.',
    id: 'Brama bersama relawan KitaBisa dan anak-anak yang mereka dampingi, berkumpul di tangga sebuah galeri.',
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

const gotrade: Picture = {
  src: gotradeSrc,
  srcSet: gotradeSet,
  width: 1024,
  height: 672,
  alt: {
    en: 'The Gotrade logo in white on a field that goes from the app’s blue to its green.',
    id: 'Logo Gotrade berwarna putih pada bidang dari biru ke hijau aplikasinya.',
  },
};

const gotradeOptions: Picture = {
  src: gotradeOptionsSrc,
  srcSet: gotradeOptionsSet,
  width: 1024,
  height: 672,
  alt: {
    en: 'The Gotrade logo in white on a field that goes from the app’s green into the dark.',
    id: 'Logo Gotrade berwarna putih pada bidang dari hijau aplikasinya ke gelap.',
  },
};

const gotradeReferral: Picture = {
  src: gotradeReferralSrc,
  srcSet: gotradeReferralSet,
  width: 1024,
  height: 672,
  alt: {
    en: 'The Gotrade logo in white on a field that goes from the app’s green to the purple of its gifts.',
    id: 'Logo Gotrade berwarna putih pada bidang dari hijau aplikasinya ke ungu hadiahnya.',
  },
};

/**
 * The hero's rotation after the first photograph: moments with the teams and
 * communities Brama has worked and volunteered with. Pictures come from
 * src/assets/images/hero/ by file name; each needs an alt text here.
 */
const heroSrcSets = import.meta.glob<string>('/src/assets/images/hero/*.webp', {
  eager: true,
  import: 'default',
  query: '?w=640;1024;1600;2000&format=webp&quality=78&as=srcset',
});
const heroSrcs = import.meta.glob<string>('/src/assets/images/hero/*.webp', {
  eager: true,
  import: 'default',
  query: '?w=1600&format=webp&quality=78&url',
});
const heroMetas = import.meta.glob<{ width: number; height: number }>(
  '/src/assets/images/hero/*.webp',
  {
    eager: true,
    import: 'default',
    query: '?as=meta:width;height',
  },
);

const heroMoments: ReadonlyArray<{ file: string; alt: Bilingual }> = [
  {
    file: 'hero-01.webp',
    alt: {
      en: 'A team at Bandung Startup Weekend posing in front of the event backdrop with a "Top 10" board.',
      id: 'Sebuah tim di Bandung Startup Weekend berpose di depan backdrop acara dengan papan "Top 10".',
    },
  },
  {
    file: 'hero-02.webp',
    alt: {
      en: 'A community meetup gathered in a small room in front of a whiteboard reading "Welcome".',
      id: 'Peserta meetup komunitas berkumpul di ruangan kecil di depan papan tulis bertuliskan "Welcome".',
    },
  },
  {
    file: 'hero-03.webp',
    alt: {
      en: 'Volunteers at a Give & Connect visit to a children’s home in Bandung, posing in its prayer hall.',
      id: 'Relawan kegiatan Give & Connect di sebuah panti asuhan di Bandung, berpose di aula salatnya.',
    },
  },
  {
    file: 'hero-04.webp',
    alt: {
      en: 'Designers and developers waving at the camera around a table of laptops in a working space.',
      id: 'Para desainer dan developer melambai ke kamera di sekitar meja penuh laptop di sebuah working space.',
    },
  },
  {
    file: 'hero-05.webp',
    alt: {
      en: 'A large workshop group laughing together in a wood-panelled hall.',
      id: 'Peserta lokakarya dalam jumlah besar tertawa bersama di aula berdinding kayu.',
    },
  },
  {
    file: 'hero-06.webp',
    alt: {
      en: 'A team by a garden pool holding a "No phone zone" sign.',
      id: 'Sebuah tim di tepi kolam taman memegang papan "No phone zone".',
    },
  },
  {
    file: 'hero-07.webp',
    alt: {
      en: 'The same team posed in two rows beside the pool, with a flowering hedge behind them.',
      id: 'Tim yang sama berpose dua baris di samping kolam, dengan pagar tanaman berbunga di belakang.',
    },
  },
  {
    file: 'hero-08.webp',
    alt: {
      en: 'Workshop participants on a patterned rug, holding fans of banknotes from a team game.',
      id: 'Peserta lokakarya di atas karpet bermotif, memegang lembaran uang dari sebuah permainan tim.',
    },
  },
  {
    file: 'hero-09.webp',
    alt: {
      en: 'KitaBisa volunteers and children waving on a hillside lawn under a large tree.',
      id: 'Relawan KitaBisa dan anak-anak melambai di halaman rumput di lereng bukit, di bawah pohon besar.',
    },
  },
  {
    file: 'hero-10.webp',
    alt: {
      en: 'The Transjakarta team after a performance, with guitars and a glowing LED sign.',
      id: 'Tim Transjakarta setelah sebuah penampilan, dengan gitar dan papan LED yang menyala.',
    },
  },
  {
    file: 'hero-11.webp',
    alt: {
      en: 'Brama with children in paper heart crowns on the top deck of an open-top Transjakarta bus.',
      id: 'Brama bersama anak-anak bermahkota kertas berbentuk hati di dek atas bus Transjakarta terbuka.',
    },
  },
  {
    file: 'hero-12.webp',
    alt: {
      en: 'Brama with a group of children at a National Children’s Day activity.',
      id: 'Brama bersama sekelompok anak di kegiatan Hari Anak Nasional.',
    },
  },
  {
    file: 'hero-13.webp',
    alt: {
      en: 'Staff and children at "Fun Activities: Merakids" for National Children’s Day at Transjakarta.',
      id: 'Staf dan anak-anak di "Fun Activities: Merakids" untuk Hari Anak Nasional di Transjakarta.',
    },
  },
];

function heroPicture({ file, alt }: { file: string; alt: Bilingual }): Picture {
  const key = `/src/assets/images/hero/${file}`;
  const src = heroSrcs[key];
  const srcSet = heroSrcSets[key];
  const meta = heroMetas[key];
  if (!src || !srcSet || !meta)
    throw new Error(
      `Hero photo "${file}" is listed in site.ts but missing from src/assets/images/hero/`,
    );
  return { src, srcSet, width: meta.width, height: meta.height, alt };
}

/* ── Navigation ───────────────────────────────────────────────────────────── */

/**
 * One list for every page (Brama, 2026-12-17): the capsule at the bottom of
 * the home page and the bar at the top of the others.
 */
export const nav: { home: Bilingual; links: ReadonlyArray<{ label: Bilingual; to: string }> } = {
  home: { en: 'Home', id: 'Beranda' },
  links: [
    { label: { en: 'Works', id: 'Proyek' }, to: '/works' },
    { label: { en: 'Exploration', id: 'Eksplorasi' }, to: '/exploration' },
    { label: { en: 'About Me', id: 'Tentang Saya' }, to: '/about' },
  ],
};

/* ── Home ─────────────────────────────────────────────────────────────────── */

export const hero: {
  /** Shown one at a time inside the hero's frame; the first one loads eagerly. */
  photos: readonly Picture[];
  /** The note's first line is the page's h1. */
  greeting: Bilingual;
  belief: Bilingual;
  /** The note opens in the middle of the screen. */
  openNote: Bilingual;
  closeNote: Bilingual;
  /** Seconds each photograph stays before the next fades in. */
  interval: number;
} = {
  photos: [kitaBisa, ...heroMoments.map(heroPicture)],
  greeting: {
    en: "Hi, I'm Brama, a designer with 6+ years of experience.",
    id: 'Halo, saya Brama, desainer dengan 6+ tahun pengalaman.',
  },
  belief: {
    en: 'I believe in making a positive impact not only through my work, but also through kindness and meaningful contributions to others.',
    id: 'Saya percaya dampak baik tidak hanya lahir dari karya, tapi juga dari kebaikan dan kontribusi yang berarti bagi orang lain.',
  },
  openNote: { en: 'Read the note', id: 'Baca catatan' },
  closeNote: { en: 'Close', id: 'Tutup' },
  interval: 5,
};

/**
 * Kinds of work, the tabs on the Works page.
 * RECONSTRUCTED 2026-12-03: the original lines were overwritten by a file sync;
 * keys and labels rebuilt from how Works.tsx uses them. Check the wording.
 */
export type WorkType = 'mobile' | 'web';
export const workTypes: Record<WorkType, Bilingual> = {
  mobile: { en: 'Mobile app', id: 'Aplikasi mobile' },
  web: { en: 'Web', id: 'Web' },
};

/** A product on the device it runs on, cut out by scripts/work-pictures.mjs. */
export type Device = {
  kind: 'phone' | 'tablet';
  src: string;
  width: number;
  height: number;
  alt: Bilingual;
};

export type WorkItem =
  | {
      status: 'published';
      title: string;
      kind: Bilingual;
      year: number;
      /** Its platform: what the Works page filters by and names on the card. */
      types: readonly WorkType[];
      company: string;
      /** What changed because of it, in a sentence or two, on the Works card. */
      impact: Bilingual;
      /** The cover taken apart for the card, by scripts/work-pictures.mjs: its artwork
       *  (1024 x 672), its colours, and those colours spilled into the glass. */
      pane: { art: string; glow: string; spill: string };
      /** The product itself, on its devices, from the back to the front of the card's picture. */
      devices: readonly Device[];
      /** Measured results only, never estimated; left out when there are none. */
      results?: ReadonlyArray<{ value: string; label: Bilingual }>;
      /** Case-study route; omitted until the case study is published. */
      to?: string;
      cover: Picture;
    }
  | {
      /** A case study being written: shown as a print with a note, no picture. */
      status: 'in-progress';
      title: Bilingual;
      kind: Bilingual;
      note: Bilingual;
      /** A planet not visited yet, in place of the picture on the Works card. */
      planet: string;
    };

export const work: {
  title: Bilingual;
  cta: { label: Bilingual; to: string };
  items: readonly WorkItem[];
} = {
  title: { en: 'My works', id: 'Proyek saya' },
  cta: { label: { en: 'View all works', id: 'Lihat semua karya' }, to: '/works' },
  items: [
    {
      status: 'published',
      title: 'School Bus Tracker',
      kind: { en: 'Mobile app', id: 'Aplikasi mobile' },
      year: 2024,
      types: ['mobile'],
      company: 'Bluebird Group',
      impact: {
        en: 'Parents used to ask staff where their child’s bus was, about 60 times a day. Now they follow it live, and staff hear 4 or 5 questions.',
        id: 'Dulu orang tua bertanya ke petugas soal bus anaknya, sekitar 60 kali sehari. Sekarang mereka memantaunya langsung, dan pertanyaannya tinggal 4 atau 5.',
      },
      devices: [
        {
          kind: 'phone',
          src: schoolBusPhone,
          width: 334,
          height: 666,
          alt: {
            en: 'The tracker on a phone: the bus on a live map, its driver and the steps of the trip.',
            id: 'Tracker di ponsel: posisi bus di peta, pengemudinya, dan tahap perjalanannya.',
          },
        },
      ],
      results: [
        { value: '92%', label: { en: 'fewer daily questions', id: 'lebih sedikit pertanyaan' } },
        { value: '85%', label: { en: 'customer satisfaction', id: 'kepuasan pelanggan' } },
      ],
      to: '/case/school-bus-tracker',
      cover: bigbird,
      pane: { art: schoolBusArt, glow: schoolBusGlow, spill: schoolBusSpill },
    },
    {
      status: 'published',
      title: 'Goldenbird Stock Management',
      kind: { en: 'Integrated platform', id: 'Platform terintegrasi' },
      year: 2024,
      types: ['web'],
      company: 'Goldenbird',
      devices: [
        {
          kind: 'tablet',
          src: goldenbirdTablet,
          width: 917,
          height: 663,
          alt: {
            en: 'The fleet list at the airport pool, with a batch of six cars just sent to Terminal 1.',
            id: 'Daftar armada di pool bandara, dengan enam mobil baru saja dikirim ke Terminal 1.',
          },
        },
        {
          kind: 'phone',
          src: goldenbirdPhone,
          width: 380,
          height: 777,
          alt: {
            en: 'The stock summary of a terminal on a phone, by type of car.',
            id: 'Ringkasan stok sebuah terminal di ponsel, menurut jenis mobil.',
          },
        },
      ],
      impact: {
        en: 'An airport fleet that ran on phone calls and WhatsApp. Now drivers check themselves in, and every terminal sees the cars live.',
        id: 'Armada bandara yang dulu diatur lewat telepon dan WhatsApp. Sekarang pengemudi check-in sendiri, dan tiap terminal melihat mobilnya secara langsung.',
      },
      to: '/case/goldenbird-stock-management',
      cover: goldenbird,
      pane: { art: goldenbirdArt, glow: goldenbirdGlow, spill: goldenbirdSpill },
    },
    {
      status: 'published',
      title: 'Gotrade Account Approval',
      kind: { en: 'Mobile app', id: 'Aplikasi mobile' },
      year: 2025,
      types: ['mobile'],
      company: 'Gotrade',
      devices: [
        {
          kind: 'phone',
          src: gotradePhone,
          width: 378,
          height: 777,
          alt: {
            en: 'The home screen of an account waiting for approval: blue, with the three steps to get there.',
            id: 'Beranda akun yang menunggu persetujuan: biru, dengan tiga langkah menuju akun yang siap.',
          },
        },
      ],
      impact: {
        en: 'People waiting for approval saw an app that looked ready to trade. Now the waiting home is blue, and shows what is left to do.',
        id: 'Dulu orang yang menunggu persetujuan melihat aplikasi yang tampak siap dipakai trading. Sekarang beranda tunggunya biru dan menunjukkan apa yang masih kurang.',
      },
      to: '/case/gotrade-account-approval',
      cover: gotrade,
      pane: { art: gotradeArt, glow: gotradeGlow, spill: gotradeSpill },
    },
    {
      status: 'published',
      title: 'Gotrade Options Trading',
      kind: { en: 'Mobile app', id: 'Aplikasi mobile' },
      year: 2025,
      types: ['mobile'],
      company: 'Gotrade',
      devices: [
        {
          kind: 'phone',
          src: gotradeOptionsPhone,
          width: 378,
          height: 777,
          alt: {
            en: 'The table of options in Gotrade’s Advanced mode: calls on the left, puts on the right, the strike between them.',
            id: 'Tabel options di mode Advanced Gotrade: call di kiri, put di kanan, strike di tengah.',
          },
        },
      ],
      impact: {
        en: 'Gotrade had never offered options, and I had to learn them first. One contract at a time for beginners, a full table for people used to trading.',
        id: 'Gotrade belum pernah punya options, dan saya harus mempelajarinya dulu. Satu kontrak per langkah untuk pemula, satu tabel lengkap untuk yang terbiasa trading.',
      },
      to: '/case/gotrade-options-trading',
      cover: gotradeOptions,
      pane: { art: gotradeOptionsArt, glow: gotradeOptionsGlow, spill: gotradeOptionsSpill },
    },
    {
      status: 'published',
      title: 'Gotrade Referral',
      kind: { en: 'Mobile app', id: 'Aplikasi mobile' },
      year: 2025,
      types: ['mobile'],
      company: 'Gotrade',
      devices: [
        {
          kind: 'phone',
          src: gotradeReferralPhone,
          width: 378,
          height: 777,
          alt: {
            en: 'My rewards: three stocks already opened, and a closed card with a question mark.',
            id: 'Daftar hadiah: tiga saham yang sudah dibuka, dan satu kartu tertutup dengan tanda tanya.',
          },
        },
      ],
      impact: {
        en: 'A referral works the same everywhere. Here the reward is a closed card: a free stock, and you open it to see which one.',
        id: 'Referral di mana-mana sama. Di sini hadiahnya kartu tertutup: saham gratis, dan kamu membukanya untuk tahu saham apa.',
      },
      to: '/case/gotrade-referral',
      cover: gotradeReferral,
      pane: { art: gotradeReferralArt, glow: gotradeReferralGlow, spill: gotradeReferralSpill },
    },
    // Placeholders until more case studies are written (Brama, 2026-12-03):
    // honest "in progress" notes, never invented projects. Replace one by one.
    {
      status: 'in-progress',
      title: { en: 'Next case study', id: 'Studi kasus berikutnya' },
      kind: { en: 'In progress', id: 'Sedang dikerjakan' },
      note: { en: 'More to come.', id: 'Masih ada lagi.' },
      planet: neptuneStill,
    },
  ],
};

/** Words on a case study page. */
/**
 * The Works page.
 * RECONSTRUCTED 2026-12-03 (see workTypes): check the wording.
 */
export const worksPage = {
  heading: { en: 'My works', id: 'Proyek saya' },
  all: { en: 'All', id: 'Semua' },
  platform: { en: 'Platform', id: 'Platform' },
  view: { en: 'View', id: 'Tampilan' },
  list: { en: 'List', id: 'Daftar' },
  grid: { en: 'Grid', id: 'Kisi' },
  company: { en: 'Company', id: 'Perusahaan' },
  year: { en: 'Year', id: 'Tahun' },
} satisfies Record<string, Bilingual>;

/**
 * Words on a case study page.
 * RECONSTRUCTED 2026-12-03 except `back` (see workTypes): check the wording.
 */
/** Words on the before/after image in a case study (ImageCompare). */
export const compareUi = {
  label: {
    en: 'Slide to compare before and after',
    id: 'Geser untuk membandingkan sebelum dan sesudah',
  },
  /** Read out after the percentage: "40% showing before". */
  value: { en: 'showing before', id: 'tampilan sebelum' },
  caption: { en: 'Before / after', id: 'Sebelum / sesudah' },
} satisfies Record<string, Bilingual>;

export const caseStudyUi = {
  loading: { en: 'Loading…', id: 'Memuat…' },
  back: { en: 'Back to my works', id: 'Kembali ke proyek saya' },
  subject: { en: 'Subject', id: 'Subjek' },
  role: { en: 'Role', id: 'Peran' },
  client: { en: 'Client', id: 'Klien' },
  year: { en: 'Year', id: 'Tahun' },
  duration: { en: 'Duration', id: 'Durasi' },
  platform: { en: 'Platform', id: 'Platform' },
  tools: { en: 'Tools', id: 'Alat' },
  flightPath: { en: 'Flight path', id: 'Jalur terbang' },
  steps: { en: 'Steps', id: 'Langkah' },
  solves: { en: 'Solves:', id: 'Menjawab:' },
  pause: { en: 'Pause', id: 'Jeda' },
  play: { en: 'Play', id: 'Putar' },
  learned: { en: 'What I learned', id: 'Yang saya pelajari' },
  whatsNext: { en: "What's next", id: 'Selanjutnya' },
  moreWorks: { en: 'More works', id: 'Proyek lainnya' },
  allWorks: { en: 'All works', id: 'Semua proyek' },
  allWorksTitle: { en: 'Back to my works', id: 'Kembali ke proyek saya' },
  nextWork: { en: 'Next work', id: 'Proyek berikutnya' },
} satisfies Record<string, Bilingual>;

/** The home gallery shows the Playground's shots (src/content/playground.ts). */
export const gallery: {
  title: readonly [Bilingual, Bilingual];
  cta: { label: Bilingual; to: string };
} = {
  title: [
    { en: 'Design', id: 'Galeri' },
    { en: 'Gallery', id: 'Desain' },
  ],
  cta: { label: { en: 'See all', id: 'Lihat semua' }, to: '/exploration' },
};

/** Career Journey prints: each company's logo centred on a soft brand tint (Figma "Design Showcase" → Experience, 276:200). */
const logoPrint = (src: string, srcSet: string, place: string): Picture => ({
  src,
  srcSet,
  width: 1104,
  height: 800,
  alt: { en: `${place} logo`, id: `Logo ${place}` },
});

export type JourneyStop = {
  role: string;
  place: string;
  from: string;
  to: Bilingual;
  photo?: Picture;
  /** What the company does, e.g. "Transportation". Shown on the open card. */
  field?: Bilingual;
  /** Projects or products Brama handled there. Shown on the open card. */
  projects?: readonly string[];
  /** Photographs from the job, shown in turn on the open card. */
  photos?: readonly Picture[];
};

/** A stop's years: "2022 – 2024", or just "2025" when it began and ended the same year. */
export function periodOf(stop: JourneyStop, to: string) {
  return stop.from === to ? stop.from : `${stop.from} – ${to}`;
}

/** DUMMY: three of the hero photographs, standing in for photos of a job. */
function dummyPhotos(from: number): Picture[] {
  return hero.photos.slice(from, from + 3);
}

export const journey: {
  title: readonly [Bilingual, Bilingual];
  /** Set inside the title, after it. */
  range: Bilingual;
  cta: { label: Bilingual; to: string };
  nextNote: Bilingual;
  nextLabel: Bilingual;
  /** Words on the card a stop opens into. */
  detail: {
    open: Bilingual;
    field: Bilingual;
    period: Bilingual;
    role: Bilingual;
    projects: Bilingual;
    close: Bilingual;
    previous: Bilingual;
    next: Bilingual;
  };
  /** Oldest first. */
  stops: readonly JourneyStop[];
} = {
  title: [
    { en: 'Career', id: 'Perjalanan' },
    { en: 'Journey', id: 'Karier' },
  ],
  range: { en: '2019 – Present', id: '2019 – Sekarang' },
  cta: { label: { en: 'See all', id: 'Lihat semua' }, to: '/experience' },
  nextNote: { en: 'next stop: your team? →', id: 'pemberhentian berikutnya: timmu? →' },
  nextLabel: { en: 'Next stop, not yet known', id: 'Pemberhentian berikutnya, belum diketahui' },
  detail: {
    open: { en: 'Read about this role', id: 'Baca tentang peran ini' },
    field: { en: 'Field', id: 'Bidang' },
    period: { en: 'Period', id: 'Periode' },
    role: { en: 'Role', id: 'Peran' },
    projects: { en: 'Projects & products', id: 'Proyek & produk' },
    close: { en: 'Close', id: 'Tutup' },
    previous: { en: 'Previous photo', id: 'Foto sebelumnya' },
    next: { en: 'Next photo', id: 'Foto berikutnya' },
  },
  // DUMMY (Brama, 2026-12-03): `field`, `projects` and `photos` below are
  // placeholders until Brama sends the real ones. The photos are his hero
  // photographs, not pictures of these jobs. Replace every one before launch.
  // Job titles stay in English in both languages: that is how they are written
  // in the Indonesian design industry, and translating them would read as odd.
  stops: [
    {
      role: 'Freelance Designer',
      place: 'Humblebee',
      photo: logoPrint(logoHumblebeeSrc, logoHumblebeeSet, 'Humblebee'),
      from: '2019',
      to: { en: 'Present', id: 'Sekarang' },
      field: { en: 'Design studio', id: 'Studio desain' },
      projects: ['Project one', 'Project two', 'Project three'],
      photos: dummyPhotos(0),
    },
    {
      role: 'Product Designer',
      place: 'Bluebird Group',
      photo: logoPrint(logoBluebirdSrc, logoBluebirdSet, 'Bluebird Group'),
      from: '2022',
      to: { en: '2024', id: '2024' },
      field: { en: 'Transportation', id: 'Transportasi' },
      projects: ['Project one', 'Project two', 'Project three'],
      photos: dummyPhotos(3),
    },
    {
      role: 'Lead Product Design',
      place: 'Transjakarta',
      photo: logoPrint(logoTransjakartaSrc, logoTransjakartaSet, 'Transjakarta'),
      from: '2024',
      to: { en: '2025', id: '2025' },
      field: { en: 'Public transport', id: 'Transportasi publik' },
      projects: ['Project one', 'Project two', 'Project three'],
      photos: dummyPhotos(6),
    },
    {
      role: 'Senior Product Designer',
      place: 'Gotrade',
      photo: logoPrint(logoGotradeSrc, logoGotradeSet, 'Gotrade'),
      from: '2025',
      to: { en: '2025', id: '2025' },
      field: { en: 'Investing app', id: 'Aplikasi investasi' },
      // From Brama's own Gotrade shots in the Playground (real work, not dummy).
      projects: ['Options trading', 'Demo account', 'Referral program'],
      photos: shots.filter((shot) => shot.id.startsWith('gotrade-')),
    },
    {
      role: 'UI/UX Lead',
      place: 'Bali Love',
      photo: logoPrint(logoBaliLoveSrc, logoBaliLoveSet, 'Bali Love'),
      from: '2025',
      to: { en: '2026', id: '2026' },
      field: { en: 'Weddings & events', id: 'Pernikahan & acara' },
      projects: ['Project one', 'Project two', 'Project three'],
      photos: dummyPhotos(9),
    },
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
  cta: { label: { en: 'Read about me', id: 'Baca tentang saya' }, to: '/about' },
};

export const footer: {
  title: readonly [Bilingual, Bilingual];
  links: ReadonlyArray<keyof typeof profiles>;
  atsCv: { label: Bilingual; href: string; download: true };
  copyright: string;
  backToTop: Bilingual;
} = {
  title: [
    { en: "Let's create", id: 'Mari ciptakan' },
    { en: 'magic together', id: 'keajaiban bersama' },
  ],
  links: ['cv', 'linkedin', 'dribbble', 'instagram'],
  /** Plain single-column CV for applicant tracking systems. */
  atsCv: {
    label: { en: 'ATS-friendly CV version', id: 'Versi CV ramah ATS' },
    href: cvInDrive('19OVlSFNxTX6dhDUEsZ2VXTwzb3qH1yZS'),
    download: true,
  },
  copyright: '© 2026 Brama Damuharta',
  backToTop: { en: 'Back to top ↑', id: 'Kembali ke atas ↑' },
};

/* ── Home: the universe ───────────────────────────────────────────────────── */

export type PlanetId =
  'mercury' | 'venus' | 'earth' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune';

export const universe: {
  /** The opening line, one entry per word: each rises in turn. */
  welcome: { en: ReadonlyArray<string>; id: ReadonlyArray<string> };
  /** Who this is, beside the system while it is left alone. The greeting is the page's h1. */
  hello: { greeting: Bilingual; name: string; experience: Bilingual; belief: Bilingual };
  /** The way in, under the opening line; its wording while the scene loads. */
  start: Bilingual;
  loading: Bilingual;
  navLabel: Bilingual;
  canvasLabel: Bilingual;
  /** Alt text of the still picture shown when the browser cannot draw the scene. */
  stillAlt: Bilingual;
  planetsLabel: Bilingual;
  backToOverview: Bilingual;
  skipIntro: Bilingual;
  planets: Record<PlanetId, Bilingual>;
  sun: Bilingual;
} = {
  welcome: {
    en: ['Welcome', 'to', 'my', 'universe'],
    id: ['Selamat', 'datang', 'di', 'semestaku'],
  },
  hello: {
    greeting: { en: 'Hi, I’m', id: 'Halo, saya' },
    name: 'Brama Damuharta',
    experience: {
      en: 'Designer with 6+ years of experience and 10+ products delivered.',
      id: 'Desainer dengan 6+ tahun pengalaman dan 10+ produk yang sudah dikerjakan.',
    },
    belief: {
      en: 'I design the way I look at the night sky: the further you explore, the more beauty you find.',
      id: 'Saya mendesain seperti memandang langit malam: makin jauh menjelajah, makin banyak yang indah.',
    },
  },
  start: { en: 'Start exploring', id: 'Mulai menjelajah' },
  loading: { en: 'Lighting the stars', id: 'Menyalakan bintang' },
  navLabel: { en: 'Main', id: 'Utama' },
  canvasLabel: {
    en: 'The solar system. Drag to turn it, scroll or pinch to zoom.',
    id: 'Tata surya. Geser untuk memutar, gulir atau cubit untuk memperbesar.',
  },
  stillAlt: {
    en: 'The solar system seen from low over the orbits: the Sun shining at the top, Earth large in front on the right, the other planets small in the distance among dust and stars.',
    id: 'Tata surya dilihat rendah di atas bidang orbit: Matahari bersinar di atas, Bumi besar di depan kanan, planet lain kecil di kejauhan di antara debu dan bintang.',
  },
  planetsLabel: { en: 'Planets', id: 'Planet' },
  backToOverview: { en: 'Back to the whole system', id: 'Kembali ke seluruh sistem' },
  skipIntro: { en: 'Press any key to skip', id: 'Tekan tombol apa saja untuk melewati' },
  planets: {
    mercury: { en: 'Mercury', id: 'Merkurius' },
    venus: { en: 'Venus', id: 'Venus' },
    earth: { en: 'Earth', id: 'Bumi' },
    mars: { en: 'Mars', id: 'Mars' },
    jupiter: { en: 'Jupiter', id: 'Jupiter' },
    saturn: { en: 'Saturn', id: 'Saturnus' },
    uranus: { en: 'Uranus', id: 'Uranus' },
    neptune: { en: 'Neptune', id: 'Neptunus' },
  },
  sun: { en: 'The Sun', id: 'Matahari' },
};

/**
 * Shown on the About and Contact pages. The home page's planet maps are licensed CC BY
 * 4.0: the credit and both links must stay on the site as long as they do.
 */
export const mapCredit: {
  label: Bilingual;
  source: { name: string; href: string };
  licence: { name: string; href: string };
} = {
  label: { en: 'Planet maps:', id: 'Peta planet:' },
  source: { name: 'Solar System Scope', href: 'https://www.solarsystemscope.com/textures/' },
  licence: { name: 'CC BY 4.0', href: 'https://creativecommons.org/licenses/by/4.0/' },
};

/* ── Other pages ──────────────────────────────────────────────────────────── */

/** The 404 page: a link that leads nowhere. */
export const notFoundPage: { heading: Bilingual; body: Bilingual; back: Bilingual } = {
  heading: { en: 'Page not found', id: 'Halaman tidak ditemukan' },
  body: {
    en: 'The link may be wrong, or the case study is not published yet.',
    id: 'Tautannya mungkin salah, atau studi kasusnya belum terbit.',
  },
  back: { en: 'Back to home', id: 'Kembali ke beranda' },
};

export const placeholderPage: { heading: Bilingual; body: Bilingual; back: Bilingual } = {
  heading: { en: 'This page is on the drawing board', id: 'Halaman ini masih di meja gambar' },
  body: {
    en: 'It is being built right now. The Works page has the case studies in the meantime.',
    id: 'Sedang dibangun. Sementara itu, studi kasus ada di halaman Proyek.',
  },
  back: { en: 'Back to home', id: 'Kembali ke beranda' },
};

export const ui = {
  skipToContent: { en: 'Skip to content', id: 'Lompat ke konten' },
  mainNav: { en: 'Main', id: 'Utama' },
  openMenu: { en: 'Menu', id: 'Menu' },
  closeMenu: { en: 'Close', id: 'Tutup' },
  opensInNewTab: { en: 'opens in a new tab', id: 'buka di tab baru' },
} satisfies Record<string, Bilingual>;
