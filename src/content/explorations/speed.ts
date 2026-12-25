/**
 * The words of SPEED, the first Exploration design (Figma "Web Design", 19:41): a
 * landing page for a badminton brand that does not exist. The names, prices and
 * figures are made up for the design, and the page says it is a concept. Its copy is
 * English for every visitor, like the case studies (`lang="en"` on the page).
 */
export const shotKeys = ['smash', 'clear', 'drop', 'drive'] as const;
export type ShotKey = (typeof shotKeys)[number];

export type Racket = {
  shot: string;
  /** Under the shot's name. */
  brief: string;
  name: string;
  title: string;
  text: string;
  price: string;
};

export const rackets: Record<ShotKey, Racket> = {
  smash: {
    shot: 'Smash',
    brief: 'S-90, head-heavy and stiff',
    name: 'S-90',
    title: '83 grams, most of it in the head',
    text: 'A stiff shaft and a heavy head, so even a late swing comes down steep. Strung by hand, up to 30 lbs.',
    price: 'Rp 1.490.000',
  },
  clear: {
    shot: 'Clear',
    brief: 'C-85, even balance, full swing',
    name: 'C-85',
    title: '85 grams, weight in the middle',
    text: 'An even balance, so one full swing carries the shuttle to the back line. Strung by hand, up to 28 lbs.',
    price: 'Rp 1.390.000',
  },
  drop: {
    shot: 'Drop',
    brief: 'D-78, light head, soft touch',
    name: 'D-78',
    title: '78 grams, quiet in the hand',
    text: 'A light head and a soft shaft, so the shuttle dies just over the net. Strung by hand, up to 26 lbs.',
    price: 'Rp 1.290.000',
  },
  drive: {
    shot: 'Drive',
    brief: 'V-80, short, fast and flat',
    name: 'V-80',
    title: '80 grams, back before they are',
    text: 'A short, quick frame for rallies that never leave head height. Strung by hand, up to 28 lbs.',
    price: 'Rp 1.340.000',
  },
};

export const speed = {
  name: 'Speed',
  documentTitle: 'SPEED, a design concept',
  nav: [
    { label: 'Rackets', to: 'rackets' },
    { label: 'Shoes', to: 'shoes' },
    { label: 'Kit', to: 'kit' },
    { label: 'Courts', to: 'courts' },
  ],
  navLabel: 'Page',
  footLabel: 'Page, again',
  findCourt: 'Find a court',
  hero: {
    title: ['Made for the', 'jump smash'],
    text: 'Badminton rackets, shoes and kit from Jakarta, for people who play after work and still play to win.',
    action: 'See the rackets',
    alt: 'A badminton player in a green track jacket hangs in the air, racket back, one gum-soled shoe right in front of the lens.',
  },
  shots: {
    title: 'Pick your shot',
    text: 'Every racket we make starts from one shot. Choose yours and we bring out the frame that hits it best.',
    legend: 'Your shot',
  },
  racket: {
    buy: (name: string) => `Buy the ${name}`,
    bought: 'It is in your bag',
    alt: 'A player lunges at the lens, his racket and his shoe the largest things in the picture.',
  },
  kit: {
    title: 'The rest of the kit',
    shoe: {
      name: 'Court One',
      text: 'Gum sole and a wide toe. Holds on a dusty hall floor and lets you land.',
      price: 'Rp 1.290.000',
      alt: 'The Court One shoe: white mesh, a forked green side panel, an orange heel tab and a gum sole.',
    },
    jacket: {
      name: 'Warm-up jacket',
      text: 'Heavy satin, cut loose, so you can swing before you take it off.',
      price: 'Rp 890.000',
      alt: 'A glossy green track jacket with one white stripe down each sleeve.',
    },
    bag: {
      name: 'Racket bag',
      text: 'Six rackets, two pairs of shoes, one dry shirt.',
      price: 'Rp 750.000',
      alt: 'A tall green racket bag with a white diagonal band, two orange grips sticking out of it.',
    },
  },
  courts: {
    title: ['Court four', 'nine pm'],
    text: 'Everything we make spends three months in neighbourhood halls around Jakarta before it goes on sale.',
    alt: 'Two people playing in an old green badminton hall at night, under rows of tube lights.',
    wrap: {
      name: 'Wrap it yourself',
      text: 'Every racket comes with two rolls of grip tape and a card that shows you how.',
      alt: 'Two hands winding orange tape round the grip of a green racket.',
    },
    stay: {
      name: 'Stay for one more',
      text: 'Tuesday is doubles night. Come alone and we find you a partner.',
      alt: 'Two players resting on a bench after a match, a towel round his neck, their shoes close to the lens.',
    },
  },
  serve: {
    title: 'Your serve',
    text: 'Try any racket for an hour, free, at six halls in Jakarta.',
    action: 'Book a court',
    booked: 'Court four is yours',
  },
  credit: 'A design concept by Brama Damuharta, 2026',
} as const;
