/** A price as it is written: 3.40, or 0.095 when two figures are not enough. */
export function eth(price: number): string {
  const three = price.toFixed(3);
  return three.endsWith('0') ? three.slice(0, -1) : three;
}

/** What the maker gets of the `sale`th sale: all of the first, a tenth of the others. */
export const share = (price: number, sale: number) => (sale === 0 ? price : price / 10);
