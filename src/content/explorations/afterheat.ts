/**
 * The words of Afterheat, the third Exploration design (Figma "Web Design", 35:295): a
 * design studio that does not exist, seen through a heat camera. Its clients, prices and
 * dates are made up for the design, and the page says it is a concept. Its copy is English
 * for every visitor, like the case studies (`lang="en"` on the page).
 */
export const afterheat = {
  name: 'Afterheat',
  documentTitle: 'Afterheat, a design concept',
  nav: [
    { label: 'Work', to: 'work' },
    { label: 'Studio', to: 'studio' },
    { label: 'What we do', to: 'services' },
    { label: 'Prices', to: 'prices' },
  ],
  navLabel: 'Page',
  start: 'Start a project',
  hero: {
    title: ['Still', 'warm.'],
    text: 'A design studio in Bandung, for work that people can still feel the next morning.',
    action: 'See the work',
    alt: 'A hand pressed on cold glass, seen by a heat camera: the palm and fingertips glow orange, the wrist is blue.',
  },
  studio: {
    title: ['We just', 'stepped out.'],
    text: 'Six people work at this table, and most days all six chairs are taken. The kettle is on, and the footprints lead to lunch.',
    more: 'We stay six on purpose. Whoever you meet on day one is the one who draws your logo.',
    alt: 'An empty studio seen by a heat camera: six chairs still warm from being sat on, a hot kettle, and warm footprints going out through the open door.',
  },
  work: {
    title: ['The newer,', 'the hotter.'],
    text: 'Every project cools a little each year. If one from 2023 still glows, we did something right.',
    pieces: [
      {
        key: 'red-hour',
        picture: 'chilli',
        name: 'Red Hour',
        poster: ['Red', 'Hour'],
        notes: ['Bandung hot sauce, 250 ml', 'Best eaten before sunset'],
        text: 'Name, bottle and shop front for a hot sauce',
        year: 2026,
        alt: 'A label over a heap of glowing chillies.',
      },
      {
        key: 'night-tiger',
        picture: 'tiger',
        name: 'Night Tiger',
        poster: ['Night Tiger'],
        notes: ['Film festival, 12 to 20 September'],
        text: 'Festival identity and 40 posters',
        year: 2026,
        alt: 'A tiger looking straight at you, its muzzle and eyes the warmest.',
      },
      {
        key: 'first-call',
        picture: 'rooster',
        name: 'First Call',
        poster: ['First Call'],
        notes: [],
        text: 'Packaging for a coffee roaster open at five',
        year: 2025,
        alt: 'A crowing rooster, its comb glowing.',
      },
      {
        key: 'low-end',
        picture: 'gong',
        name: 'Low End',
        poster: ['Low End'],
        notes: ['One gong, two basses, no lights'],
        text: 'Identity and stage pictures for a night of bass music',
        year: 2025,
        alt: 'A bronze gong, hot in the middle where it is struck.',
      },
      {
        key: 'last-lap',
        picture: 'pool',
        name: 'Last Lap',
        poster: ['Last Lap'],
        notes: ['Pool open until 1 am'],
        text: 'Website and membership cards for a night swimming club',
        year: 2024,
        alt: 'A warm trail across a cold pool, where somebody swam.',
      },
      {
        key: 'dead-air',
        picture: 'fan',
        name: 'Dead Air',
        poster: ['Dead Air'],
        notes: [],
        text: 'Radio station that plays nothing at 3 am',
        year: 2023,
        alt: 'A desk fan, only its motor still warm.',
      },
    ],
  },
  archive: {
    title: ['Older work', 'cools down here.'],
    text: '38 projects since 2019, kept in the order they went cold.',
    open: 'Open the archive',
    close: 'Close the archive',
    label: 'The archive',
    // With the six above, 38.
    years: [
      {
        year: 2022,
        names: [
          'Slow Boat',
          'Kopi Malam',
          'Third Rail',
          'Salt Post',
          'Pasar Pagi',
          'Hold Music',
          'Two Doors',
          'Rain Check',
        ],
      },
      {
        year: 2021,
        names: [
          'Half Day',
          'North Gate',
          'Good Dust',
          'Lilin',
          'Paper Boy',
          'Overtime',
          'Kios 9',
          'Quiet Car',
          'Tin Roof',
        ],
      },
      {
        year: 2020,
        names: [
          'Home Row',
          'Long Table',
          'Sabun',
          'Open Window',
          'Bread Line',
          'Balcony FM',
          'Spare Key',
          'Next Door',
        ],
      },
      {
        year: 2019,
        names: [
          'First Rent',
          'Batu',
          'Cold Start',
          'Bus Stop',
          'Lucky Chair',
          'Uncle Print',
          'Room 4',
        ],
      },
    ],
  },
  services: {
    title: 'What we do',
    first: 'campaign',
    items: [
      {
        key: 'identity',
        picture: 'gong',
        name: 'Identity',
        text: 'A name, a mark, the type and the colours, tried on the real thing before we call it done. Usually six weeks, and nobody in the room says "brand universe".',
      },
      {
        key: 'campaign',
        picture: 'crowd',
        name: 'Campaign',
        text: 'One idea, said loudly in one season: posters, short films, the stage and the tickets. Usually eight weeks from the first talk to the first poster on a wall.',
      },
      {
        key: 'packaging',
        picture: 'chilli',
        name: 'Packaging',
        text: 'Bottles, boxes, labels and the shelf they stand on. We print the first ones ourselves and leave them in a real shop for a day to see who picks them up.',
      },
      {
        key: 'website',
        picture: 'pool',
        name: 'Website',
        text: 'Drawn and built by the same two people, so nothing gets lost on the way. Fast on an old phone, and simple enough for you to change on your own.',
      },
      {
        key: 'typeface',
        picture: 'type',
        name: 'Typeface',
        text: 'Letters that belong to you alone, from one heavy weight for the posters to a full family. The longest job we do: three months at least.',
      },
    ],
  },
  sleep: {
    title: 'Sleep on it.',
    alt: 'A face asleep on a pillow, seen by a heat camera, the cheeks and forehead warm.',
    days: [
      {
        name: 'Friday',
        text: 'We finish it, print it at full size and pin it to the wall by the door.',
      },
      {
        name: 'The weekend',
        text: 'Nobody opens the file. That is the only rule in the studio with a fine.',
      },
      {
        name: 'Monday',
        text: 'Each of us draws it from memory. What we all drew stays, and the rest goes.',
      },
    ],
  },
  prices: {
    title: 'Three ways in.',
    ways: [
      {
        name: 'One week',
        text: 'One question, one poster, one answer. For something that opens this month.',
        price: 'Rp 35 million',
      },
      {
        name: 'Six weeks',
        text: 'A whole identity: name, mark, type, colour, and the first five things that carry it.',
        price: 'Rp 180 million',
      },
      {
        name: 'One year',
        text: 'We are your design team two days a week, with a seat at our table.',
        price: 'Rp 60 million a month',
      },
    ],
    action: 'Ask for a date',
    next: 'Next free week: 2 March 2027',
  },
  contact: {
    cold: ['Going', 'cold.'],
    warm: ['Still', 'warm.'],
    text: 'Bring us something people should still feel tomorrow.',
    started: 'See you Monday at nine',
    hold: { cold: 'Hold to warm it up', warming: 'Keep holding', warm: 'Warm again' },
    alt: 'The same hand on the glass, now nearly all blue; only the fingertips are still a dark red.',
  },
  foot: {
    columns: [
      { name: 'Studio', lines: ['Six people, one table', 'Bandung, Indonesia'] },
      { name: 'Open', lines: ['Monday to Friday', 'Nine until it is done'] },
      { name: 'Elsewhere', lines: ['Instagram', 'Are.na'] },
    ],
    note: 'A design concept. The studio, its clients and its prices are invented.',
    back: 'Back to Exploration',
  },
} as const;
