import type { CarKey } from '@/components/exploration/redline/wheels';

export type CarWords = {
  key: CarKey;
  name: string;
  paint: string;
  price: string;
  year: string;
  speed: string;
};

/**
 * The words of Redline, the seventh Exploration design (Figma "Web Design", 61:2101): a car
 * showroom that does not exist, with five cars that do. Prices are what each car started at
 * in the United States, looked up in December 2026 (makers' and Kelley Blue Book's pages);
 * sources differ a little for the Audi, the Urus and the Supra. English for every visitor,
 * like the case studies (`lang="en"` on the page).
 */
export const redline = {
  documentTitle: 'Redline: five cars, one showroom',
  name: 'Redline',
  concept: 'Design concept',
  toExploration: 'Design concept, back to Exploration',
  showroom: 'Showroom',
  previous: 'Previous car',
  next: 'Next car',
  gears: 'Choose a car',
  gear: (gear: number, name: string) => `Gear ${gear}, ${name}`,
  standing: (name: string, gear: number) => `${name}, car ${gear} of 5`,
  alt: (name: string, paint: string) => `${name} in ${paint}, seen from the front right.`,
  facts: { price: 'US price from', year: 'Model year', speed: 'Top speed' },
  /** In the order of the gears. */
  cars: [
    {
      key: 'mazda3',
      name: 'Mazda3 Hatchback',
      paint: 'Soul Red Crystal',
      price: '$25,650',
      year: '2026',
      speed: '204 km/h',
    },
    {
      key: 'rs5',
      name: 'Audi RS 5 Coupé',
      paint: 'Floret Silver',
      price: '$79,600',
      year: '2024',
      speed: '250 km/h',
    },
    {
      key: 'urus',
      name: 'Lamborghini Urus SE',
      paint: 'Navy blue',
      price: '$276,741',
      year: '2026',
      speed: '312 km/h',
    },
    {
      key: 'gt3rs',
      name: 'Porsche 911 GT3 RS',
      paint: 'White',
      price: '$241,300',
      year: '2025',
      speed: '296 km/h',
    },
    {
      key: 'supra',
      name: 'Toyota GR Supra',
      paint: 'Black',
      price: '$58,300',
      year: '2026',
      speed: '250 km/h',
    },
  ] satisfies CarWords[],
};
