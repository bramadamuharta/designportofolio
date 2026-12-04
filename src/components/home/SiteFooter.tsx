import { BrushFill, brushClasses } from '@/components/kit/Actions';
import { SectionHead } from '@/components/kit/SectionHead';
import { footer, profiles, ui } from '@/content/site';
import { useI18n } from '@/lib/i18n';

/**
 * Figma "Footer": the closing line at full size with the four places to find
 * Brama beside it in a two-by-two grid — each a paper-coloured brush stroke,
 * like the site's buttons.
 */
export function SiteFooter() {
  const { t } = useI18n();

  return (
    <footer
      id="contact"
      aria-labelledby="footer-title"
      className="wrap scroll-mt-6 pt-(--section-pad) pb-10"
    >
      <div className="flex flex-col gap-12 lg:flex-row lg:items-end lg:justify-between">
        <SectionHead
          id="footer-title"
          size="giant"
          title={t(footer.title[0])}
          soft={t(footer.title[1])}
        />

        <div className="w-full max-w-[468px]">
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {footer.links.map((key) => {
              const link = profiles[key];
              const external = /^https?:\/\//.test(link.href);
              return (
                <li key={key}>
                  <a
                    href={link.href}
                    download={'download' in link ? true : undefined}
                    {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
                    className={`${brushClasses('paper', 'lg')} h-[72px] w-full justify-start! px-8 text-[1.125rem]`}
                  >
                    <BrushFill tone="paper" />
                    {t(link.label)}
                    {external ? <span className="sr-only"> ({t(ui.opensInNewTab)})</span> : null}
                  </a>
                </li>
              );
            })}
          </ul>

          <p className="mt-5 text-[0.875rem] text-muted">
            <a
              href={footer.atsCv.href}
              download
              className="underline underline-offset-4 transition-colors duration-200 hover:text-ink"
            >
              {t(footer.atsCv.label)}
            </a>
          </p>
        </div>
      </div>

      <div className="mt-24 flex items-center justify-between gap-6 text-[0.875rem] text-muted">
        <p>{footer.copyright}</p>
        <a href="#top" className="no-underline transition-colors duration-200 hover:text-ink">
          {t(footer.backToTop)}
        </a>
      </div>
    </footer>
  );
}
