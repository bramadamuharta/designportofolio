import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { Showroom } from '@/components/exploration/redline/Showroom';
import { picture } from '@/components/exploration/redline/pictures';
import { redline } from '@/content/explorations/redline';
import { useDocumentTitle } from '@/lib/document-title';
import '@/components/exploration/redline/redline.css';

/**
 * Redline, the seventh Exploration design as a page of its own (/exploration/redline),
 * opened in a new tab from Exploration. A design concept with a world of its own, placed in
 * the units of its Figma frame (`--u` in redline.css). One section on one screen: a car
 * drives in, stands in the middle, and drives out for the next.
 */

/** Longest wait for the typeface and the first car before the lights go on, ms. */
const PATIENCE = 2500;

export function Redline() {
  const moving = !(useReducedMotion() ?? false);
  const [ready, setReady] = useState(false);
  useDocumentTitle(redline.documentTitle);

  useEffect(() => {
    const light = () => setReady(true);
    const first = document.querySelectorAll<HTMLImageElement>('.red-slot[data-slot="0"] img');
    void Promise.all([
      document.fonts.load("600 1em 'Encode Sans Expanded'"),
      ...[...first].map((img) => img.decode()),
      ...(['letters', 'floor'] as const).map((part) => {
        const sheet = new Image();
        sheet.src = picture(part, redline.cars[0]!.key).src;
        return sheet.decode();
      }),
    ]).then(light, light);
    const timer = setTimeout(light, PATIENCE);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="red-page" lang="en">
      <Showroom moving={moving} ready={ready} />
    </div>
  );
}
