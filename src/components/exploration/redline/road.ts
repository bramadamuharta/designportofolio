/**
 * The showroom as an endless road of slots with a car in each. `at` is the slot gone to;
 * the place on the road (`pos` in Showroom.tsx) runs after it. Forward is to the right,
 * the way the cars face, so the next car always comes in from the left.
 */
export type Road = { cars: Readonly<Record<number, number>>; at: number };
export type Way = 1 | -1;

/** How many cars there are. */
export const CARS = 5;

const beside = (car: number, way: Way) => (car + way + CARS) % CARS;

export function open(car: number): Road {
  return { at: 0, cars: { [-1]: beside(car, -1), 0: car, 1: beside(car, 1) } };
}

/** Once a car stands: its own neighbours on both sides, everything else gone. */
export function rest({ cars, at }: Road): Road {
  const car = cars[at]!;
  return { at, cars: { [at - 1]: beside(car, -1), [at]: car, [at + 1]: beside(car, 1) } };
}

/** The road from what is still seen at `pos` up to one past `at`. */
function deal(cars: Readonly<Record<number, number>>, at: number, pos: number): Road {
  const dealt: Record<number, number> = {};
  const from = Math.min(Math.floor(pos), at);
  const to = Math.max(Math.ceil(pos), at);
  for (let slot = from; slot <= to; slot++) dealt[slot] = cars[slot]!;
  if (pos >= at) dealt[at - 1] ??= beside(cars[at]!, -1);
  if (pos <= at) dealt[at + 1] ??= beside(cars[at]!, 1);
  return { at, cars: dealt };
}

/** One car on, or back. */
export function go({ cars, at }: Road, way: Way, pos: number): Road {
  const next = at + way;
  return deal({ ...cars, [next]: cars[next] ?? beside(cars[at]!, way) }, next, pos);
}

/** Straight to one car: forward to a higher gear, backward to a lower one. */
export function gear(road: Road, car: number, pos: number): Road {
  const { cars, at } = road;
  const now = cars[at]!;
  if (now === car) return road;
  const seen = [Math.floor(pos), Math.ceil(pos)];
  const still = seen.find((slot) => cars[slot] === car);
  if (still !== undefined) return deal(cars, still, pos);
  const way = car > now ? 1 : -1;
  // A slot still in the picture keeps its car: go round the other way.
  const next = seen.includes(at + way) ? at - way : at + way;
  return deal({ ...cars, [next]: car }, next, pos);
}

/** Where a car let go of goes: `pos` in slots, `speed` in slots a second. */
export function settle(pos: number, speed: number, at: number): number {
  const pull = pos + speed * 0.25 - at;
  return at + (pull > 0.18 ? 1 : pull < -0.18 ? -1 : 0);
}

/** Taken hold of on the way: the nearest car is the one held, with a neighbour either side. */
export function hold({ cars }: Road, pos: number): Road {
  const at = Math.round(pos);
  const held = rest({ cars, at });
  const seen = [Math.floor(pos), Math.ceil(pos)].map((slot) => [slot, cars[slot]!]);
  return { at, cars: { ...held.cars, ...Object.fromEntries(seen) } };
}
