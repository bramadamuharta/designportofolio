import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'motion/react';
import { watchEntrances } from '@/components/exploration/entrances';
import { Auction } from '@/components/exploration/nefton/Auction';
import { Chain } from '@/components/exploration/nefton/Chain';
import { End } from '@/components/exploration/nefton/End';
import { Eyes } from '@/components/exploration/nefton/Eyes';
import { cast, type Character, type Face } from '@/components/exploration/nefton/faces';
import { Hero } from '@/components/exploration/nefton/Hero';
import { Mixer } from '@/components/exploration/nefton/Mixer';
import { Logo, Wallet } from '@/components/exploration/nefton/parts';
import { Shelf } from '@/components/exploration/nefton/Shelf';
import { nefton } from '@/content/explorations/nefton';
import { useDocumentTitle } from '@/lib/document-title';
import '@/components/exploration/nefton/nefton.css';

/**
 * Nefton, the sixth Exploration design as a page of its own (/exploration/nefton), opened in
 * a new tab from Exploration. A design concept with a world of its own, placed in the units
 * of its Figma frame (`--u` in nefton.css). The capsule of Brama's older Nefton is the
 * letter O here, and someone lives in it.
 */

/** Longest wait for the typeface, and for the first three, before the page goes on, ms. */
const PATIENCE = { words: 500, living: 2000 };

/** Bruno's hair, Wink's eyes, Baron's mouth: the face the page starts with. */
const FIRST: Face = [3, 2, 5];

export function Nefton() {
  const moving = !(useReducedMotion() ?? false);
  const [words, setWords] = useState(false);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState<Character>('macaque');
  const [wallet, setWallet] = useState(false);
  const [face, setFace] = useState<Face>(FIRST);
  const sheet = useRef<HTMLDivElement>(null);
  useDocumentTitle(nefton.documentTitle);

  // A link to one of the sections: the page loads on its own, so when the router looks
  // for the section it is not there yet.
  useLayoutEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    target?.scrollIntoView({ behavior: 'instant' });
  }, []);

  // The words wait for nothing but their typeface; the three in the Os for their pictures.
  const stand = useCallback(() => setReady(true), []);
  useEffect(() => {
    const speak = () => setWords(true);
    void document.fonts.load("500 1em 'Poppins'").then(speak, speak);
    const timers = [setTimeout(speak, PATIENCE.words), setTimeout(stand, PATIENCE.living)];
    return () => timers.forEach(clearTimeout);
  }, [stand]);

  useEffect(() => (moving ? watchEntrances(sheet.current!) : undefined), [moving]);

  const spend = useCallback(() => setWallet(true), []);
  const turnWallet = () => setWallet((on) => !on);

  /** Opens the capsule of who was asked for, by name or by maker. */
  const find = (field: HTMLInputElement) => {
    const asked = field.value.trim().toLowerCase();
    const found =
      asked &&
      cast.find((key) => {
        const { name, maker } = nefton.who[key];
        return [name, maker].some((word) => word.toLowerCase().startsWith(asked));
      });
    field.setCustomValidity(found ? '' : nefton.search.none);
    if (!found) return field.reportValidity();
    setOpen(found);
    document.getElementById('trending')!.scrollIntoView();
  };

  return (
    <div className="nef-page" lang="en">
      <div
        ref={sheet}
        className="nef-sheet"
        data-motion={moving ? '' : undefined}
        data-words={words ? '' : undefined}
        data-ready={ready && words ? '' : undefined}
      >
        <header className="nef-bar">
          <a href="#top">
            <Logo />
          </a>
          <form
            role="search"
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              find(event.currentTarget.elements.namedItem('who') as HTMLInputElement);
            }}
          >
            <input
              type="search"
              name="who"
              list="nef-who"
              aria-label={nefton.search.label}
              placeholder={nefton.search.label}
              onChange={({ currentTarget }) => currentTarget.setCustomValidity('')}
            />
            <datalist id="nef-who">
              {cast.flatMap((key) => {
                const { name, maker } = nefton.who[key];
                return [<option key={name} value={name} />, <option key={maker} value={maker} />];
              })}
            </datalist>
          </form>
          <nav aria-label={nefton.navLabel}>
            {nefton.nav.slice(0, 4).map(({ label, to }) => (
              <a key={to} href={`#${to}`}>
                {label}
              </a>
            ))}
          </nav>
          <Wallet on={wallet} onPress={turnWallet} />
        </header>

        <main>
          <Hero moving={moving} onStands={stand} onOpen={setOpen} />
          <Shelf open={open} onOpen={setOpen} onSpend={spend} />
          <Mixer moving={moving} face={face} onFace={setFace} onSpend={spend} />
          <Auction onSpend={spend} />
          <Chain />
          <Eyes moving={moving} />
          <End face={face} wallet={wallet} onWallet={turnWallet} />
        </main>

        <footer className="nef-foot">
          <nav aria-label={nefton.footLabel}>
            {nefton.nav.map(({ label, to }) => (
              <a key={to} href={`#${to}`}>
                {label}
              </a>
            ))}
          </nav>
          <p>
            <Link to="/exploration">{nefton.foot.credit}</Link>
            {nefton.foot.note}
          </p>
          <div className="nef-name" data-enter="name">
            <Logo />
          </div>
        </footer>
      </div>
    </div>
  );
}
