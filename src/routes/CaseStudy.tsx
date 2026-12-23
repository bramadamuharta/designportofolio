import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type React from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { canFlyBack, flyBackFromCase, landOnCase } from '@/components/work/CardFlight';
import { useReducedMotion } from 'motion/react';
import { caseStudyUi } from '@/content/site';
import { useI18n } from '@/lib/i18n';
import { caseStudies, getCaseStudy, loadCaseStudyBody } from '@/content';
import { Arrow } from '@/components/universe/Arrow';
import { BottomNav } from '@/components/universe/BottomNav';
import { SpaceBackdrop } from '@/components/works/SpaceBackdrop';
import { OUTWARD_RIGHT } from '@/components/works/route';
import { CaseArrivalContext, CaseContext } from '@/components/case/CaseContext';
import { FlightPath } from '@/components/case/FlightPath';
import { NotFound } from './NotFound';
import { useDocumentTitle } from '@/lib/document-title';
import { loadWorks, preload } from '@/lib/pages';
import { MDXProvider } from '@mdx-js/react';
import { mdxComponents } from '@/components/mdx';

/**
 * Out in the universe (Brama, 2026-12-18), like About: the Milky Way behind,
 * the planets passing as the case is read, the navbar at the bottom.
 */
function Space({ children, chapters }: { children: React.ReactNode; chapters?: boolean }) {
  return (
    <div className="works-space case-space isolate min-h-dvh font-epilogue">
      <SpaceBackdrop route={OUTWARD_RIGHT} stopsAt={chapters ? '[data-case-section]' : undefined} />
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center p-(--margin)">
        <BottomNav className="pointer-events-auto max-sm:w-full" />
      </div>
    </div>
  );
}

/**
 * One page per case: keyed by the slug, so following "Next case" mounts a
 * fresh page (new body, new index) instead of reusing the one being left,
 * which kept showing the old case.
 */
export function CaseStudy() {
  const { slug = '' } = useParams();
  return <CaseStudyPage key={slug} slug={slug} />;
}

function CaseStudyPage({ slug }: { slug: string }) {
  const entry = getCaseStudy(slug);
  const { t } = useI18n();
  const navigate = useNavigate();
  const { pathname, state } = useLocation();
  // Opened from a card on the Works page: Back goes back there.
  const fromWorks = (state as { from?: string } | null)?.from === 'works';
  const reduced = useReducedMotion() ?? false;
  const article = useRef<HTMLElement>(null);
  // Until the cover has finished arriving, everything else on the page stays
  // hidden; then it fades in (Brama, 2026-12-03). The cover reports it.
  const [arrived, setArrived] = useState(reduced);
  const onArrived = useCallback(() => setArrived(true), []);
  const hidden = arrived ? 'opacity-100' : 'opacity-0';
  const fade = 'transition-opacity duration-500 ease-out';

  // A case always opens at its cover (Next case leaves the reader at the
  // bottom of the previous one).
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Arrived from a work print: clear the dip the flight left on screen.
  useEffect(() => {
    void landOnCase();
  }, []);

  // The Back link plays the flight in reverse when this page was opened from
  // a print or a card; otherwise it is a plain link to the works list.
  const back = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!canFlyBack(pathname) || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const left = await flyBackFromCase();
    navigate(fromWorks ? `/works${left?.search ?? ''}` : '/', { state: { returnTo: pathname } });
  };

  // Lazy so a visitor downloads this case study's body and nothing else.
  const Body = useMemo(() => {
    const load = loadCaseStudyBody(slug);
    return load ? lazy(load) : null;
  }, [slug]);

  useDocumentTitle(entry ? entry.title : null);

  // Back to my works may fly into the Works page: have it ready.
  useEffect(() => preload(loadWorks), []);

  if (!entry || !Body) return <NotFound />;

  const backLink = (
    <Link to={fromWorks ? '/works' : '/#work'} onClick={back} className="space-glass space-button">
      <Arrow to="left" />
      {t(caseStudyUi.back)}
    </Link>
  );

  // Case study v2 (Figma "Works — Case study detail", 71:941): the body draws
  // its own cover (<CaseFile>) and chapters (<CaseSection>); this page adds the
  // sticky case index and the next case.
  if (entry.subject) {
    // Only finished case files (v2) are offered as the next case.
    const files = caseStudies.filter((c) => c.subject);
    const here = files.findIndex((c) => c.slug === entry.slug);
    const next = files.length > 1 ? files[(here + 1) % files.length] : undefined;

    return (
      <Space chapters>
        <main
          id="main"
          className="wrap overflow-x-clip pt-[clamp(2rem,4vw,3.5rem)] pb-[calc(var(--section-pad)+5rem)]"
        >
          <div className={`case-column ${fade} ${hidden}`}>{backLink}</div>
          <CaseContext value={entry}>
            <CaseArrivalContext value={onArrived}>
              <article
                lang="en"
                ref={article}
                className={`case-column relative mt-8 [&>*]:transition-opacity [&>*]:duration-500 [&>*]:ease-out ${arrived ? '' : '[&>*:not(header)]:opacity-0'}`}
              >
                <Suspense
                  fallback={<p className="text-starlight-quiet">{t(caseStudyUi.loading)}</p>}
                >
                  <MDXProvider components={mdxComponents}>
                    <Body />
                  </MDXProvider>
                </Suspense>
                <FlightPath root={article} />
              </article>
            </CaseArrivalContext>
          </CaseContext>

          {/* Two panes close the case: back to all cases (plays the same
              animation as the link at the top: the photograph shrinking back
              into its card) and the next case file (a plain page change). */}
          <nav
            aria-label={t(caseStudyUi.moreWorks)}
            className={`case-column mt-[clamp(5rem,9vw,9rem)] grid gap-[clamp(1rem,2vw,1.5rem)] ${fade} ${hidden} ${next ? 'md:grid-cols-2' : ''}`}
          >
            {/* Secondary: plain glass, so the next case stays the way on. */}
            <Link
              to={fromWorks ? '/works' : '/#work'}
              onClick={back}
              className="case-ending group text-center"
            >
              <span className="block text-[0.9375rem] text-starlight-quiet">
                {t(caseStudyUi.allWorks)}
              </span>
              <span className="mt-2 flex items-center justify-center gap-3 font-tall text-[clamp(2rem,1.4rem+2vw,3.25rem)] leading-tight uppercase">
                <span className="inline-flex transition-transform duration-300 group-hover:-translate-x-2">
                  <Arrow to="left" />
                </span>
                {t(caseStudyUi.allWorksTitle)}
              </span>
            </Link>
            {next ? (
              <Link
                to={`/case/${next.slug}`}
                // Keep where the reader came from, so Back still returns there.
                state={fromWorks ? { from: 'works' } : undefined}
                data-next=""
                className="case-ending group text-center"
              >
                <span className="block text-[0.9375rem] text-starlight-quiet">
                  {t(caseStudyUi.nextWork)}
                </span>
                <span className="mt-2 flex items-center justify-center gap-3 font-tall text-[clamp(2rem,1.4rem+2vw,3.25rem)] leading-tight text-balance uppercase">
                  {next.title}
                  <span className="inline-flex transition-transform duration-300 group-hover:translate-x-2">
                    <Arrow />
                  </span>
                </span>
              </Link>
            ) : null}
          </nav>
        </main>
      </Space>
    );
  }

  return (
    <Space>
      <main id="main" className="mx-auto max-w-2xl px-6 pt-16 pb-40 sm:px-8">
        {backLink}

        <header className="glass-pane mt-10 mb-16">
          <h1 className="font-tall text-[clamp(3rem,2rem+3vw,4.5rem)] leading-[0.9] font-light uppercase">
            {entry.title}
          </h1>
          <p className="mt-5 text-xl/relaxed text-starlight-quiet">{entry.summary}</p>

          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-starlight-quiet">{t(caseStudyUi.client)}</dt>
              <dd className="mt-1">{entry.client}</dd>
            </div>
            <div>
              <dt className="text-starlight-quiet">{t(caseStudyUi.role)}</dt>
              <dd className="mt-1">{entry.role}</dd>
            </div>
            <div>
              <dt className="text-starlight-quiet">{t(caseStudyUi.year)}</dt>
              <dd className="mt-1 tabular-nums">{entry.year}</dd>
            </div>
          </dl>
        </header>

        <article>
          <Suspense fallback={<p className="text-starlight-quiet">{t(caseStudyUi.loading)}</p>}>
            <MDXProvider components={mdxComponents}>
              <Body />
            </MDXProvider>
          </Suspense>
        </article>
      </main>
    </Space>
  );
}
