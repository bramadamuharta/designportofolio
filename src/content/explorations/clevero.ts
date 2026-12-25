/**
 * The words of Clevero, the fourth Exploration design (Figma "Web Design", 43:705): a
 * school for online courses that does not exist. Its people, courses and prices are made
 * up for the design, and the page says it is a concept. Its copy is English for every
 * visitor, like the case studies (`lang="en"` on the page).
 */

export type FieldKey = 'popular' | 'design' | 'code' | 'business';
export type CourseIcon =
  | 'cup'
  | 'check'
  | 'tag'
  | 'site'
  | 'ball'
  | 'poster'
  | 'game'
  | 'sheet'
  | 'stall'
  | 'bars'
  | 'letter';

export type Course = {
  name: string;
  field: Exclude<FieldKey, 'popular'>;
  teacher: string;
  /** Lessons, hours and who it is for. */
  size: string;
  price: string;
  /** What is made in it. */
  text: string;
  icon: CourseIcon;
  popular?: true;
  /** Shown large, with a picture, when it is the first of its shelf. */
  front?: 'jars' | 'app' | 'pots';
};

const list: Course[] = [
  {
    name: 'Packaging that sells',
    field: 'design',
    teacher: 'Nadia Lestari',
    size: '16 lessons, 6 hours, some experience',
    price: 'Rp 299,000',
    text: 'Design three labels for a jar of sambal, print them, and see which one gets picked off the shelf first.',
    icon: 'tag',
    popular: true,
    front: 'jars',
  },
  {
    name: 'Icons from scratch',
    field: 'design',
    teacher: 'Nadia Lestari',
    size: '14 lessons, 3 hours, beginner',
    price: 'Rp 189,000',
    text: 'Five small drawings that look like one family.',
    icon: 'cup',
    popular: true,
  },
  {
    name: 'Build a to-do app',
    field: 'code',
    teacher: 'Bima Santoso',
    size: '12 lessons, 5 hours, beginner',
    price: 'Rp 249,000',
    text: 'Write an app you can tick things off in, and put it on your own phone by the last lesson.',
    icon: 'check',
    popular: true,
    front: 'app',
  },
  {
    name: 'Price your first product',
    field: 'business',
    teacher: 'Ratna Wijaya',
    size: '8 lessons, 2 hours, beginner',
    price: 'Rp 189,000',
    text: 'Work out what a mug really costs you, then put a price on it you can say out loud.',
    icon: 'tag',
    popular: true,
    front: 'pots',
  },
  {
    name: 'A website in a week',
    field: 'code',
    teacher: 'Bima Santoso',
    size: '18 lessons, 7 hours, beginner',
    price: 'Rp 299,000',
    text: 'One page for a shop you know, online by Sunday.',
    icon: 'site',
    popular: true,
  },
  {
    name: 'Make things move',
    field: 'design',
    teacher: 'Yoga Permana',
    size: '15 lessons, 5 hours, some experience',
    price: 'Rp 279,000',
    text: 'Start with one ball. End with a short film.',
    icon: 'ball',
    popular: true,
  },
  {
    name: 'Posters people read',
    field: 'design',
    teacher: 'Nadia Lestari',
    size: '10 lessons, 4 hours, beginner',
    price: 'Rp 219,000',
    text: 'Three posters for things happening on your street.',
    icon: 'poster',
  },
  {
    name: 'Make a small game',
    field: 'code',
    teacher: 'Yoga Permana',
    size: '20 lessons, 9 hours, some experience',
    price: 'Rp 329,000',
    text: 'One level, one rule, and a friend to test it on.',
    icon: 'game',
  },
  {
    name: 'Tame a spreadsheet',
    field: 'code',
    teacher: 'Bima Santoso',
    size: '9 lessons, 3 hours, beginner',
    price: 'Rp 189,000',
    text: 'Let the formulas do the boring half of your Monday.',
    icon: 'sheet',
  },
  {
    name: 'Sell at a market',
    field: 'business',
    teacher: 'Ratna Wijaya',
    size: '7 lessons, 2 hours, beginner',
    price: 'Rp 189,000',
    text: 'A table, a price list and what to say to strangers.',
    icon: 'stall',
  },
  {
    name: 'Read your numbers',
    field: 'business',
    teacher: 'Ratna Wijaya',
    size: '11 lessons, 4 hours, some experience',
    price: 'Rp 249,000',
    text: 'Know by the tenth how the month is going.',
    icon: 'bars',
  },
  {
    name: 'Write to a customer',
    field: 'business',
    teacher: 'Nadia Lestari',
    size: '6 lessons, 2 hours, beginner',
    price: 'Rp 169,000',
    text: 'Five messages you will send again and again.',
    icon: 'letter',
  },
];

export const clevero = {
  name: 'Clevero',
  documentTitle: 'Clevero, a design concept',
  nav: [
    { label: 'Courses', to: 'courses' },
    { label: 'Learning path', to: 'path' },
    { label: 'Teachers', to: 'teachers' },
    { label: 'Pricing', to: 'pricing' },
  ],
  navLabel: 'Page',
  footLabel: 'Page, again',
  startFree: 'Start free',
  hero: {
    title: ['Learn a skill', 'you can show.'],
    text: [
      'Online courses in design, code and business.',
      'Short lessons, and a real project in every one.',
    ],
    browse: 'Browse courses',
    try: 'Try a free lesson',
    cards: [
      {
        field: 'design',
        name: 'Design',
        text: 'Interfaces, illustration and motion',
        lesson: 'Draw your first icon',
        state: '8 minutes',
        mark: 'play',
      },
      {
        field: 'code',
        name: 'Code',
        text: 'Websites, apps and data',
        lesson: 'Build a to-do app',
        state: 'Lesson 7 of 12',
        mark: 'part',
      },
      {
        field: 'business',
        name: 'Business',
        text: 'Marketing, pricing and running a shop',
        lesson: 'Price your first product',
        state: 'Finished',
        mark: 'done',
      },
    ],
  },
  courses: {
    title: ['Pick a course.', 'Start tonight.'],
    filterLabel: 'Show courses in',
    fields: [
      { key: 'popular', label: 'Popular' },
      { key: 'design', label: 'Design' },
      { key: 'code', label: 'Code' },
      { key: 'business', label: 'Business' },
    ],
    with: 'With',
    tags: ['Rp 85,000', 'Rp 240,000', 'Rp 110,000'],
    list,
  },
  lesson: {
    title: ['Watch a little.', 'Make a little.'],
    text: 'The lesson stops whenever it’s your turn. Draw along, then press play when you’re ready.',
    course: 'Icons from scratch',
    alt: 'A cup and saucer being drawn with a pencil, step by step.',
    play: 'Play',
    pause: 'Pause',
    again: 'Play again',
    seek: 'Place in the lesson',
    of: 'of',
    turn: ['Your turn. Drag the pencil', 'round the handle.'],
    done: ['There. That one', 'is yours.'],
    list: [
      { name: 'Look at a real cup', length: '4 min', state: 'finished' },
      { name: 'Three shapes are enough', length: '6 min', state: 'finished' },
      { name: 'Draw your first icon', length: '8 min', state: 'playing now' },
      { name: 'Pick two colours', length: '5 min', state: '' },
      { name: 'Make five that match', length: '12 min', state: '' },
    ],
    stages: [
      { name: 'After one minute', text: 'Boxes and circles. It looks like nothing yet.' },
      { name: 'After five', text: 'One line, all the same weight.' },
      { name: 'After eight', text: 'Two colours, and it’s yours to use.' },
    ],
  },
  path: {
    title: ['From a blank page', 'to a portfolio.'],
    months: [
      {
        name: 'Month one',
        text: 'Ten small exercises, one each evening. Nobody sees them but you.',
      },
      {
        name: 'Month two',
        text: 'A real job for someone you know: a label, a page, a price list.',
      },
      {
        name: 'Month three',
        text: 'Your teacher goes over it line by line. Then you do it again.',
      },
      {
        name: 'Month four',
        text: 'Three finished projects on one page, with your name at the top.',
      },
    ],
    page: {
      name: 'Rizal Hakim',
      role: 'Designer, Malang',
      jars: 'Three jars of sambal with bright labels: a chilli, a garlic bulb and a tomato.',
      tote: 'A canvas bag printed with a sun, two leaves and a bicycle wheel.',
      ceramics: 'A blue vase, a speckled mug and a brown bowl.',
    },
  },
  teachers: {
    title: ['They do the job.', 'Then they teach it.'],
    people: [
      {
        key: 'nadia',
        name: 'Nadia Lestari',
        job: 'Designs packaging',
        alt: 'Nadia Lestari, arms crossed, in a mustard jacket with a marker in one hand.',
      },
      {
        key: 'bima',
        name: 'Bima Santoso',
        job: 'Builds websites',
        alt: 'Bima Santoso in a dark green shirt, holding a white mug.',
      },
      {
        key: 'ratna',
        name: 'Ratna Wijaya',
        job: 'Owns a pottery shop',
        alt: 'Ratna Wijaya in a rust apron and red glasses, holding a blue bowl.',
      },
      {
        key: 'yoga',
        name: 'Yoga Permana',
        job: 'Animates for film',
        alt: 'Yoga Permana in a lilac shirt, a clapperboard under one arm.',
      },
    ],
  },
  work: {
    title: ['Made by people who', 'started from zero.'],
    bag: {
      name: 'A bag for a bicycle club',
      by: 'Rizal, after four months of design',
      alt: 'A canvas bag printed with a sun, two banana leaves and a red bicycle wheel.',
    },
    app: {
      name: 'A to-do app she uses daily',
      by: 'Sinta, after five weeks of code',
      day: 'Tuesday',
      of: 'of',
      doneWord: 'done',
      label: 'Sinta’s to-do app',
      add: 'Add a task',
      tasks: [
        { name: 'Water the chillies', done: true },
        { name: 'Call Mum', done: true },
        { name: 'Finish lesson 7', done: false },
        { name: 'Buy lamp oil', done: false },
        { name: 'Send the invoice', done: false },
      ],
      more: ['Fix the back wheel', 'Return the ladder', 'Book the dentist', 'Sharpen pencils'],
    },
    shop: {
      name: 'A shop that opened online',
      by: 'Hendra, after a week and a half',
      alt: 'A laptop showing the website of a pottery shop called Tanah: “Bowls for rice and rainy days”.',
      brand: 'Tanah',
      links: ['Shop', 'Visit'],
      line: ['Bowls for', 'rice and', 'rainy days'],
      button: 'See them',
    },
    icons: {
      name: 'Five icons that match',
      by: 'Maya, after her first course',
      alt: 'Five icons drawn with the same line: a cup, a house, a sun, a sprout and a bicycle.',
    },
  },
  pricing: {
    title: ['Keep one,', 'or open them all.'],
    one: {
      name: 'One course',
      price: 'from Rp 169,000',
      points: [
        'Pay once and it stays yours.',
        'Every lesson, for as long as you like.',
        'Your teacher checks one project.',
      ],
      action: 'Choose a course',
    },
    every: {
      name: 'Every course',
      price: 'Rp 149,000',
      per: 'a month, or Rp 1,490,000 a year',
      points: [
        'All the courses, and the new ones too.',
        'A teacher checks every project you finish.',
        'Stop any month you like.',
      ],
      action: 'Start with a free lesson',
    },
  },
  questions: {
    title: ['Good', 'questions.'],
    list: [
      {
        ask: 'I’ve never done this before. Is that all right?',
        answer:
          'Yes. Every course marked for beginners starts with a blank page and no special words.',
      },
      {
        ask: 'How much time does it take?',
        answer: 'Most lessons are under ten minutes. Three evenings a week is plenty.',
      },
      {
        ask: 'What do I need?',
        answer: 'A laptop and an internet connection. The software we use has a free version.',
      },
      {
        ask: 'Can I get my money back?',
        answer: 'Within 14 days, all of it, if the course isn’t for you.',
      },
    ],
  },
  close: {
    title: ['Your first lesson', 'is free.'],
    alt: 'Three students standing behind the word Clevero: one with a pen and a laptop, one with headphones and an open laptop, one holding two books.',
  },
  foot: {
    note: 'The school, its people, courses and prices are invented.',
    credit: 'A design concept by Brama Damuharta, 2026',
  },
} as const;
