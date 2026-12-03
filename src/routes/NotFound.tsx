import { Hand, Paper } from '@/components/kit/Paper';
import { BrushLink } from '@/components/kit/Actions';
import { SiteNav } from '@/components/SiteNav';
import { notFoundPage } from '@/content/site';
import { useI18n } from '@/lib/i18n';
import { useDocumentTitle } from '@/lib/document-title';

/** A link that leads nowhere: a note on the board, in the visitor's language. */
export function NotFound() {
  const { t } = useI18n();
  const heading = t(notFoundPage.heading);

  useDocumentTitle(heading);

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
            {heading}
          </Hand>
          <Hand soft className="text-[1.625rem]">
            {t(notFoundPage.body)}
          </Hand>
          <BrushLink to="/" className="mt-6 -ml-3">
            {t(notFoundPage.back)}
          </BrushLink>
        </Paper>
      </main>
    </>
  );
}
