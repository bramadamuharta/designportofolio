import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Home } from './routes/Home';
import { NotFound } from './routes/NotFound';
import { CardFlightLayer } from './components/work/CardFlight';
import { FolderOpenLayer } from './components/work/FolderOpen';
import { Placeholder } from './routes/Placeholder';
import { registerPreload } from './lib/slide';
import { loadCaseStudy, loadWorks } from './lib/pages';

// The primitives sheet is a working page for building, not for visitors, so it
// stays out of the entry chunk.
// The Playground carries the canvas and every shot; it loads on its own.
const loadPlayground = () => import('./routes/Playground');
registerPreload('/playground', loadPlayground);
const Playground = lazy(() => loadPlayground().then((m) => ({ default: m.Playground })));
const Kit = lazy(() => import('./routes/Kit').then((m) => ({ default: m.Kit })));
// Works and the case studies (with every case-file block) load on their own
// too, so the home page does not carry them; the flights fetch them on take-off.
registerPreload('/works', loadWorks);
const Works = lazy(() => loadWorks().then((m) => ({ default: m.Works })));
const CaseStudy = lazy(() => loadCaseStudy().then((m) => ({ default: m.CaseStudy })));

/**
 * The router does not scroll. A new path starts at the top; a hash scrolls to
 * its target once the page has rendered it.
 */
function ScrollManager() {
  const { pathname, hash, state } = useLocation();
  const returning = Boolean((state as { returnTo?: string } | null)?.returnTo);
  useEffect(() => {
    // Coming back from a case study by its Back link: the works list restores
    // the scroll position itself, for the flight back into the print.
    if (returning) return;
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    const id = decodeURIComponent(hash.slice(1));
    const frame = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, hash]);
  return null;
}

export function App() {
  return (
    <>
      <ScrollManager />
      <CardFlightLayer />
      <FolderOpenLayer />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/case/:slug"
          element={
            <Suspense fallback={null}>
              <CaseStudy />
            </Suspense>
          }
        />
        <Route
          path="/works"
          element={
            <Suspense fallback={null}>
              <Works />
            </Suspense>
          }
        />
        <Route
          path="/playground"
          element={
            <Suspense fallback={null}>
              <Playground />
            </Suspense>
          }
        />
        <Route path="/experience" element={<Placeholder />} />
        <Route path="/about" element={<Placeholder />} />
        <Route path="/contact" element={<Placeholder />} />
        <Route
          path="/kit"
          element={
            <Suspense fallback={null}>
              <Kit />
            </Suspense>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
