import { Arrow } from '@/components/universe/Arrow';
import { about } from '@/content/about';
import { profiles } from '@/content/site';
import { useI18n } from '@/lib/i18n';
import { Figure } from './Figure';

/**
 * The first screen: Brama at Kawah Putih, whose sky has been taken out so that
 * the universe behind the page is the sky. His name rises from behind the
 * ridge, between the stars and the bare trees. The layers are moved by the
 * stylesheet alone (`.about-hero`), on the compositor.
 */
export function Hero() {
  const { t } = useI18n();
  return (
    <section aria-labelledby="about-name" className="about-hero">
      <h1 id="about-name" className="about-name">
        <span>{about.name.split(' ')[0]}</span> <span>{about.name.split(' ')[1]}</span>
      </h1>
      <img
        className="about-crater"
        src={about.portrait.src}
        srcSet={about.portrait.srcSet}
        sizes="(width >= 64rem) 60vw, 130vw"
        width={about.portrait.width}
        height={about.portrait.height}
        alt={t(about.portrait.alt)}
        fetchPriority="high"
      />
      <div className="about-who">
        <p className="about-roles">{t(about.roles)}</p>
        <div className="about-actions">
          <a href="#contact" className="space-glass space-button about-main-action">
            {t(about.contact.cta)}
            <Arrow to="down" />
          </a>
          <a href={profiles.cv.href} download className="space-glass space-button">
            {t(profiles.cv.label)}
            <Arrow to="down" />
          </a>
        </div>
        <ul className="about-facts">
          {about.facts.map((fact) => (
            <li key={fact.value}>
              <Figure value={fact.value} className="about-fact" />{' '}
              <span className="about-fact-label">{t(fact.label)}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
