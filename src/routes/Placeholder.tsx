import { Hand, Paper } from '@/components/kit/Paper';
import { BrushLink } from '@/components/kit/Actions';
import { SiteNav } from '@/components/SiteNav';
import { mapCredit, placeholderPage, ui } from '@/content/site';
import { useI18n } from '@/lib/i18n';

/**
 * Where Works, Playground and About land until their phase is built: a note
 * on the board rather than a 404, so the navigation can ship first. On About
 * and Contact it also carries the credit for the home page's planet maps
 * (`credit`); keep that line when the real About page is built, the licence
 * asks for it and About is the one the home page links to.
 */
export function Placeholder({ credit = false }: { credit?: boolean }) {
  const { t } = useI18n();
  return (
    <>
      <SiteNav />
      <main id="main" className="wrap grid min-h-[75dvh] place-items-center py-16">
        <Paper
          ruled
          taped
          tilt={-1.5}
          rule={40}
          ruleStart={96}
          marginX={56}
          className="w-full max-w-[34rem] pt-[66px] pr-6 pb-10 pl-[76px] sm:pr-10"
        >
          <Hand as="h1" className="text-[2rem]">
            {t(placeholderPage.heading)}
          </Hand>
          <Hand soft className="text-[1.625rem]">
            {t(placeholderPage.body)}
          </Hand>
          <BrushLink to="/" className="mt-6 -ml-3">
            {t(placeholderPage.back)}
          </BrushLink>
        </Paper>
        {credit ? (
          <p className="mt-12 text-center text-small text-muted">
            {t(mapCredit.label)}{' '}
            <a href={mapCredit.source.href} target="_blank" rel="noreferrer" className="underline">
              {mapCredit.source.name}
              <span className="sr-only">, {t(ui.opensInNewTab)}</span>
            </a>
            ,{' '}
            <a
              href={mapCredit.licence.href}
              target="_blank"
              rel="noreferrer license"
              className="underline"
            >
              {mapCredit.licence.name}
              <span className="sr-only">, {t(ui.opensInNewTab)}</span>
            </a>
          </p>
        ) : null}
      </main>
    </>
  );
}
