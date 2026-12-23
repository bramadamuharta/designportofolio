/*
 * The About page (Brama, 2026-12-18; laid out again 2026-12-23): who Brama is, the
 * whole career on one map of the years, the people, the awards and training, and
 * how to reach him. Every fact here is from his CV of 2026-12-23 (the
 * ATS version is the fuller one), nothing added: Job titles stay in English
 * in both languages, as they are written in the Indonesian design industry.
 */
import craterSet from '@/assets/images/brama-crater.webp?w=700;1100;1753&format=webp&quality=82&as=srcset';
import craterSrc from '@/assets/images/brama-crater.webp?w=1100&format=webp&quality=82&url';
import teamSet from '@/assets/images/hero/hero-10.webp?w=640;1024;1600;2000&format=webp&quality=78&as=srcset';
import teamSrc from '@/assets/images/hero/hero-10.webp?w=1024&format=webp&quality=78&url';
import startupSet from '@/assets/images/hero/hero-01.webp?w=640;1024;1600&format=webp&quality=78&as=srcset';
import startupSrc from '@/assets/images/hero/hero-01.webp?w=1024&format=webp&quality=78&url';
import kitaBisaSet from '@/assets/images/kitabisa.webp?w=640;1024;1600&format=webp&quality=78&as=srcset';
import kitaBisaSrc from '@/assets/images/kitabisa.webp?w=1024&format=webp&quality=78&url';
import transjakartaSet from '@/assets/images/journey/journey-transjakarta.png?w=320;640&aspect=1:1&fit=contain&background=%23ecf0f8&format=webp&quality=86&as=srcset';
import transjakartaSrc from '@/assets/images/journey/journey-transjakarta.png?w=320&aspect=1:1&fit=contain&background=%23ecf0f8&format=webp&quality=86&url';
import gotradeSet from '@/assets/images/journey/journey-gotrade.png?w=320;640&aspect=1:1&fit=cover&format=webp&quality=86&as=srcset';
import gotradeSrc from '@/assets/images/journey/journey-gotrade.png?w=320&aspect=1:1&fit=cover&format=webp&quality=86&url';
import bluebirdSet from '@/assets/images/journey/journey-bluebird.png?w=320;640&aspect=1:1&fit=cover&format=webp&quality=86&as=srcset';
import bluebirdSrc from '@/assets/images/journey/journey-bluebird.png?w=320&aspect=1:1&fit=cover&format=webp&quality=86&url';
import baliLoveMark from '@/assets/images/journey/mark-bali-love.png?w=96&format=webp&quality=86&url';
import gotradeMark from '@/assets/images/journey/mark-gotrade.png?w=96&format=webp&quality=86&url';
import transjakartaMark from '@/assets/images/journey/mark-transjakarta.png?w=96&format=webp&quality=86&url';
import humblebeeSet from '@/assets/images/journey/journey-humblebee.png?w=320;640&aspect=1:1&fit=cover&format=webp&quality=86&as=srcset';
import humblebeeSrc from '@/assets/images/journey/journey-humblebee.png?w=320&aspect=1:1&fit=cover&format=webp&quality=86&url';
import baliLoveSet from '@/assets/images/journey/journey-bali-love.png?w=320;640&aspect=1:1&fit=contain&background=%23f5eee6&format=webp&quality=86&as=srcset';
import baliLoveSrc from '@/assets/images/journey/journey-bali-love.png?w=320&aspect=1:1&fit=contain&background=%23f5eee6&format=webp&quality=86&url';
import type { Month } from '@/components/about/journey';
import type { Bilingual, Picture } from './site';

export type Role = {
  title: string;
  from: Month;
  to: Month | 'present';
  /** A role that led a team or the company, by its title or the CV: sunlit on the map. */
  led?: boolean;
};
export type Place = {
  name: string;
  /** What the company does, in a word or two. */
  field: Bilingual;
  roles: readonly Role[];
  /** What he worked on there, by name, parted by commas: short (Brama, 2026-12-23). */
  projects: Bilingual;
  /**
   * The company's logo on a ground of its own, shown as a square cut from the
   * middle (see the imports at the top). Left out until there is one.
   */
  logo?: Pick<Picture, 'src' | 'srcSet'>;
};

/**
 * Brama at Kawah Putih with the sky taken out (scripts/about-portrait.mjs):
 * the universe behind the page is the sky instead.
 */
const portrait: Picture = {
  src: craterSrc,
  srcSet: craterSet,
  width: 1753,
  height: 2000,
  alt: {
    en: 'Brama leaning on a bare tree at Kawah Putih, West Java, arms folded, a hiking pole beside him and the green crater ridge behind.',
    id: 'Brama bersandar di pohon gundul di Kawah Putih, Jawa Barat, tangan bersedekap, tongkat mendaki di sampingnya dan punggungan kawah hijau di belakang.',
  },
};

export const about = {
  /** The tab's title. */
  title: { en: 'About me', id: 'Tentang saya' } as Bilingual,
  name: 'Brama Damuharta',
  // The word joiner keeps "Co-Founder" on one line.
  roles: {
    en: 'Senior Product Designer, Illustrator, Co-\u2060Founder and CMO of Nomi',
    id: 'Senior Product Designer, Illustrator, Co-\u2060Founder dan CMO Nomi',
  } as Bilingual,
  portrait,
  /** From the profile in the CV, in the first person. */
  summary: {
    title: { en: 'Summary', id: 'Ringkasan' } as Bilingual,
    /** A company in braces has its sign before it (`marks`). */
    paragraphs: [
      {
        en: 'I’m a senior product designer with an Information Systems degree and more than six years in fintech, transportation, logistics and consumer technology.',
        id: 'Saya senior product designer lulusan Sistem Informasi, dengan pengalaman lebih dari enam tahun di fintech, transportasi, logistik, dan teknologi konsumen.',
      },
      {
        en: 'I’ve led design at {Bali Love}, {Gotrade} and {Transjakarta}, on products used by millions, and worked with Force of Nature, Blue Bird Group, Pegadaian, ZAKKI and GOTOKO.',
        id: 'Saya pernah memimpin desain di {Bali Love}, {Gotrade}, dan {Transjakarta} untuk produk yang dipakai jutaan orang, serta bekerja dengan Force of Nature, Blue Bird Group, Pegadaian, ZAKKI, dan GOTOKO.',
      },
      {
        en: 'Today I’m co-founder and CMO of Nomi and a UI/UX mentor at Hacktiv8. I build design systems from scratch and mentor design teams, with people from five countries so far.',
        id: 'Kini saya co-founder dan CMO Nomi serta mentor UI/UX di Hacktiv8. Saya membangun design system dari nol dan membimbing tim desain, sejauh ini bersama orang-orang dari lima negara.',
      },
    ] as readonly Bilingual[],
  },
  /** The sign alone, cut from the logo of the same name in this folder. */
  marks: {
    'Bali Love': baliLoveMark,
    Gotrade: gotradeMark,
    Transjakarta: transjakartaMark,
  } as Record<string, string>,
  /** Three facts, set large: two from the CV, the projects counted by Brama. */
  facts: [
    { value: '6+', label: { en: 'years in design', id: 'tahun mendesain' } },
    { value: '5+', label: { en: 'countries in my teams', id: 'negara dalam tim saya' } },
    // The CV's count, the same on the home page (Brama, 2026-12-23).
    { value: '10+', label: { en: 'products designed', id: 'produk didesain' } },
  ] as ReadonlyArray<{ value: string; label: Bilingual }>,

  journey: {
    title: { en: 'Career journey', id: 'Perjalanan karier' } as Bilingual,
    lead: {
      en: 'Fifteen places, often several at once. Where the line is sunlit, I was leading. Choose one for the details.',
      id: 'Lima belas tempat, sering beberapa sekaligus. Garis yang tersinari berarti saya memimpin. Pilih salah satu untuk detailnya.',
    } as Bilingual,
    projects: { en: 'Projects', id: 'Proyek' } as Bilingual,
    /** The last line of the map: it begins today, and leads to the contact. */
    next: { en: 'Next stop: your team?', id: 'Pemberhentian berikutnya: timmu?' } as Bilingual,
  },
  /** In the order they began; the page sorts them again (journey.ts). */
  places: [
    {
      name: 'Humblebee EZ Design',
      logo: { src: humblebeeSrc, srcSet: humblebeeSet },
      field: { en: 'Design studio', id: 'Studio desain' },
      roles: [{ title: 'Freelance Designer', from: '2019-06', to: 'present' }],
      projects: {
        en: 'Growth Signal, Commerce Signal, GBI PRJ CK7, Humahire, Etclass, BumDes Badung, Zibigi',
        id: 'Growth Signal, Commerce Signal, GBI PRJ CK7, Humahire, Etclass, BumDes Badung, Zibigi',
      },
    },
    {
      name: 'Diskominfo Badung',
      field: { en: 'Government', id: 'Pemerintahan' },
      roles: [
        { title: 'UI/UX & Full-stack Web Programmer Intern', from: '2021-03', to: '2021-06' },
      ],
      projects: { en: 'Responsive website', id: 'Situs responsif' },
    },
    {
      name: 'Skilvul',
      field: { en: 'Education technology', id: 'Teknologi pendidikan' },
      roles: [{ title: 'UI/UX Designer Intern', from: '2021-08', to: '2021-12' }],
      projects: { en: 'CAMPAIGN app', id: 'Aplikasi CAMPAIGN' },
    },
    {
      name: 'Blue Bird Group',
      logo: { src: bluebirdSrc, srcSet: bluebirdSet },
      field: { en: 'Transportation', id: 'Transportasi' },
      roles: [
        { title: 'UI/UX Designer Intern', from: '2022-05', to: '2022-09' },
        { title: 'Product Designer', from: '2022-09', to: '2024-11' },
      ],
      projects: {
        en: 'Goldenbird, Bigbird, School Bus System, MyBB Parent App, Corporate Portal, Corporate Logistics, E-Timesheet, E-Billing',
        id: 'Goldenbird, Bigbird, School Bus System, MyBB Parent App, Corporate Portal, Corporate Logistics, E-Timesheet, E-Billing',
      },
    },
    {
      name: 'GOTOKO',
      field: { en: 'E-commerce', id: 'E-commerce' },
      roles: [{ title: 'Product Designer', from: '2022-08', to: '2022-10' }],
      projects: {
        en: 'Ordering, Checkout, Inventory portal',
        id: 'Pemesanan, Checkout, Portal inventaris',
      },
    },
    {
      name: 'Harisenin.com',
      field: { en: 'Education', id: 'Pendidikan' },
      roles: [
        {
          title: 'Class Assistant, UI/UX Design & Product Manager Bootcamp',
          from: '2022-09',
          to: '2022-12',
        },
      ],
      projects: { en: 'UI/UX and product bootcamp', id: 'Bootcamp UI/UX dan produk' },
    },
    {
      name: 'ZAKKI',
      field: { en: 'Social platform', id: 'Platform sosial' },
      roles: [
        { title: 'Product Designer', from: '2022-10', to: '2022-11' },
        { title: 'Lead Product Designer', from: '2022-11', to: '2023-06', led: true },
        { title: 'Product Advisor', from: '2023-06', to: '2025-08' },
      ],
      projects: { en: 'KIMAR', id: 'KIMAR' },
    },
    {
      name: 'Skyworx Indonesia',
      field: { en: 'Software', id: 'Perangkat lunak' },
      roles: [{ title: 'Freelance Product/UI/UX Designer', from: '2023-08', to: '2025-08' }],
      projects: {
        en: 'Canme! by Pegadaian, Canme! Agent App',
        id: 'Canme! dari Pegadaian, Canme! Agent App',
      },
    },
    {
      name: 'Nexus Creative ID',
      field: { en: 'Creative studio', id: 'Studio kreatif' },
      roles: [
        { title: 'Co-Founder & Business Analyst', from: '2024-08', to: '2025-08', led: true },
      ],
      projects: {
        en: 'Local and international client projects',
        id: 'Proyek klien lokal dan internasional',
      },
    },
    {
      name: 'Transjakarta',
      logo: { src: transjakartaSrc, srcSet: transjakartaSet },
      field: { en: 'Public transport', id: 'Transportasi publik' },
      roles: [
        { title: 'Product Designer', from: '2024-11', to: '2025-01' },
        { title: 'Senior Product Designer', from: '2025-01', to: '2025-03', led: true },
        { title: 'Lead Product Designer', from: '2025-03', to: '2025-08', led: true },
      ],
      projects: {
        en: 'Transjakarta App, On-Board Unit, Dashboard Web, SYNTRA, Vehicle Inspection Platform, Reporting & Monitoring Tools',
        id: 'Transjakarta App, On-Board Unit, Dashboard Web, SYNTRA, Vehicle Inspection Platform, Reporting & Monitoring Tools',
      },
    },
    {
      name: 'Force of Nature',
      field: { en: 'Brand websites', id: 'Situs brand' },
      roles: [{ title: 'Web Developer', from: '2025-05', to: '2025-11' }],
      projects: {
        en: '5+ websites in Framer and WordPress',
        id: '5+ situs di Framer dan WordPress',
      },
    },
    {
      name: 'Gotrade',
      logo: { src: gotradeSrc, srcSet: gotradeSet },
      field: { en: 'Fintech, trading', id: 'Fintech, trading' },
      roles: [{ title: 'Senior Product Designer', from: '2025-09', to: '2025-11' }],
      projects: {
        en: 'Lumen App, Lumen Web, Gotrade App, Gotrade Web',
        id: 'Lumen App, Lumen Web, Gotrade App, Gotrade Web',
      },
    },
    {
      name: 'Bali Love',
      logo: { src: baliLoveSrc, srcSet: baliLoveSet },
      field: { en: 'Weddings', id: 'Pernikahan' },
      roles: [{ title: 'UI/UX Lead', from: '2025-11', to: '2026-09', led: true }],
      projects: {
        en: 'Mobile app, Website, Brand, Design system',
        id: 'Aplikasi mobile, Situs, Brand, Design system',
      },
    },
    {
      name: 'Nomi',
      field: { en: 'AI, no-code', id: 'AI, tanpa kode' },
      roles: [{ title: 'Co-Founder & CMO', from: '2026-09', to: 'present', led: true }],
      projects: { en: 'Nomi app', id: 'Aplikasi Nomi' },
    },
    {
      name: 'Hacktiv8 Indonesia',
      field: { en: 'Education technology', id: 'Teknologi pendidikan' },
      roles: [{ title: 'UI/UX Mentor', from: '2026-12', to: 'present' }],
      projects: { en: 'UI/UX mentoring', id: 'Mentoring UI/UX' },
    },
  ] as readonly Place[],

  people: {
    title: { en: 'The people beside me', id: 'Rekan perjalanan' } as Bilingual,
    lead: {
      en: 'I’ve led designers from Nigeria, China, India, England and the USA. Today I mentor at Hacktiv8, and in 2024 I coordinated the IOF event at the DPR RI Building for Citizen OS Foundation.',
      id: 'Saya pernah memimpin desainer dari Nigeria, Tiongkok, India, Inggris, dan Amerika. Kini saya menjadi mentor di Hacktiv8, dan pada 2024 saya mengoordinasi acara IOF di Gedung DPR RI untuk Citizen OS Foundation.',
    } as Bilingual,
    photos: [
      {
        src: teamSrc,
        srcSet: teamSet,
        width: 2400,
        height: 1400,
        alt: {
          en: 'The Transjakarta team after a performance, with guitars and a glowing LED sign.',
          id: 'Tim Transjakarta setelah sebuah penampilan, dengan gitar dan papan LED yang menyala.',
        },
        caption: {
          en: 'The Transjakarta team, after playing a set',
          id: 'Tim Transjakarta, seusai tampil',
        },
      },
      {
        src: startupSrc,
        srcSet: startupSet,
        width: 2368,
        height: 1384,
        alt: {
          en: 'A team at Bandung Startup Weekend posing in front of the event backdrop with a "Top 10" board.',
          id: 'Sebuah tim di Bandung Startup Weekend berpose di depan backdrop acara dengan papan "Top 10".',
        },
        caption: {
          en: 'Top 10 at Bandung Startup Weekend',
          id: 'Top 10 di Bandung Startup Weekend',
        },
      },
      {
        src: kitaBisaSrc,
        srcSet: kitaBisaSet,
        width: 2000,
        height: 1265,
        alt: {
          en: 'Brama with the KitaBisa volunteers and the children they hosted, gathered on the steps of a gallery.',
          id: 'Brama bersama relawan KitaBisa dan anak-anak yang mereka dampingi, berkumpul di tangga sebuah galeri.',
        },
        caption: {
          en: 'Volunteering with KitaBisa',
          id: 'Menjadi relawan bersama KitaBisa',
        },
      },
    ] as ReadonlyArray<Picture & { caption: Bilingual }>,
  },

  /** From the CV's awards, education and certifications. */
  credentials: {
    title: { en: 'Awards and training', id: 'Penghargaan dan pendidikan' } as Bilingual,
    awards: [
      {
        place: { en: '2nd place', id: 'Juara 2' },
        what: {
          en: 'Best Startup, with Nomi. Garuda Spark Lab West Java, 2026, out of 20 startups.',
          id: 'Best Startup, bersama Nomi. Garuda Spark Lab Jawa Barat 2026, dari 20 startup.',
        },
      },
      {
        place: { en: 'Top 8', id: '8 besar' },
        what: {
          en: 'PITCOMFEST UI/UX Design Competition, 2021, out of 100+ participants nationwide.',
          id: 'PITCOMFEST UI/UX Design Competition 2021, dari 100+ peserta se-Indonesia.',
        },
      },
    ] as ReadonlyArray<{ place: Bilingual; what: Bilingual }>,
    degree: {
      name: {
        en: 'Bachelor of Computer Science, Information Systems',
        id: 'Sarjana Komputer, Sistem Informasi',
      } as Bilingual,
      where: 'ITB STIKOM Bali, 2018\u00a0–\u00a02022',
    },
    certificates: [
      { name: 'Product Management', by: 'RevoU' },
      { name: 'Project Management Associate', by: 'Logical Operations, 2022' },
      { name: 'Software Development, Programmer, grade A', by: 'BNSP, 2020' },
      { name: 'UI/UX Design Mastery, Gold', by: 'Skilvul, 2021' },
      { name: 'Networking Security, grade A', by: 'ForeSec, 2021' },
    ],
  },

  contact: {
    title: [
      { en: "Let's create", id: 'Mari ciptakan' },
      { en: 'magic together', id: 'keajaiban bersama' },
    ] as readonly [Bilingual, Bilingual],
    lead: {
      en: 'For a role, a project or a chat about design, email me or message me on WhatsApp.',
      id: 'Untuk pekerjaan, proyek, atau sekadar ngobrol soal desain, kirim email atau pesan WhatsApp.',
    } as Bilingual,
    email: {
      label: { en: 'Email', id: 'Email' } as Bilingual,
      value: 'bramadamuharta2005@gmail.com',
      href: 'mailto:bramadamuharta2005@gmail.com',
    },
    phone: {
      label: { en: 'WhatsApp or phone', id: 'WhatsApp atau telepon' } as Bilingual,
      value: '+62 858 5897 2491',
      href: 'https://wa.me/6285858972491',
    },
    elsewhere: { en: 'Elsewhere', id: 'Di tempat lain' } as Bilingual,
    /** Under the facts, on the first screen. */
    cta: { en: 'Get in touch', id: 'Hubungi saya' } as Bilingual,
  },
};
