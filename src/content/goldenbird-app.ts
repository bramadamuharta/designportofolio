/**
 * The words and the example data inside the Goldenbird prototype
 * (components/case/stock), as they stand in Brama's own screens. The app is in
 * Indonesian because the airport's staff are, so its words are not translated.
 *
 * The recordings each had their own numbers; here they tell one story (Brama
 * approved the structure, 2026-12-23): Terminal 2 asks for 4 Innova and 2
 * Camry, PDCT sends those six, and they are on the way. So the totals add up,
 * the queue is six shorter once they have left, and a driver has the same car
 * on every screen. Slips put right: "Ioiniq", "Plat sesuai tangal", "Stock
 * summary" beside "Stok summary". Names, numbers and plates are examples.
 */
export const cars = ['Innova', 'Avanza', 'Alphard', 'Camry', 'Ioniq'] as const;
export type Car = (typeof cars)[number];
export type Stock = Partial<Record<Car, number>>;

/**
 * The names on the page's own road (Road.tsx), in plain words: a reader doesn't
 * know PDCT or Sayap, which only the app's screens say (Brama, 2026-12-23).
 */
export const roadStops = {
  pdct: 'Main parking',
  sayap: 'Holding area',
  terminal: 'Terminal 2',
} as const;

export const pdct: Stock = { Innova: 10, Avanza: 9, Alphard: 8, Camry: 6, Ioniq: 4 };
/** The batch the whole page follows. */
export const batch = [
  { car: 'Innova', count: 4 },
  { car: 'Camry', count: 2 },
] as const;

/** The cars standing by at Terminal 2. */
export const standby: readonly { car: Car; plate: string; order?: boolean }[] = [
  { car: 'Avanza', plate: 'B1243JS', order: true },
  { car: 'Innova', plate: 'B1123SS', order: true },
  { car: 'Camry', plate: 'B6625AW' },
  { car: 'Ioniq', plate: 'B8988ST', order: true },
  { car: 'Alphard', plate: 'B4453SS' },
  { car: 'Alphard', plate: 'B1121AS', order: true },
  { car: 'Ioniq', plate: 'B7762SW' },
  { car: 'Innova', plate: 'B7728AS' },
  { car: 'Innova', plate: 'B9987SA' },
  { car: 'Ioniq', plate: 'B8898ST' },
  { car: 'Avanza', plate: 'B6663ST' },
  { car: 'Innova', plate: 'B1132SS', order: true },
];

export type Place = 'Terminal 2' | 'Sayap 2' | 'PDCT';
export const places: readonly Place[] = ['Terminal 2', 'Sayap 2', 'PDCT'];
export const stockAt: Record<Place, Stock> = {
  'Terminal 2': { Avanza: 2, Alphard: 2, Innova: 4, Ioniq: 3, Camry: 1 },
  'Sayap 2': { Avanza: 10, Alphard: 5, Innova: 5, Ioniq: 3 },
  PDCT: pdct,
};
/** The order the phone lists the types in. */
export const phoneOrder: readonly Car[] = ['Avanza', 'Alphard', 'Innova', 'Ioniq', 'Camry'];

export type Driver = {
  name: string;
  nip: string;
  phone: string;
  plate: string;
  car: Car;
  status: 'Standby' | 'Keep' | 'Timeout';
  since: string;
  order?: boolean;
  /** One of the six that go to Terminal 2. */
  goes?: boolean;
};
const driver = (
  n: number,
  name: string,
  nip: string,
  plate: string,
  car: Car,
  since: string,
  more: Partial<Driver> = {},
): Driver => ({
  name,
  nip,
  plate,
  car,
  since,
  phone: `0812000000${String(n).padStart(2, '0')}`,
  status: 'Standby',
  ...more,
});
/** The front of the queue at PDCT; the rest of the 37 are below the screen. */
export const queue: readonly Driver[] = [
  driver(1, 'Himawan Maryadi', '1093989', 'B1234JS', 'Innova', '14:00', {
    order: true,
    goes: true,
  }),
  driver(2, 'Ahmad Subadra', '1078923', 'B8273KS', 'Innova', '14:05', { goes: true }),
  driver(3, 'Komang Suteja', '1002928', 'B8730SS', 'Innova', '14:10', { goes: true }),
  driver(4, 'Ahmad Ramdhoni Sostrodiningrat', '1083728', 'B9283SA', 'Camry', '14:12', {
    order: true,
    goes: true,
  }),
  driver(5, 'Satria Puningkir Armatdjaya', '1072628', 'B1973FF', 'Avanza', '14:30', {
    status: 'Keep',
  }),
  driver(6, 'Githa Ramadhana', '1087463', 'B1223BS', 'Camry', '14:35', { goes: true }),
  driver(7, 'Lendi Saprupto Widjoyo', '1018373', 'B6373AS', 'Ioniq', '14:50', {
    status: 'Timeout',
  }),
  driver(8, 'Ahmad Suherman', '1083645', 'B2373SD', 'Alphard', '15:01', { order: true }),
  driver(9, 'Muhammad Albakari', '1082674', 'B9233AA', 'Innova', '15:12', { goes: true }),
  driver(10, 'Andi Hermawan', '1082711', 'B9230SS', 'Avanza', '15:20', { status: 'Timeout' }),
  driver(11, 'Hendi Satria Muda Karana', '1082894', 'B0736SD', 'Avanza', '15:24'),
  driver(12, 'Dedi Kurniawan', '1084410', 'B2210KA', 'Alphard', '15:31'),
  driver(13, 'Agus Priyono', '1081902', 'B7741SL', 'Innova', '15:36'),
  driver(14, 'Wahyu Nugroho', '1086035', 'B3308TN', 'Ioniq', '15:42', { status: 'Keep' }),
  driver(15, 'Yusuf Maulana', '1079556', 'B5519RD', 'Camry', '15:47'),
  driver(16, 'Eko Prasetya', '1080127', 'B4026MJ', 'Avanza', '15:53'),
];

export type Trip = { driver: Driver; left: string; from: string; to: string };
const trip = (n: number, left: string, from: string, to: string): Trip => ({
  driver: queue[n - 1]!,
  left,
  from,
  to,
});
export const trips: Record<'inside' | 'outside', readonly Trip[]> = {
  inside: [
    ...queue
      .filter((d) => d.goes)
      .map((d): Trip => ({ driver: d, left: '16:55', from: 'PDCT', to: 'Terminal 2' })),
    trip(11, '16:35', 'Sayap 3', 'Terminal 3'),
    trip(12, '16:24', 'PDCT', 'Sayap 2'),
    trip(16, '16:12', 'Sayap 2', 'Terminal 2'),
  ],
  outside: [
    trip(13, '16:48', 'Terminal 3', 'Kelapa Gading'),
    trip(15, '16:41', 'Terminal 2', 'Kemang'),
    trip(8, '16:30', 'Terminal 1', 'Menteng'),
    trip(5, '16:22', 'Terminal 3', 'Bintaro'),
    trip(14, '16:09', 'Terminal 2', 'Bekasi'),
  ],
};

export const app = {
  stock: 'Manajemen Stok',
  menu: {
    group: 'Manajemen stok',
    queue: 'Stok armada',
    asked: 'Request stok',
    moving: 'Monitoring armada',
  },
  requests: '5',
  site: 'PDCT - Airport Cengkareng Jakarta',
  pool: 'PDCT Airport Cengkareng',
  search: 'Cari armada',
  queue: {
    title: 'Stok Armada',
    filter: 'Filter',
    match: 'Plat sesuai tanggal',
    enter: 'Masuk parkiran',
    send: 'Kirim armada',
    all: 'Semua',
    short: { Innova: 'INV', Avanza: 'AVZ', Alphard: 'ALP', Camry: 'CMR', Ioniq: 'ION' },
    head: ['Antrian', 'Status', 'Nomor mobil', 'Pengemudi', 'Jenis mobil', 'Jam standby', 'Action'],
    order: 'Order',
  },
  moving: {
    title: 'Monitoring Armada',
    tabs: ['Dalam Airport', 'Luar Airport'],
    filters: ['Jenis mobil', 'Asal', 'Tujuan'],
    head: [
      'No',
      'Pengemudi',
      'Nomor mobil',
      'Jenis mobil',
      'Jam keluar',
      'Asal',
      'Tujuan',
      'Ket.',
      'Action',
    ],
    state: 'On the way',
  },
  send: {
    title: 'Kirim armada',
    pick: '- Pilih jenis armada -',
    type: 'Jenis armada',
    left: 'Jumlah stok',
    count: 'Jumlah',
    more: '+Tambah jenis armada',
    to: 'Tujuan kirim',
    pickPlace: 'Pilih lokasi tujuan',
    place: 'Lokasi tujuan',
    places: ['Sayap 2', 'Sayap 3', 'Terminal 1', 'Terminal 2', 'Terminal 3'],
    target: 'Terminal 2',
    cancel: 'Batal',
    ok: 'Konfirmasi',
    sure: 'Kirim armada ke Terminal 2?',
    swap: 'Ganti',
    back: 'Kembali',
    sent: 'Total 6 armada berhasil dikirim ke Terminal 2',
  },
  gate: {
    title: 'Antrian masuk',
    date: 'Senin, 28 Agustus 2023',
    airport: 'Bandara Soekarno - Hatta',
    scan: 'Silakan scan QR Code di atas melalui HP Anda',
    easy: 'Masuk PDCT lebih mudah dengan Scan QR di Driver App Anda!',
    follow: 'Ikuti langkah berikut:',
    steps: [
      [
        'Buka Driver App, lalu klik menu ',
        '“Scan”',
        ' pada menu navigasi yang ada di bawah layar.',
      ],
      ['Arahkan kamera scanner ke QR Code yang tertera pada layar di samping.'],
      ['Lengkapi data yang diminta, kemudian tekan tombol ', '“Konfirmasi”'],
      ['Selesai! Data telah kami terima.'],
    ],
  },
  driver: {
    name: 'Bluebird Group Driver App',
    order: 'Order',
    tabs: ['Saat ini', 'Berikutnya', 'Akan datang'],
    orders: ['HO997654', 'HO997655'],
    when: 'Selasa • 12 Jun',
    pickup: 'Alamat jemput',
    address: 'Jl. Mampang Prapatan Raya No. 60…',
    nav: ['Order', 'Scan', 'Riwayat', 'Akun'],
    scan: 'Scan barcode',
    enter: 'Masuk parkiran',
    facts: [
      ['phone', 'Nomor telepon', '081200000001'],
      ['paper', 'Kelengkapan', 'Bawa SO'],
      ['note', 'Keterangan masuk', 'SO Setor'],
      ['building', 'Pool', 'Pool Ciputat'],
      ['clock', 'Tanggal & jam masuk', '28 Aug 2023 - 14:00'],
    ],
    ask: 'Silakan masukkan KM terakhir pada mobil anda.',
    last: 'KM terakhir',
    unit: 'Km',
    cancel: 'Batal',
    ok: 'Konfirmasi',
    done: 'Berhasil masuk PDCT',
    wait: 'Silakan menunggu antrian Anda untuk dipanggil',
  },
  phone: {
    url: 'https://reservation.bluebirdgroup.com/golden',
    title: 'Request Stok',
    here: 'Terminal 2',
    tabs: ['Standby', 'Dalam perjalanan', 'Stok summary'],
    order: 'Order',
    ask: 'Request armada',
    summary: 'Stok summary',
    free: 'armada tersedia',
    head: ['Jenis armada', 'Stok'],
    whereTo: 'Request armada ke?',
    targets: ['Sayap', 'PDCT'],
    cancel: 'Batal',
    ok: 'Konfirmasi',
    target: 'Tujuan request:',
    pick: 'Pilih jenis mobil',
    type: 'Jenis mobil',
    left: 'Stok',
    count: 'Jumlah',
    more: 'Tambah jenis mobil',
    drop: 'Hapus',
    submit: 'Submit request',
    sure: 'Konfirmasi',
    sureText: 'Yakin ingin request armada berikut?',
    check: 'Cek lagi',
    send: 'Kirim request',
    sent: 'Request berhasil dikirim',
    okay: 'OK',
  },
} as const;
