/** What the ticked things come to. */
export const totalOf = <Key extends string>(
  picked: readonly Key[],
  prices: Readonly<Record<Key, number>>,
) => picked.reduce((sum, key) => sum + prices[key], 0);

/** Ticks a thing, or unticks it. */
export const toggled = <Key extends string>(picked: readonly Key[], key: Key): Key[] =>
  picked.includes(key) ? picked.filter((other) => other !== key) : [...picked, key];
