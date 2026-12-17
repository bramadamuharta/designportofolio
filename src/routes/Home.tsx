import { DeckHero } from '@/components/deck/DeckHero';
import { DesignGallery } from '@/components/home/DesignGallery';
import { SiteFooter } from '@/components/home/SiteFooter';
import { SiteNav } from '@/components/SiteNav';
import { ui } from '@/content/site';
import { useI18n } from '@/lib/i18n';

/**
 * The home page: the deck on the first screen (works, the career journey,
 * moments, about and contact, each a card that opens into a sheet), then the
 * design gallery's endless bands, then the footer.
 */
export function Home() {
  const { t } = useI18n();

  return (
    <div id="top">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-5 focus:py-2.5 focus:text-ground"
      >
        {t(ui.skipToContent)}
      </a>

      <SiteNav />
      <main id="main">
        <DeckHero />
        <DesignGallery />
      </main>
      <SiteFooter />
    </div>
  );
}
