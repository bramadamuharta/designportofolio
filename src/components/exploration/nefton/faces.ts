/** The six who live here, in the order they stand on a reel. */
export const cast = [
  'orangutan',
  'proboscis',
  'tarsier',
  'gorilla',
  'macaque',
  'mandrill',
] as const;
export type Character = (typeof cast)[number];

/** Where each reel stands: hair, eyes, mouth. A whole number is one of the cast. */
export type Face = readonly [hair: number, eyes: number, mouth: number];

/** How many faces three reels can make. */
export const FACES = cast.length ** 3;

/** A reel has no end: seven is one again. */
export const wrapped = (at: number) => ((at % cast.length) + cast.length) % cast.length;

/** How many places the `index`th stands from the middle of a reel at `at`: from -3 up to 3. */
export const offsetOf = (index: number, at: number) =>
  wrapped(index - at + cast.length / 2) - cast.length / 2;

/** Where a reel comes to rest after `rounds` whole rounds and a few more. */
export const spun = (at: number, rounds: number, random: () => number = Math.random) =>
  Math.round(at) + rounds * cast.length + 1 + Math.floor(random() * (cast.length - 1));

export const who = (at: number): Character => cast[wrapped(Math.round(at))]!;

export const named = (face: Face) => face.map(who).join(' ');
