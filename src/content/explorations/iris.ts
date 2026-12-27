/**
 * The words of Iris, the eighth Exploration design (Figma "Web Design", 67:2455): a streaming
 * service that does not exist, with five shows that do not either. English for every visitor,
 * like the case studies (`lang="en"` on the page).
 */
export type ShowKey = 'tide' | 'side' | 'hour' | 'broth' | 'never';

export type Show = {
  key: ShowKey;
  /** The two lines of the title. */
  title: readonly [string, string];
  meta: string;
  story: string;
  /** Who and what is in the picture. */
  alt: string;
};

/** Everything on the wall of posters: the five shows and nine more. */
export type Key =
  ShowKey | 'hotel' | 'salt' | 'bus' | 'wool' | 'hill' | 'rain' | 'whale' | 'sugar' | 'ring';

export type Stop = {
  /** What stands on the ring. */
  time: string;
  key: Key;
  title: string;
  line: string;
  /** How long it takes, in minutes: from it comes the hour the lights go out. */
  minutes: number;
  also: readonly [string, string];
  alt: string;
};

export type Episode = { name: string; line: string; watch: string; lit: number; alt: string };

export type PlanKey = 'one' | 'two' | 'all';
export type Plan = { key: PlanKey; name: string; price: string; line: string };

export const iris = {
  documentTitle: 'Iris: films and series',
  name: 'Iris',
  heading: 'Iris, a streaming service for films and series',
  toExploration: 'Iris, a design concept: back to Exploration',
  menu: 'Main',
  nav: [
    { name: 'Home', to: 'top' },
    { name: 'Series', to: 'episodes' },
    { name: 'Films', to: 'tonight' },
    { name: 'New', to: 'wall' },
  ],
  list: (count: number) => (count ? `My list (${count})` : 'My list'),
  search: 'Search',
  hero: 'Shows to start with',
  pick: 'Choose a show',
  watch: 'Watch episode 1',
  add: 'Add to my list',
  added: 'On my list',
  said: (title: string, place: number) => `${title}, show ${place} of 5`,
  /** In the order they come round. */
  shows: [
    {
      key: 'tide',
      title: ['Last', 'Tide'],
      meta: 'Mystery · 2026 · 1 season · 16+',
      story:
        'The sea went out one night and never came back. What it left on the sand has a name the whole village knows.',
      alt: 'A woman in a wet raincoat with a brass lantern and a man in a dark sweater, before a full moon.',
    },
    {
      key: 'side',
      title: ['Side', 'B'],
      meta: 'Music drama · 2026 · 2 seasons · 13+',
      story:
        'Bandung, 1984. Two strangers record one song on the wrong side of a tape, and the wrong side becomes the hit.',
      alt: 'A man with headphones round his neck and a woman in a red satin jacket, back to back before a giant record.',
    },
    {
      key: 'hour',
      title: ['Red', 'Hour'],
      meta: 'Science fiction · 2026 · 1 season · 13+',
      story:
        'Their star has sixty minutes of light left. The last pilot on the ground has one seat, and nine people asking for it.',
      alt: 'A pilot in a dusty pressure suit with a helmet under one arm, before a dying red star.',
    },
    {
      key: 'broth',
      title: ['Extra', 'Broth'],
      meta: 'Comedy · 2026 · 3 seasons · All ages',
      story:
        'A noodle cook who hates change hires the only person who wants some: his own daughter.',
      alt: 'A stern cook with a ladle and his daughter with a stack of bowls, before a giant bowl of noodle soup.',
    },
    {
      key: 'never',
      title: ['Ten past', 'never'],
      meta: 'Thriller · 2026 · 1 season · 16+',
      story:
        'She misses the 00.10 every night. Tonight someone is waiting on the platform: herself, forty years on.',
      alt: 'The same woman at thirty and at seventy in the same coat, before a station clock.',
    },
  ] satisfies Show[] as Show[],

  playing: (time: string) => `Playing ${time}. Stop`,

  tonight: {
    title: ['How long have', 'you got tonight?'],
    pick: 'Turn the ring to the time you have',
    out: (time: string) => `Start now, lights out at ${time}`,
    watch: 'Watch it now',
    also: 'Also fits',
    stops: [
      {
        time: '20 min',
        key: 'broth',
        title: 'Extra Broth',
        line: 'Comedy, 22 min. The first bowl of the day, and the last calm one.',
        minutes: 22,
        also: ['Red Hour, up to the first alarm, 18 min', 'Knit and Run, the getaway, 21 min'],
        alt: 'A stern cook and his daughter before a giant bowl of noodle soup.',
      },
      {
        time: '45 min',
        key: 'never',
        title: 'Ten past never',
        line: 'Thriller, 44 min. She misses the train again. This time somebody is glad.',
        minutes: 44,
        also: ['Two of Extra Broth, 44 min', 'Side B, the first take, 42 min'],
        alt: 'The same woman at thirty and at seventy before a station clock.',
      },
      {
        time: '90 min',
        key: 'salt',
        title: 'The Long White',
        line: 'Film, 1 h 34 min. One horse, nine days and no map of the salt.',
        minutes: 94,
        also: ['Half an Umbrella, 1 h 28 min', 'Two of Ten past never, 1 h 28 min'],
        alt: 'A rider in an orange cloak on a white salt plain, camels far behind.',
      },
      {
        time: '2 hours',
        key: 'ring',
        title: 'Get Up',
        line: 'Film, 1 h 58 min. Ten rounds, one bad knee and a mother in the front row.',
        minutes: 118,
        also: ['No Brakes, 1 h 52 min', 'Do Not Disturb, 2 h 1 min'],
        alt: 'A boxer sitting in the corner of the ring, hands wrapped.',
      },
      {
        time: 'All night',
        key: 'tide',
        title: 'Last Tide',
        line: 'All six episodes, 5 h 8 min. The sea leaves at dusk. So does your sleep.',
        minutes: 308,
        also: ['Burnt Sugar, season one, 5 h 20 min', 'Three films and no regrets, 5 h 2 min'],
        alt: 'A woman with a lantern and a man in a dark sweater before a full moon.',
      },
    ] satisfies Stop[] as Stop[],
  },

  wall: {
    title: ['Can’t decide?', 'Point at something.'],
    label: 'The wall of posters',
    /** Three rows of six, each a little to the side of the one above. */
    rows: [
      ['whale', 'hour', 'hotel', 'wool', 'never', 'rain'],
      ['broth', 'bus', 'hill', 'sugar', 'ring', 'salt'],
      ['side', 'rain', 'tide', 'whale', 'hotel', 'broth'],
    ] satisfies Key[][] as Key[][],
    first: 'sugar' as Key,
    films: {
      whale: {
        title: 'The big quiet',
        line: 'Documentary, 1 h 12 min. A blue whale, one year and almost no talking.',
      },
      hour: {
        title: 'Red Hour',
        line: 'Science fiction, 1 season. One seat off a dying star, and nine people asking for it.',
      },
      hotel: {
        title: 'Do Not Disturb',
        line: 'Thriller, 2 h 1 min. Room 614 has been booked for eleven years. Nobody has seen the guest.',
      },
      wool: {
        title: 'Knit and Run',
        line: 'Comedy, 2 seasons. Three grandmothers, one bank and a very long scarf.',
      },
      never: {
        title: 'Ten past never',
        line: 'Thriller, 1 season. She misses the 00.10 every night. Tonight she meets herself.',
      },
      rain: {
        title: 'Half an Umbrella',
        line: 'Romance, 1 h 28 min. It rains for nine days, and he only ever has the one.',
      },
      broth: {
        title: 'Extra Broth',
        line: 'Comedy, 3 seasons. A cook who hates change hires his own daughter.',
      },
      bus: {
        title: 'No Brakes',
        line: 'Action, 1 h 52 min. The last night bus will not stop, and neither will the man behind it.',
      },
      hill: {
        title: 'Nobody’s Home',
        line: 'Horror, 1 h 41 min. The house on the hill turns its lights on when you stop looking.',
      },
      sugar: {
        title: 'Burnt Sugar',
        line: 'Drama, 2 seasons. Two pastry cooks, one oven and a wedding on Saturday that both of them have promised to feed.',
      },
      ring: {
        title: 'Get Up',
        line: 'Sport, 1 h 58 min. Ten rounds, one bad knee and a mother in the front row.',
      },
      salt: {
        title: 'The Long White',
        line: 'Adventure, 1 h 34 min. One horse, nine days and no map of the salt.',
      },
      side: {
        title: 'Side B',
        line: 'Music drama, 2 seasons. The wrong side of the tape becomes the hit of 1984.',
      },
      tide: {
        title: 'Last Tide',
        line: 'Mystery, 1 season. The sea went out one night and never came back.',
      },
    } satisfies Record<Key, { title: string; line: string }>,
  },

  episodes: {
    title: 'The moon fills up as the story does.',
    pick: 'Choose an episode of Last Tide',
    list: [
      {
        name: 'Low water',
        line: 'Episode 1 of 6, 48 min. The boats lie on their sides at breakfast. By lunch people are walking to the island.',
        watch: 'Watch the first one',
        lit: 0.1,
        alt: 'A lantern burning on wet sand under a thin moon.',
      },
      {
        name: 'Ladders',
        line: 'Episode 2 of 6, 50 min. The harbour wall is suddenly nine metres high, and somebody has been climbing it.',
        watch: 'Watch the ladders',
        lit: 0.27,
        alt: 'A stilt village high above a dry seabed, ladders hanging down.',
      },
      {
        name: 'The bell',
        line: 'Episode 3 of 6, 52 min. The village pulls it out of the sand by noon. By night it is ringing, and nobody is near the rope.',
        watch: 'Watch the bell',
        lit: 0.5,
        alt: 'An old bronze bell grown over with barnacles, half sunk in the mud.',
      },
      {
        name: 'Eleven lanterns',
        line: 'Episode 4 of 6, 49 min. Ten people went out to look for the sea. Eleven lights are coming back.',
        watch: 'Watch the lanterns',
        lit: 0.7,
        alt: 'A line of lanterns crossing a dark, empty seabed.',
      },
      {
        name: 'A dry map',
        line: 'Episode 5 of 6, 51 min. The schoolteacher finds the coastline drawn as it is now, and dated 1911.',
        watch: 'Watch the map',
        lit: 0.88,
        alt: 'A lamp-lit room with an old sea chart spread over a table.',
      },
      {
        name: 'High water',
        line: 'Episode 6 of 6, 58 min. It is coming home, all of it, and it has kept everything it took.',
        watch: 'Watch the last one',
        lit: 1,
        alt: 'A wall of water standing over the village under a full moon.',
      },
    ] satisfies Episode[] as Episode[],
  },

  sofa: {
    title: 'How full is the sofa?',
    pick: 'Choose a plan',
    alt: 'Four pairs of feet on a low table around a bowl of popcorn, lit by a screen.',
    try: 'Try it for 30 days',
    tried: (day: string) => `Free until ${day}`,
    plans: [
      {
        key: 'one',
        name: 'Just me',
        price: 'Rp49,000 a month',
        line: 'One screen, and every spoiler is your own fault.',
      },
      {
        key: 'two',
        name: 'Two of us',
        price: 'Rp69,000 a month',
        line: 'Two screens. Nobody watches ahead.',
      },
      {
        key: 'all',
        name: 'Everyone',
        price: 'Rp99,000 a month',
        line: 'Four screens, 4K, and a list each.',
      },
    ] satisfies Plan[] as Plan[],
  },

  end: {
    title: 'The end',
    line: 'Or just one more?',
    action: 'Try Iris for 30 days',
    alt: 'One person alone in an old red cinema, looking at a lit screen.',
  },
  credits: [
    ['Directed by', 'Your thumb'],
    ['Lighting', 'The moon, mostly'],
    ['Stunts', 'Three grandmothers'],
    ['Catering', 'Extra Broth'],
    ['Popcorn', 'Not included'],
  ],
  note: 'A design concept. The shows, the people and the prices are invented.',
};
