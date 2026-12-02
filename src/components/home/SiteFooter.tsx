import { SectionHead } from '@/components/kit/SectionHead';
import { footer, profiles, ui } from '@/content/site';
import { useI18n } from '@/lib/i18n';

/** Figma tilts for the four link cards. */
const TILTS = [1.2, -1, -0.8, 1];

/**
 * Figma "Footer": the closing line at full size and four paper cards, one per
 * place to find Brama, each with a lime arrow badge.
 */
export function SiteFooter() {
  const { t } = useI18n();

  return (
    <footer id="contact" aria-labelledby="footer-title" className="wrap scroll-mt-6 pt-(--section-pad) pb-10">
      <div className="flex flex-col gap-12 lg:flex-row lg:items-end lg:justify-between">
        <SectionHead id="footer-title" size="giant" title={t(footer.title[0])} soft={t(footer.title[1])} />

        <ul className="grid w-full max-w-[468px] grid-cols-1 gap-4 sm:grid-cols-2">
          {footer.links.map((key, i) => {
            const link = profiles[key];
            const external = /^https?:\/\//.test(link.href);
            return (
              <li key={key}>
                <a
                  href={link.href}
                  {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
                  className="tilt group flex h-[72px] items-center justify-between rounded-[6px] bg-paper pr-4 pl-5 text-[1.125rem] font-bold tracking-[-0.02em] text-[#12141c] no-underline shadow-[0_10px_10px_rgb(0_0_0/0.35),0_2px_1.5px_rgb(0_0_0/0.3)] transition-transform duration-200 ease-[cubic-bezier(.22,1,.36,1)] motion-safe:hover:-translate-y-1" /* taste-skill-ignore: paper card lifts off the ground */
                  style={{ ['--tilt' as string]: `${TILTS[i % TILTS.length]}deg` }}
                >
                  {t(link.label)}
                  {external ? <span className="sr-only"> ({t(ui.opensInNewTab)})</span> : null}
                  <span
                    aria-hidden="true"
                    className="grid size-8 place-items-center rounded-full bg-accent text-[0.9375rem] font-medium transition-transform duration-200 group-hover:rotate-45"
                  >
                    ↗
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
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
