import type { Character } from '@/components/exploration/nefton/faces';

/**
 * The words of Nefton, the sixth Exploration design (Figma "Web Design", 52:1789): a
 * marketplace of one-off characters that does not exist. Its characters, people and prices
 * are invented, and the page says so. Its copy is English for every visitor, like the case
 * studies (`lang="en"` on the page).
 */
export const nefton = {
  documentTitle: 'Nefton: one of one',
  name: 'Nefton',
  navLabel: 'On this page',
  footLabel: 'On this page, again',
  nav: [
    { label: 'Explore', to: 'trending' },
    { label: 'Make one', to: 'make' },
    { label: 'Auction', to: 'auction' },
    { label: 'How it works', to: 'record' },
    { label: 'Before you buy', to: 'before' },
  ],
  search: {
    label: 'Search a face or a maker',
    none: 'Nobody by that name yet. Try Frost, or Mira.',
  },
  wallet: { off: 'Connect wallet', on: 'Example wallet, 5 ETH' },
  explore: 'Explore',
  make: 'Make one',

  /** Who lives here. The pictures are listed in pictures.ts. */
  who: {
    orangutan: {
      name: 'Rusty',
      maker: 'Dana',
      price: 1.23,
      alt: 'An orangutan in a cream jumper.',
    },
    proboscis: {
      name: 'Duke',
      maker: 'Omar',
      price: 2.21,
      alt: 'A proboscis monkey with a very long nose, in a black jacket.',
    },
    tarsier: {
      name: 'Wink',
      maker: 'Lio',
      price: 0.96,
      alt: 'A tarsier with enormous amber eyes, in an orange raincoat.',
    },
    gorilla: {
      name: 'Bruno',
      maker: 'Kai',
      price: 1.11,
      alt: 'A gorilla in small orange glasses and an orange down jacket.',
    },
    macaque: {
      name: 'Frost',
      maker: 'Mira',
      price: 1.84,
      alt: 'A snow monkey in black headphones and a hoodie.',
    },
    mandrill: {
      name: 'Baron',
      maker: 'Nils',
      price: 3.4,
      alt: 'A mandrill with blue cheeks, in a white shirt and a black suit.',
    },
  } satisfies Record<Character, { name: string; maker: string; price: number; alt: string }>,

  hero: {
    title: 'One of one',
    lead: ['Every character on Nefton exists once.', 'Find yours, or make one nobody has met.'],
  },

  trending: {
    title: 'The six everyone wants',
    own: 'Or make your own',
    open: (name: string) => `Look at ${name}`,
    by: 'by',
    bid: (price: string) => `Bid ${price}`,
    leads: 'You lead',
    tonight: 'Bid tonight',
  },

  mixer: {
    title: 'Make one nobody has met',
    reels: ['Hair', 'Eyes', 'Mouth and clothes'],
    before: 'the one before',
    next: 'the next one',
    says: (hair: string, eyes: string, mouth: string) =>
      `The hair of ${hair}, the eyes of ${eyes}, the mouth of ${mouth}.`,
    spin: 'Spin',
    keep: 'Keep it for 0.02 ETH',
    kept: 'Kept, it is yours',
    note: (faces: number) => `Six of each make ${faces} faces. Every one can be kept once.`,
    yours: (count: number, faces: number) =>
      `${count} of ${faces} ${count === 1 ? 'is' : 'are'} yours. Nobody else can have ${count === 1 ? 'it' : 'them'}.`,
  },

  auction: {
    title: 'Baron goes tonight',
    left: 'left to bid. The highest offer at 21.00 takes him home.',
    seconds: 8076,
    bids: [
      { who: 'Ivo', eth: 3.4 },
      { who: 'Sena', eth: 3.1 },
      { who: 'Theo', eth: 2.75 },
      { who: 'Ana', eth: 2.2 },
    ],
    listLabel: 'The highest bids',
    you: 'You',
    /** Who answers a bid, and the most they will pay. */
    rival: { who: 'Ivo', most: 4.1 },
    field: 'Your bid in ETH',
    unit: 'ETH, or more',
    low: (price: string) => `The next bid is ${price} ETH or more.`,
    place: 'Place bid',
    lead: (price: string) => `You lead with ${price} ETH.`,
    over: (who: string, price: string) => `${who} went over you with ${price} ETH.`,
    gone: (who: string) => `${who} has stopped. Baron is yours to lose.`,
  },

  record: {
    title: ['Sold four times.', 'His maker was paid four times.'],
    text: 'The chain remembers every sale, so a tenth of each resale goes back to the maker.',
    made: { by: 'Made by Mira', called: 'and called Frost' },
    sales: [
      { who: 'Theo', eth: 0.4 },
      { who: 'Ana', eth: 0.95 },
      { who: 'Ivo', eth: 1.6 },
      { who: 'Sena', eth: 1.84 },
    ],
    got: (price: string) => `Mira got ${price}`,
    unit: 'ETH',
  },

  before: {
    title: 'Look closely first',
    alt: 'Wink’s eyes from very near, looking at you.',
    facts: [
      {
        title: 'You own the original',
        text: 'Anyone can look at a copy. The chain says which one is yours.',
      },
      { title: 'You can sell it on', text: 'Any day, at a price you choose. Nefton keeps 2%.' },
      {
        title: 'Its price can fall',
        text: 'Faces go out of fashion. Spend only what you can miss.',
      },
    ],
  },

  end: {
    title: 'Room for one more',
    text: 'Bring a wallet, or just come and look around.',
    alt: (hair: string, eyes: string, mouth: string) =>
      `The face you made, among the six: the hair of ${hair}, the eyes of ${eyes}, the mouth of ${mouth}.`,
  },

  foot: {
    credit: 'Nefton is a design concept',
    note: '. Its characters, people and prices are invented, and nothing here is for sale.',
  },
} as const;
