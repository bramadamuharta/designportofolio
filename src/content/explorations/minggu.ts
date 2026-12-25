/**
 * The words of Kedai Minggu, the second Exploration design (Figma "Web Design", 27:30):
 * a coffee house that does not exist, where every day is Sunday ("Minggu"). Its names,
 * prices and address are made up for the design, and the page says it is a concept. Its
 * copy is English for every visitor, like the case studies (`lang="en"` on the page).
 */

/** Everything there is to eat and drink; prices in thousands of rupiah. */
export const menuPrices = {
  tubruk: 18,
  iced: 28,
  milk: 24,
  overCendol: 32,
  cendol: 24,
  jasmine: 20,
  ginger: 22,
  chocolate: 26,
  toast: 22,
  eggs: 16,
  bananas: 24,
  porridge: 30,
  pandan: 26,
  lapis: 18,
  marble: 22,
  leftover: 10,
} as const;
export type Dish = keyof typeof menuPrices;

export const priceOf = (dish: Dish) => `${menuPrices[dish]}k`;

export const minggu = {
  name: 'Kedai Minggu',
  word: 'Minggu',
  documentTitle: 'Kedai Minggu, a design concept',
  nav: [
    { label: 'Calendar', to: 'calendar' },
    { label: 'Menu', to: 'menu' },
    { label: 'The room', to: 'room' },
    { label: 'Oyen', to: 'oyen' },
    { label: 'Visit', to: 'visit' },
  ],
  navLabel: 'Page',
  footLabel: 'Page, again',
  orderAhead: 'Order ahead',
  bookTable: 'Book a table',
  hero: {
    title: ['Every day is', 'Sunday here'],
    text: 'A small coffee house in Yogyakarta for people with nowhere to be.',
    note: ['minggu (n.)', 'Sunday. Also, the', 'only day we do'],
    alt: 'A large ginger cat in a pink scarf sits in a blue booth, looking at you without much hope, a cup with a red dot in front of him.',
    pet: 'Pet Oyen',
    answers: [
      ['Fine.', 'Once.'],
      ['That is', 'enough.'],
      ['You may', 'order now.'],
    ],
  },
  calendar: {
    title: ['We tore out', 'the weekdays'],
    text: 'Pull a sheet. Underneath is another Sunday, with one good thing to eat or drink on it.',
    tear: 'Tear the next sheet',
    sunday: 'Sunday',
    corrected: 'Sunday!',
    really: 'really',
    months: [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ],
    /** Monday first. */
    days: [
      { day: 'Monday', dish: 'iced', picture: 'iced', name: 'Iced palm sugar coffee' },
      { day: 'Tuesday', dish: 'pandan', picture: 'pandan', name: 'Pandan chiffon cake' },
      { day: 'Wednesday', dish: 'cendol', picture: 'cendol', name: 'Es cendol' },
      { day: 'Thursday', dish: 'toast', picture: 'toast', name: 'Chocolate sprinkle toast' },
      { day: 'Friday', dish: 'bananas', picture: 'bananas', name: 'Fried bananas and cheese' },
      { day: 'Saturday', dish: 'eggs', picture: 'eggs', name: 'Soft eggs' },
      { day: 'Sunday', dish: 'tubruk', picture: 'cup', name: 'Kopi tubruk, second cup free' },
    ],
  },
  table: {
    title: 'What is on the table',
    alt: 'The breakfast table from above: lapis cake, fried bananas under grated cheese, chocolate sprinkle toast, soft eggs, black coffee in a cup with a red dot, iced coffee and green pandan cake.',
    labels: [
      { key: 'lapis', dish: 'lapis', lines: ['lapis cake'] },
      { key: 'bananas', dish: 'bananas', lines: ['fried bananas'] },
      { key: 'toast', dish: 'toast', lines: ['sprinkle', 'toast'] },
      { key: 'eggs', dish: 'eggs', lines: ['soft eggs'] },
      { key: 'tubruk', dish: 'tubruk', lines: ['kopi tubruk'] },
      { key: 'pandan', dish: 'pandan', lines: ['pandan cake'] },
      { key: 'iced', dish: 'iced', lines: ['palm sugar', 'coffee'] },
    ],
  },
  menu: {
    title: ['Breakfast,', 'served until dark'],
    text: 'The kitchen has never owned a lunch menu. Ask for eggs at five in the afternoon and nobody will look up.',
    order: (count: number, total: number) => `Order ${count} for ${total}k`,
    ordered: 'Ready when you are',
    groups: [
      {
        name: 'Coffee',
        dishes: {
          tubruk: 'Kopi tubruk',
          iced: 'Iced palm sugar coffee',
          milk: 'Milk coffee, hot',
          overCendol: 'Coffee over cendol',
        },
      },
      {
        name: 'Not coffee',
        dishes: {
          cendol: 'Es cendol',
          jasmine: 'Jasmine tea, big pot',
          ginger: 'Ginger milk',
          chocolate: 'Warm chocolate',
        },
      },
      {
        name: 'From the kitchen',
        dishes: {
          toast: 'Sprinkle toast',
          eggs: 'Soft eggs',
          bananas: 'Fried bananas, cheese',
          porridge: 'Rice porridge, Sunday only',
        },
      },
      {
        name: 'Cake',
        dishes: {
          pandan: 'Pandan chiffon',
          lapis: 'Lapis cake',
          marble: 'Marble cake',
          leftover: 'Whatever is left at nine',
        },
      },
    ] satisfies { name: string; dishes: Partial<Record<Dish, string>> }[],
  },
  room: {
    title: ['From first light', 'to last lamp'],
    text: 'Four Sundays fit in one day at the long table. Pick your light and stay a while.',
    alt: 'A long stone table under a window, a blue bench behind it: a folded napkin and a coffee, a slice of green cake, an open book with glasses, a round lamp.',
    legend: 'The light at',
    /** `at`: where its thing stands across the picture, 1600 wide. */
    hours: [
      { time: '7.00', picture: 'light-7', at: 300, lines: ['Papers and', 'black coffee'] },
      { time: '11.00', picture: 'light-11', at: 645, lines: ['Cake counts', 'as lunch'] },
      { time: '16.00', picture: 'light-16', at: 1020, lines: ['One more', 'chapter'] },
      { time: '20.00', picture: 'light-20', at: 1415, lines: ['The lamp', 'comes on'] },
    ],
  },
  oyen: {
    title: 'The manager',
    name: 'Oyen',
    text: 'Came in on a Sunday in 2019, sat down, and has not been asked to leave.',
    note: ['If he picks your lap,', 'your coffee is free'],
    alt: 'Oyen, a ginger cat in a pink scarf, asleep along the top of his own name, his tail hanging down.',
    pet: 'Pet Oyen without waking him',
    purr: 'prrrrr',
  },
  tins: {
    title: 'Take Sunday home',
    text: 'Beans roasted slowly, 200 grams to a tin. Bring the tin back and we fill it for less.',
    alt: 'Three coffee tins in yellow, blue and green, each with one large red dot, on a pink shelf with a few beans.',
    beans: [
      { name: 'Slow Morning', text: 'Light, orange and honey', price: '95k' },
      { name: 'Long Noon', text: 'Round, cocoa and palm sugar', price: '95k' },
      { name: 'Last Lamp', text: 'Dark, for the second book', price: '95k' },
    ],
  },
  visit: {
    alt: 'Kedai Minggu at dusk: a yellow house with a pink awning, blue window frames, a frangipani tree and a bicycle against the wall.',
  },
  close: {
    title: 'See you Sunday',
    note: "(that's today)",
    hours: ['Open Sunday to Sunday,', 'seven in the morning to ten at night'],
    address: ['Jalan Minggu 7, Yogyakarta', 'hello@kedaiminggu.example'],
    booked: 'Window seat, Sunday',
  },
  credit: 'A design concept by Brama Damuharta, 2026',
} as const;
