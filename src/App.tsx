import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { CaseStudy } from './routes/CaseStudy';
import { Home } from './routes/Home';
import { NotFound } from './routes/NotFound';
import { Placeholder } from './routes/Placeholder';

// The primitives sheet is a working page for building, not for visitors, so it
// stays out of the entry chunk.
// The Playground carries the canvas and every shot; it loads on its own.
const Playground = lazy(() => import('./routes/Playground').then((m) => ({ default: m.Playground })));
const Kit = lazy(() => import('./routes/Kit').then((m) => ({ default: m.Kit })));

/**
 * The router does not scroll. A new path starts at the top; a hash scrolls to
 * its target once the page has rendered it.
 */
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    const id = decodeURIComponent(hash.slice(1));
    const frame = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, [pathname, hash]);
  return null;
}

export function App() {
  return (
    <>
      <ScrollManager />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/case/:slug" element={<CaseStudy />} />
        <Route path="/works" element={<Placeholder />} />
        <Route
          path="/playground"
          element={
            <Suspense fallback={null}>
              <Playground />
            </Suspense>
          }
        />
        <Route path="/about" element={<Placeholder />} />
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
