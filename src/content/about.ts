/*
 * The About page (Brama, 2026-12-18): who Brama is, the whole career journey and
 * how to reach him. Every fact here is from his CV (public/cv), nothing added:
 * the numbers are the ones he measured there. Job titles stay in English in both
 * languages, as they are written in the Indonesian design industry.
 */
import portraitSet from '@/assets/images/brama-kawah-putih.webp?w=640;1024;1600&format=webp&quality=78&as=srcset';
import portraitSrc from '@/assets/images/brama-kawah-putih.webp?w=1024&format=webp&quality=78&url';
import type { Month } from '@/components/about/journey';
import type { Bilingual, Picture } from './site';

export type Role = { title: string; from: Month; to: Month | 'present' };
export type Place = {
  name: string;
  where: Bilingual;
  roles: readonly Role[];
  /** What was done there, in a sentence: a measured result wherever the CV has one. */
  note: Bilingual;
};

const portrait: Picture = {
  src: portraitSrc,
  srcSet: portraitSet,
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
  roles: 'Lead Product Designer · UI/UX Lead · Co-Founder',
  portrait,
  summary: [
    {
      en: 'I’m a product designer with a computer science degree and more than six years of designing and leading digital products, for public transport, fintech, logistics, weddings, AI and social impact.',
      id: 'Saya desainer produk berlatar ilmu komputer, dengan lebih dari enam tahun mendesain dan memimpin produk digital: transportasi publik, fintech, logistik, pernikahan, AI, dan dampak sosial.',
    },
    {
      en: 'I led the design team at Transjakarta and UI/UX at Bali Love, built design systems from scratch and worked with teams across five countries. Today I’m co-founder and CMO of Nomi, a no-code AI assistant.',
      id: 'Saya pernah memimpin tim desain di Transjakarta dan UI/UX di Bali Love, membangun design system dari nol, dan bekerja dengan tim dari lima negara. Sekarang saya co-founder dan CMO Nomi, asisten AI tanpa kode.',
    },
    {
      en: 'Alongside the work I mentor designers in two communities, Coptera Career and Bisain.id.',
      id: 'Di sela pekerjaan, saya membimbing desainer di dua komunitas, Coptera Career dan Bisain.id.',
    },
  ] as readonly Bilingual[],
  /** Three facts, set large: two from the CV, the projects counted by Brama. */
  facts: [
    { value: '6+', label: { en: 'years designing products', id: 'tahun mendesain produk' } },
    { value: '5+', label: { en: 'countries in my teams', id: 'negara dalam tim saya' } },
    // Brama's own count (2026-12-18): the CV does not total them.
    { value: '100+', label: { en: 'projects designed', id: 'proyek didesain' } },
  ] as ReadonlyArray<{ value: string; label: Bilingual }>,

  journey: {
    title: { en: 'Career journey', id: 'Perjalanan karier' } as Bilingual,
    range: { en: '2019 – today', id: '2019 – sekarang' } as Bilingual,
    /** At the end of the route, just before the contact. */
    next: { en: 'Next stop: your team?', id: 'Pemberhentian berikutnya: timmu?' } as Bilingual,
  },
  /** In the order they began; the page sorts them again (journey.ts), so order here is free. */
  places: [
    {
      name: 'Humblebee EZ Design',
      where: { en: 'Jakarta, remote', id: 'Jakarta, jarak jauh' },
      roles: [{ title: 'Freelance Designer', from: '2019-06', to: 'present' }],
      note: {
        en: 'My own practice beside every full-time role: apps, websites, packaging and print, for Growth Signal, Humahire, Etclass and Udayana University.',
        id: 'Praktik desain saya sendiri di samping setiap pekerjaan tetap: aplikasi, situs, kemasan, dan cetak, untuk Growth Signal, Humahire, Etclass, dan Universitas Udayana.',
      },
    },
    {
      name: 'Diskominfo Badung',
      where: { en: 'Bali', id: 'Bali' },
      roles: [
        { title: 'UI/UX & Full-stack Web Programmer Intern', from: '2021-03', to: '2021-06' },
      ],
      note: {
        en: 'Designed a responsive website and built it myself, from the design to the HTML and CSS.',
        id: 'Mendesain situs responsif lalu membangunnya sendiri, dari desain sampai HTML dan CSS.',
      },
    },
    {
      name: 'Skilvul',
      where: { en: 'Jakarta', id: 'Jakarta' },
      roles: [{ title: 'UI/UX Designer Intern', from: '2021-08', to: '2021-12' }],
      note: {
        en: 'Redesigned the CAMPAIGN app and designed its gamification, which was well received in usability testing.',
        id: 'Mendesain ulang aplikasi CAMPAIGN beserta sistem gamifikasinya, yang diterima baik saat uji usabilitas.',
      },
    },
    {
      name: 'Bluebird Group',
      where: { en: 'Jakarta', id: 'Jakarta' },
      roles: [
        { title: 'UI/UX Designer Intern', from: '2022-05', to: '2022-09' },
        { title: 'Product Designer', from: '2022-09', to: '2024-11' },
      ],
      note: {
        en: 'Designed the Goldenbird and Bigbird products and the School Bus Tracker, with field research in schools, airports and warehouses: Goldenbird’s NPS rose 40%.',
        id: 'Mendesain produk Goldenbird dan Bigbird serta School Bus Tracker, dengan riset lapangan di sekolah, bandara, dan gudang: NPS Goldenbird naik 40%.',
      },
    },
    {
      name: 'GOTOKO',
      where: { en: 'Jakarta', id: 'Jakarta' },
      roles: [{ title: 'Product Designer', from: '2022-08', to: '2022-10' }],
      note: {
        en: 'Streamlined ordering and the checkout: 28% more completed transactions, 10% fewer abandoned carts.',
        id: 'Merapikan alur pemesanan dan checkout: transaksi selesai naik 28%, keranjang yang ditinggal turun 10%.',
      },
    },
    {
      name: 'Harisenin.com',
      where: { en: 'Jakarta', id: 'Jakarta' },
      roles: [
        {
          title: 'Class Assistant, UI/UX Design & Product Manager Bootcamp',
          from: '2022-09',
          to: '2022-12',
        },
      ],
      note: {
        en: 'Led class sessions and supported the mentors and students of a UI/UX and product bootcamp.',
        id: 'Memandu sesi kelas serta mendampingi mentor dan peserta bootcamp UI/UX dan produk.',
      },
    },
    {
      name: 'ZAKKI',
      where: { en: 'Semarang', id: 'Semarang' },
      roles: [
        { title: 'Product Designer', from: '2022-10', to: '2022-11' },
        { title: 'Lead Product Designer', from: '2022-11', to: '2023-06' },
        { title: 'Product Advisor', from: '2023-06', to: 'present' },
      ],
      note: {
        en: 'Led the KIMAR project with designers in Nigeria, China, India, England and the USA, and now advise the platform for small businesses and people with disabilities.',
        id: 'Memimpin proyek KIMAR bersama desainer di Nigeria, Tiongkok, India, Inggris, dan Amerika, dan kini menjadi penasihat platform untuk UMKM dan penyandang disabilitas.',
      },
    },
    {
      name: 'Skyworx Indonesia',
      where: { en: 'Jakarta', id: 'Jakarta' },
      roles: [{ title: 'Freelance Product / UI/UX Designer', from: '2023-08', to: '2024-12' }],
      note: {
        en: 'Took projects from the first requirements to the final presentation, among them Canme! by Pegadaian and the Canme! Agent App.',
        id: 'Menangani proyek dari kebutuhan awal sampai presentasi akhir, di antaranya Canme! dari Pegadaian dan Canme! Agent App.',
      },
    },
    {
      name: 'Nexus Creative',
      where: { en: 'Jakarta', id: 'Jakarta' },
      roles: [{ title: 'Co-Founder / CCO / Business Analyst', from: '2024-07', to: '2025-08' }],
      note: {
        en: 'Co-founded the studio and led its teams through local and international projects.',
        id: 'Ikut mendirikan studio ini dan memimpin timnya di proyek lokal maupun internasional.',
      },
    },
    {
      name: 'Transjakarta',
      where: { en: 'Jakarta', id: 'Jakarta' },
      roles: [
        { title: 'Product Designer', from: '2024-11', to: '2024-12' },
        { title: 'Senior Product Designer', from: '2025-01', to: '2025-03' },
        { title: 'Lead Product Designer', from: '2025-03', to: '2025-08' },
      ],
      note: {
        en: 'Led four designers on products for millions of daily riders and built the design system with engineering: design to development 30% faster.',
        id: 'Memimpin empat desainer untuk produk yang dipakai jutaan penumpang setiap hari dan membangun design system bersama engineering: dari desain ke development 30% lebih cepat.',
      },
    },
    {
      name: 'Force of Nature',
      where: { en: 'Jakarta', id: 'Jakarta' },
      roles: [{ title: 'Web Developer', from: '2025-05', to: '2025-11' }],
      note: {
        en: 'Built and kept up more than five brand websites in Framer and WordPress, with illustrations of my own.',
        id: 'Membangun dan merawat lebih dari lima situs brand di Framer dan WordPress, dengan ilustrasi buatan sendiri.',
      },
    },
    {
      name: 'Gotrade',
      where: { en: 'Jakarta', id: 'Jakarta' },
      roles: [{ title: 'Senior Product Designer', from: '2025-09', to: '2025-11' }],
      note: {
        en: 'Designed Lumen and Gotrade, app and web, in an international team: trading made clear, with motion and illustration.',
        id: 'Mendesain Lumen dan Gotrade, aplikasi dan web, di tim internasional: trading yang jelas, lengkap dengan motion dan ilustrasi.',
      },
    },
    {
      name: 'Bali Love',
      where: { en: 'Jakarta', id: 'Jakarta' },
      roles: [{ title: 'UI/UX Lead', from: '2025-11', to: '2026-09' }],
      note: {
        en: 'Led the UI/UX and brand redesign and built the design system from scratch: design delivered 40% faster.',
        id: 'Memimpin desain ulang UI/UX dan brand serta membangun design system dari nol: desain selesai 40% lebih cepat.',
      },
    },
    {
      name: 'Nomi',
      where: { en: 'Bandung', id: 'Bandung' },
      roles: [{ title: 'Co-Founder & Chief Marketing Officer', from: '2026-09', to: 'present' }],
      note: {
        en: 'A no-code AI assistant that gets things done in one chat. 2nd place, Best Startup, at Garuda Spark Lab West Java 2026.',
        id: 'Asisten AI tanpa kode yang menyelesaikan pekerjaan dalam satu chat. Juara 2 Best Startup di Garuda Spark Lab Jawa Barat 2026.',
      },
    },
  ] as readonly Place[],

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
