import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Home } from './routes/Home';
import { NotFound } from './routes/NotFound';
import { CardFlightLayer } from './components/work/CardFlight';
import { Placeholder } from './routes/Placeholder';
import { registerPreload } from './lib/slide';
import { loadAbout, loadCaseStudy, loadWorks } from './lib/pages';

// The primitives sheet is a working page for building, not for visitors, so it
// stays out of the entry chunk.
// Exploration carries the globe and every shot; it loads on its own.
const loadPlayground = () => import('./routes/Playground');
registerPreload('/exploration', loadPlayground);
const Playground = lazy(() => loadPlayground().then((m) => ({ default: m.Playground })));
// The Exploration designs that are pages of their own, opened in a new tab.
const Speed = lazy(() => import('./routes/exploration/Speed').then((m) => ({ default: m.Speed })));
const Minggu = lazy(() =>
  import('./routes/exploration/Minggu').then((m) => ({ default: m.Minggu })),
);
const Afterheat = lazy(() =>
  import('./routes/exploration/Afterheat').then((m) => ({ default: m.Afterheat })),
);
const Clevero = lazy(() =>
  import('./routes/exploration/Clevero').then((m) => ({ default: m.Clevero })),
);
const Nefton = lazy(() =>
  import('./routes/exploration/Nefton').then((m) => ({ default: m.Nefton })),
);
const Lumen = lazy(() => import('./routes/exploration/Lumen').then((m) => ({ default: m.Lumen })));
const Iris = lazy(() => import('./routes/exploration/Iris').then((m) => ({ default: m.Iris })));
const Redline = lazy(() =>
  import('./routes/exploration/Redline').then((m) => ({ default: m.Redline })),
);
const Kit = lazy(() => import('./routes/Kit').then((m) => ({ default: m.Kit })));
// Works and the case studies (with every case-file block) load on their own
// too, so the home page does not carry them; the flights fetch them on take-off.
registerPreload('/works', loadWorks);
const Works = lazy(() => loadWorks().then((m) => ({ default: m.Works })));
const CaseStudy = lazy(() => loadCaseStudy().then((m) => ({ default: m.CaseStudy })));
registerPreload('/about', loadAbout);
const About = lazy(() => loadAbout().then((m) => ({ default: m.About })));

/** The page's old address, kept so that links to it still arrive (Brama, 2026-12-18). */
function ToExploration() {
  const { search, hash } = useLocation();
  return <Navigate replace to={{ pathname: '/exploration', search, hash }} />;
}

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
          path="/exploration"
          element={
            <Suspense fallback={null}>
              <Playground />
            </Suspense>
          }
        />
        <Route
          path="/exploration/speed"
          element={
            <Suspense fallback={null}>
              <Speed />
            </Suspense>
          }
        />
        <Route
          path="/exploration/minggu"
          element={
            <Suspense fallback={null}>
              <Minggu />
            </Suspense>
          }
        />
        <Route
          path="/exploration/afterheat"
          element={
            <Suspense fallback={null}>
              <Afterheat />
            </Suspense>
          }
        />
        <Route
          path="/exploration/clevero"
          element={
            <Suspense fallback={null}>
              <Clevero />
            </Suspense>
          }
        />
        <Route
          path="/exploration/lumen"
          element={
            <Suspense fallback={null}>
              <Lumen />
            </Suspense>
          }
        />
        <Route
          path="/exploration/nefton"
          element={
            <Suspense fallback={null}>
              <Nefton />
            </Suspense>
          }
        />
        <Route
          path="/exploration/redline"
          element={
            <Suspense fallback={null}>
              <Redline />
            </Suspense>
          }
        />
        <Route
          path="/exploration/iris"
          element={
            <Suspense fallback={null}>
              <Iris />
            </Suspense>
          }
        />
        <Route path="/playground" element={<ToExploration />} />
        <Route path="/experience" element={<Placeholder />} />
        <Route
          path="/about"
          element={
            <Suspense fallback={null}>
              <About />
            </Suspense>
          }
        />
        {/* The contact is the end of About now (Brama, 2026-12-18). */}
        <Route path="/contact" element={<Navigate replace to="/about#contact" />} />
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
