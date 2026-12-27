import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { watchEntrances } from '@/components/exploration/entrances';
import { End } from '@/components/exploration/iris/End';
import { Hero } from '@/components/exploration/iris/Hero';
import { Moons } from '@/components/exploration/iris/Moons';
import { Ring } from '@/components/exploration/iris/Ring';
import { Sofa } from '@/components/exploration/iris/Sofa';
import { Wall } from '@/components/exploration/iris/Wall';
import { iris, type Key } from '@/content/explorations/iris';
import { useDocumentTitle } from '@/lib/document-title';
import '@/components/exploration/iris/iris.css';

/**
 * Iris, the eighth Exploration design as a page of its own (/exploration/iris): a streaming
 * service whose shows are changed with a match cut. Under it everything that opens or turns is
 * a part of a camera: a lens ring, a loupe, an aperture, and the round close of an old film. A
 * design concept with a world of its own, in the units of its Figma frame (`--u` in iris.css).
 */

/** Longest wait for the typefaces and the first show before it opens, ms. */
const PATIENCE = 6000;

export function Iris() {
  const moving = !(useReducedMotion() ?? false);
  const [ready, setReady] = useState(false);
  const [list, setList] = useState<ReadonlySet<Key>>(new Set());
  const page = useRef<HTMLElement>(null);
  useDocumentTitle(iris.documentTitle);

  useEffect(() => {
    const start = () => setReady(true);
    const first = document.querySelectorAll<HTMLImageElement>('.iris-hero img[data-of="0"]');
    void Promise.all([
      document.fonts.load("1em 'Gloock'"),
      document.fonts.load("500 1em 'Instrument Sans'"),
      ...[...first].map((img) => img.decode()),
    ]).then(start, start);
    const timer = setTimeout(start, PATIENCE);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => watchEntrances(page.current!), []);

  const onList = useCallback((key: Key) => {
    setList((before) => {
      const after = new Set(before);
      if (!after.delete(key)) after.add(key);
      return after;
    });
  }, []);

  return (
    <main ref={page} className="iris-page" lang="en">
      <Hero moving={moving} ready={ready} list={list} onList={onList} />
      <Ring moving={moving} />
      <Wall moving={moving} list={list} onList={onList} />
      <Moons moving={moving} list={list} onList={onList} />
      <Sofa moving={moving} />
      <End moving={moving} />
    </main>
  );
}
