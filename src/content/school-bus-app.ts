/**
 * The words inside the School Bus Tracker prototype (components/case/tracker),
 * as they stand in Brama's own screens. They are part of the picture of the
 * app, which is in English, so they are not translated. Six slips in the
 * recordings are put right here: "Lihat detail" on an English screen,
 * "Muhammamdyah", "Your child don't have trip", the placeholder "Nama alamat",
 * "Change" where every other screen says "Switch", and the last Sunday of the
 * month, which reads 26, not 3. Everything else is as he wrote it.
 */
export const app = {
  name: 'School bus tracker',
  back: 'Back',
  camera: 'See CCTV',
  calendar: 'Calendar',
  steps: 'Follow these steps #TetapTerjaga with Bluebird',
  swipe: 'Swipe up to see all',
  seeDetail: 'See detail',
  service: 'Bigbird • Bus',
  plate: 'DR7734',
  driver: 'Budi Setiawan',
  vaccinated: 'Vaccinated',
  skip: 'Skip bus',
  skipped: 'Skipped',
  switchChild: 'Switch',
  close: 'Close',
  detail: 'Trip Detail',
  seeTrip: 'See trip detail',
  arrivedLabel: 'Arrived',
  tripLength: '1 hr 48 min',
  today: 'Tue, 7 Mar 2023',
  toSchool: 'Go to school',
  help: {
    title: 'Need help?',
    text: 'Contact our customer service regarding the issue you are experiencing.',
  },
  submit: 'Submit skip bus',
  alsoHome: 'Also submit for back to home',
  submitted: 'Skip bus has been submitted',
  ok: 'OK',
} as const;

export const states = {
  school: {
    title: 'Your child has arrived at school',
    text: 'The school bus has brought your child to school safely~',
  },
  home: {
    title: 'Your child has arrived at home',
    text: 'The school bus has brought your child to home safely~',
  },
  idle: {
    title: 'Your child doesn’t have a trip',
    text: 'The school bus has not started any trip yet~',
  },
} as const;

export const children = {
  axel: {
    name: 'Axel Hafizh',
    school: 'Jakarta Intercultural School',
    class: 'IV-A Class',
    face: 'boy',
    status: 'Completed',
    tone: 'done',
    note: '',
  },
  christian: {
    name: 'Christian Wibisono Lukito',
    school: 'Japan International School',
    class: 'VIII-C Class',
    face: 'boy',
    status: 'On trip',
    tone: 'on',
    note: 'Bus picking up other students',
  },
  intan: {
    name: 'Intan Ayu Darmiatik',
    school: 'MTS Muhammadiyah Jakarta',
    class: 'IV-A Class',
    face: 'girl',
    status: 'No trip',
    tone: 'off',
    note: '',
  },
} as const;
export type ChildName = keyof typeof children;

const address = 'Jl. Jatinegara Timur No.103, RT.8/RW.2, Bali Mester, Kecamatan Jatinegara';
const home = { name: 'Christian’s Home', address: `${address}.` };
const wholeHome = {
  name: 'Christian’s home',
  address: `${address}, Kota Jakarta Timur, Daerah Khusus Ibukota Jakarta 13310`,
};
const school = { name: 'Japan International School', address: `${address}.` };

export type StepIcon = 'bus' | 'home' | 'people' | 'person' | 'school';
export type Step = {
  text: string;
  icon: StepIcon;
  /** As the app writes it; none before the bus has set out. */
  time?: string;
  place?: { name: string; address: string };
};

/** The two trips of a day, step by step in the order they happen. */
export const trips = {
  toSchool: [
    { text: 'Bus is on the way to pickup location', icon: 'bus', place: home },
    { text: 'Bus arrived at pickup location', icon: 'home', time: '05:52 AM', place: home },
    { text: 'Bus picking up other students', icon: 'people', time: '06:32 AM' },
    { text: 'Bus is on the way to school location', icon: 'bus', time: '06:52 AM', place: school },
    { text: 'Bus arrived at school', icon: 'school', time: '07:20 AM', place: school },
  ],
  toHome: [
    { text: 'Bus is standby at school', icon: 'school', time: '12:01 PM', place: school },
    { text: 'Picking up Christian', icon: 'person', time: '01:05 PM' },
    { text: 'Bus is on the way to home location', icon: 'bus', time: '01:20 PM', place: home },
    { text: 'Bus arrived at home', icon: 'home', time: '01:50 PM', place: wholeHome },
  ],
} satisfies Record<string, Step[]>;
export type TripName = keyof typeof trips;

/** The short introduction a parent gets the first time. */
export const intro = {
  skip: 'Skip',
  open: 'Open tracker',
  pages: [
    { picture: 'welcome', lines: ['Track your child’s school bus', 'position with live tracking'] },
    {
      picture: 'attendance',
      lines: ['Manage your child’s attendance and', 'absence with one app'],
    },
    { picture: 'driver', lines: ['Feel more secure with', 'bus and driver information'] },
  ],
} as const;

/** MyBB, the ride-hailing app the tracker lives in. */
export const mybb = {
  wallet: ['Link', 'Aja!'],
  balance: 'Rp202.082',
  change: 'Tap to change',
  services: [
    { name: 'Ride', picture: 'ride' },
    { name: 'Rent', picture: 'rent' },
    { name: 'Delivery', picture: 'delivery' },
    { name: 'Shuttle', picture: 'shuttle' },
    { name: 'School Bus Tracker', picture: 'tracker' },
  ],
  fresh: 'Baru',
  pay: { name: 'EZPay', text: 'Ride now, pay cashless' },
  points: { value: '11.000', name: 'EZPoint' },
  level: { name: 'Traveler', text: '5.000 more EZPoint to level up' },
  again: 'Re-order',
  all: 'See all',
  /** The next heading, half under the tabs. */
  rate: 'Rate your ride',
  orders: [
    { from: 'M Bloc Space', to: 'Bluebird Group', text: 'Ride • Cash', picture: 'taxi' },
    {
      from: 'Jl. Mampang …',
      to: 'Menara Prima…',
      text: 'Delivery • eVoucher',
      picture: 'cube',
    },
  ],
  tabs: ['Home', 'Promos', 'Orders', 'Account'],
  welcome: {
    title: 'School bus tracker available',
    text: 'Hello, Mrs. Annalise! You just registered as',
    strong: 'School bus tracker',
    end: 'user.',
    skip: 'Skip',
    learn: 'Learn how',
  },
} as const;

export const month = {
  title: 'Mar 2023',
  days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  help: 'Help',
  choose: 'Choose dates to apply for the skip bus. You can select more than one date.',
  cancel: 'You can cancel the skip bus by clicking on the date with an orange background.',
  /** What the days already gone by say. */
  past: { 1: 'Skip*', 2: 'Skip', 3: 'Join*', 4: 'Join', 6: 'Skip' } as Record<number, string>,
  today: 7,
  noTrip: 'No trip',
  skip: 'Skip',
  confirm: 'Make sure the submit date you choose is correct.',
  again: 'Check again',
} as const;

/** Names on the map, at their place on it (scenes.ts has the same points). */
export const places = [
  { name: 'Sukabumi Selatan', x: 150, y: 290 },
  { name: 'Gelora Bung Karno', x: 500, y: 232 },
  { name: 'Karet Semanggi', x: 640, y: 290 },
  { name: 'Kuningan Barat', x: 780, y: 366 },
  { name: 'Mampang Prapatan', x: 906, y: 470 },
  { name: 'Pela Mampang', x: 650, y: 510 },
  { name: 'Menteng Dalam', x: 960, y: 330 },
] as const;
