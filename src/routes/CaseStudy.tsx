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
import { canCloseBack, closeFromCase, landFromFolder } from '@/components/work/FolderOpen';
import { kraftBoard } from '@/components/work/CaseFolder';
import { useReducedMotion } from 'motion/react';
import { caseStudyUi } from '@/content/site';
import { useI18n } from '@/lib/i18n';
import { caseStudies, getCaseStudy, loadCaseStudyBody } from '@/content';
import { SiteNav } from '@/components/SiteNav';
import { CaseArrivalContext, CaseContext } from '@/components/case/CaseContext';
import { CaseIndex } from '@/components/case/CaseIndex';
import { NotFound } from './NotFound';
import { useDocumentTitle } from '@/lib/document-title';
import { loadWorks, preload } from '@/lib/pages';
import { MDXProvider } from '@mdx-js/react';
import { mdxComponents } from '@/components/mdx';

const kraftBar =
  'group block rounded-[10px] px-[clamp(1.25rem,3vw,2.5rem)] py-[clamp(1.5rem,2.5vw,2rem)] shadow-letter focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent';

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
  // Opened from a case file on the Works page: Back goes back there.
  const fromWorks = (state as { from?: string } | null)?.from === 'works';
  const reduced = useReducedMotion() ?? false;
  const article = useRef<HTMLElement>(null);
  // Until the cover has finished arriving, everything else on the page stays
  // hidden; then it fades in (Brama, 2026-12-03). The cover reports it.
  const [arrived, setArrived] = useState(reduced);
  const onArrived = useCallback(() => setArrived(true), []);
  const hidden = arrived ? 'opacity-100' : 'opacity-0';
  const fade = 'transition-opacity duration-500 ease-out';

  // Back to the Works page: the open folder zooms out and closes into the grid.
  const backToWorks = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!canCloseBack(pathname) || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    await closeFromCase(reduced);
    navigate('/works', { state: { returnTo: pathname } });
  };

  // A case always opens at its cover (Next case leaves the reader at the
  // bottom of the previous one).
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Arrived from a work print: clear the dip the flight left on screen.
  useEffect(() => {
    void landOnCase();
    void landFromFolder();
  }, []);

  // The Back link plays the flight in reverse when this page was opened from
  // a print; otherwise it is a plain link to the works list.
  const back = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!canFlyBack(pathname) || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    await flyBackFromCase();
    navigate('/', { state: { returnTo: pathname } });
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
    <Link
      to={fromWorks ? '/works' : '/#work'}
      onClick={fromWorks ? backToWorks : back}
      className="text-small font-semibold text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
    >
      ← {t(caseStudyUi.back)}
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
      <>
        <SiteNav />
        <main
          id="main"
          className="wrap overflow-x-clip pt-[clamp(2.5rem,5vw,5rem)] pb-(--section-pad)"
        >
          <div className={`${fade} ${hidden}`}>{backLink}</div>
          <CaseContext value={entry}>
            <CaseArrivalContext value={onArrived}>
              <article
                ref={article}
                className={`relative mt-8 [&>*]:transition-opacity [&>*]:duration-500 [&>*]:ease-out ${arrived ? '' : '[&>*:not(header)]:opacity-0'}`}
              >
                <Suspense fallback={<p className="text-muted">{t(caseStudyUi.loading)}</p>}>
                  <MDXProvider components={mdxComponents}>
                    <Body />
                  </MDXProvider>
                </Suspense>
                <CaseIndex root={article} />
              </article>
            </CaseArrivalContext>
          </CaseContext>

          {/* Two kraft bars close the case: back to all cases (plays the same
              animation as the link at the top: the folder closing back into
              its place on the Works page, or the print flying home) and the
              next case file (a plain page change). */}
          <nav
            aria-label={t(caseStudyUi.moreCases)}
            className={`mt-[clamp(5rem,9vw,9rem)] grid gap-[clamp(1rem,2vw,1.5rem)] ${fade} ${hidden} ${next ? 'md:grid-cols-2' : ''}`}
          >
            {/* Secondary: the same kraft, outlined instead of filled, so the
                next case stays the primary way on. */}
            <Link
              to={fromWorks ? '/works' : '/#work'}
              onClick={fromWorks ? backToWorks : back}
              className="group block rounded-[10px] border-2 border-kraft px-[clamp(1.25rem,3vw,2.5rem)] py-[clamp(1.5rem,2.5vw,2rem)] text-kraft transition-colors duration-200 hover:bg-kraft/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              <span className="block text-small font-semibold">{t(caseStudyUi.allCases)}</span>
              <span className="mt-1 block font-hand text-[clamp(2rem,1.4rem+2vw,3.25rem)] leading-tight">
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-300 group-hover:-translate-x-2"
                >
                  ←
                </span>{' '}
                {t(caseStudyUi.allCasesTitle)}
              </span>
            </Link>
            {next ? (
              <Link
                to={`/case/${next.slug}`}
                // Keep where the reader came from, so Back still returns there.
                state={fromWorks ? { from: 'works' } : undefined}
                className={`${kraftBar} md:text-right`}
                style={{ backgroundImage: kraftBoard }}
              >
                <span className="block text-small font-semibold text-kraft-ink">
                  {t(caseStudyUi.nextCase)}
                </span>
                <span className="mt-1 block font-hand text-[clamp(2rem,1.4rem+2vw,3.25rem)] leading-tight text-balance text-paper-ink">
                  {next.title}{' '}
                  <span
                    aria-hidden="true"
                    className="inline-block transition-transform duration-300 group-hover:translate-x-2"
                  >
                    →
                  </span>
                </span>
              </Link>
            ) : null}
          </nav>
        </main>
      </>
    );
  }

  return (
    <>
      <SiteNav />
      <main id="main" className="mx-auto max-w-2xl px-6 py-16 sm:px-8">
        {backLink}

        <header className="mt-10 mb-16">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{entry.title}</h1>
          <p className="mt-5 text-xl/relaxed text-muted">{entry.summary}</p>

          <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-5 bg-surface p-6 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-muted">{t(caseStudyUi.client)}</dt>
              <dd className="mt-1">{entry.client}</dd>
            </div>
            <div>
              <dt className="text-muted">{t(caseStudyUi.role)}</dt>
              <dd className="mt-1">{entry.role}</dd>
            </div>
            <div>
              <dt className="text-muted">{t(caseStudyUi.year)}</dt>
              <dd className="mt-1 tabular-nums">{entry.year}</dd>
            </div>
          </dl>
        </header>

        <article>
          <Suspense fallback={<p className="text-muted">{t(caseStudyUi.loading)}</p>}>
            <MDXProvider components={mdxComponents}>
              <Body />
            </MDXProvider>
          </Suspense>
        </article>
      </main>
    </>
  );
}
