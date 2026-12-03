import { AboutLetter } from '@/components/home/AboutLetter';
import { CareerJourney } from '@/components/home/CareerJourney';
import { DesignGallery } from '@/components/home/DesignGallery';
import { HomeHero } from '@/components/home/HomeHero';
import { SelectedWorks } from '@/components/home/SelectedWorks';
import { SiteFooter } from '@/components/home/SiteFooter';
import { SiteNav } from '@/components/SiteNav';
import { ui } from '@/content/site';
import { useI18n } from '@/lib/i18n';

/**
 * The home page, in the order of the Figma frame "Portfolio — Home (Final
 * Direction)". Each section owns its vertical padding (--section-pad), so the
 * rhythm between sections is set in one token.
 */
export function Home() {
  const { t } = useI18n();

  return (
    <div id="top" className="wood">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-5 focus:py-2.5 focus:text-ground"
      >
        {t(ui.skipToContent)}
      </a>

      <SiteNav />
      <HomeHero />
      <main id="main">
        <SelectedWorks />
        <DesignGallery />
        <CareerJourney />
        <AboutLetter />
      </main>
      <SiteFooter />
    </div>
  );
}
