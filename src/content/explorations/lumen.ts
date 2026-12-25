/**
 * The words of Lumen, the fifth Exploration design (Figma "Web Design", 52:1508): a
 * trading platform that does not exist. Its prices, costs and figures are examples, and
 * the page says so. Its copy is English for every visitor, like the case studies
 * (`lang="en"` on the page).
 */
export const lumen = {
  documentTitle: 'Lumen: trade in full light',
  name: 'Lumen',
  navLabel: 'On this page',
  footLabel: 'On this page, again',
  nav: [
    { label: 'Markets', to: 'markets' },
    { label: 'Costs', to: 'costs' },
    { label: 'Hours', to: 'hours' },
    { label: 'Devices', to: 'devices' },
    { label: 'Learn', to: 'learn' },
  ],
  getApp: 'Get the app',
  practise: 'Try with practice money',

  hero: {
    title: ['Trade in', 'full light'],
    text: 'Forex, gold, stocks and indices in one app. You see the price, the cost and what you could lose before you tap.',
    alt: 'A price drawn in light runs into a hexagon of black glass, the Lumen logo, and leaves it as four beams.',
    beams: [
      { name: 'Forex', value: '1.0842' },
      { name: 'Gold', value: '2,648.30' },
      { name: 'Stocks', value: '+0.4%' },
      { name: 'Indices', value: '5,982' },
    ],
  },

  markets: {
    title: 'One light in, four markets out',
    gold: {
      name: 'Gold',
      text: 'And silver, by the ounce',
      value: '2,648.30',
      note: 'dollars an ounce, up 0.6% today',
      alt: 'A bar of brushed gold.',
    },
    others: [
      {
        picture: 'coins',
        name: 'Forex',
        text: '28 pairs of currencies',
        value: '1.0842',
        note: 'EUR/USD',
        alt: 'A dollar and a yen as coins of glass.',
      },
      {
        picture: 'chip',
        name: 'Stocks',
        text: '60 companies in the US',
        value: '+0.4%',
        note: 'Today',
        alt: 'A computer chip made of glass.',
      },
      {
        picture: 'columns',
        name: 'Indices',
        text: '9 of them, US to Asia',
        value: '5,982',
        note: 'US 500',
        alt: 'Seven columns of glass of different heights.',
      },
    ],
  },

  loss: {
    title: ['Decide what you', 'can lose first'],
    goal: 'Your goal',
    line: 'Your line',
    control: 'Your line: the price at which the trade stops',
    said: (at: string, lost: string) => `${at}, you lose ${lost}`,
    text: 'Drag the line. The app turns it into money. In a fast market the price can jump past it.',
    falls: 'if gold falls to your line',
    climbs: 'if it climbs to your goal',
  },

  costs: {
    title: 'What one trade costs',
    list: [
      {
        name: 'Gold, 0.1 lot',
        text: 'The gap between buying and selling: 20 cents an ounce',
        cost: 2,
      },
      {
        name: 'Dollar to yen, 0.1 lot',
        text: 'The gap between buying and selling: 1.2 pips',
        cost: 0.78,
      },
      {
        name: 'US 500, one contract',
        text: 'The gap between buying and selling: half a point',
        cost: 0.5,
      },
      { name: 'A US company, 10 shares', text: 'A fee of 2 cents a share', cost: 0.2 },
    ],
    note: 'Keeping a trade open overnight costs extra. The app shows how much before you tap.',
  },

  devices: {
    title: ['On the move,', 'at the desk'],
    text: 'The phone for a quick look, the desktop for a long one. Same account, same prices.',
    laptopAlt: 'A laptop with a price chart, a list of currencies and an empty list of trades.',
    phoneAlt:
      'The Lumen app: 12,650.92 dollars of practice money, up 39.56 today, London and New York open, and three open trades.',
  },

  phone: {
    time: '20.15',
    account: 'Main account',
    kind: 'Practice money',
    have: 'You have',
    whole: ['12', ',650'],
    rest: '.92 USD',
    today: '+39.56 today',
    actions: ['Deposit', 'Withdraw', 'Details'],
    session: { title: 'London and New York are open', text: 'The busiest hours, until 00.00' },
    trades: 'My trades',
    tabs: ['Open (3)', 'Waiting', 'Closed'],
    list: [
      { pair: 'USD/JPY', signs: ['¥', '$'], way: 'Buy', size: '0.5 lot at 154.21', made: '+32.40' },
      { pair: 'XAU/USD', signs: ['Au'], way: 'Buy', size: '0.1 lot at 2,648.30', made: '+18.50' },
      {
        pair: 'GBP/CHF',
        signs: ['Fr', '£'],
        way: 'Sell',
        size: '0.2 lot at 1.1236',
        made: '–11.34',
      },
    ],
    order: {
      title: 'Buy gold',
      note: 'dollars an ounce, up 0.6% today',
      amount: ['Amount', '0.1 lot'],
      cost: ['Cost of this trade', '$2.00'],
      most: 'Most you lose at your line',
    },
  },

  hours: {
    title: 'Open wherever the light is',
    open: 'Open',
    closed: 'Closed',
    here: 'in Jakarta',
    text: 'Monday to Friday, day and night. Busiest from 20.00 to 00.00 in Jakarta, when London and New York are both at work.',
    dayAlt:
      'A day by the clock in Jakarta. Sydney is open from 04.00 to 13.00, Tokyo from 07.00 to 16.00, London from 15.00 to 00.00 and New York from 20.00 to 05.00.',
    cities: [
      {
        key: 'sydney',
        name: 'Sydney',
        alt: 'Sydney at night, the harbour bridge from a dark office.',
      },
      { key: 'tokyo', name: 'Tokyo', alt: 'Tokyo at night, its tower lit, from a high window.' },
      {
        key: 'london',
        name: 'London',
        alt: 'London by day, the Thames and St Paul’s from a window.',
      },
      {
        key: 'newyork',
        name: 'New York',
        alt: 'New York in the morning, Lower Manhattan and the bridge from a window.',
      },
    ],
  },

  learn: {
    title: ['Start in the dark.', 'Most people do.'],
    sum: '$10,000',
    text: 'of practice money, and four free lessons. None of it is real until you say so.',
    lessons: [
      { name: 'Read a price', length: '8 minutes' },
      { name: 'Place an order', length: '12 minutes' },
      { name: 'Plan a loss', length: '15 minutes' },
      { name: 'Write your own plan', length: '20 minutes' },
    ],
    alt: 'A long table of black marble under a line of light: a notebook, an open book, a tablet and a leather chair.',
  },

  end: {
    title: 'Switch it on',
    control: 'The light',
    text: 'Open an account in ten minutes. Start with practice money and stay there as long as you like.',
  },

  foot: {
    credit: 'Lumen is a design concept',
    note: ': the prices, costs and figures are examples. Trading with borrowed money can lose more than you put in.',
  },
} as const;
