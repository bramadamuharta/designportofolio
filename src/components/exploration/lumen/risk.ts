/**
 * The loss line: what a price means in money, and where it lies on the page. The trade is
 * 0.1 lot of gold, which is ten ounces.
 */
export const ENTRY = 2648.3;
export const GOAL = 2656.7;
const OUNCES = 10;
/** Units of the Figma frame for one dollar on the price. */
const RISE = 50 / 3;

/** How far the visitor may drag the line, in prices. */
export const lineRange = { min: 2640.5, max: 2647.7, step: 0.1, start: 2644.1 };

/** What is won or lost at a price, in dollars, to the cent. */
export const riskAt = (at: number): number => Math.round((at - ENTRY) * OUNCES * 100) / 100;

/** How far under the price of now a price lies, in units; above it is less than nothing. */
export const depthOf = (at: number): number => (ENTRY - at) * RISE;

const two = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const price = (at: number): string => two.format(at);

export function money(dollars: number, signed = true): string {
  const sign = dollars < 0 ? '–' : '+';
  return `${signed ? sign : ''}$${two.format(Math.abs(dollars))}`;
}
