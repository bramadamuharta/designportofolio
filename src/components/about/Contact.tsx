import { Arrow } from '@/components/universe/Arrow';
import { about } from '@/content/about';
import { footer, mapCredit, profiles, ui } from '@/content/site';
import { useI18n } from '@/lib/i18n';
import { Wave } from './Wave';

const outside = (href: string) => /^https?:\/\//.test(href);
const newTab = { target: '_blank', rel: 'noreferrer' };

/** The end of the way out, quiet: one line, the two ways to reach him, the rest in a bar. */
export function Contact() {
  const { t } = useI18n();
  const { title, lead, email, phone } = about.contact;
  const opens = <span className="sr-only">, {t(ui.opensInNewTab)}</span>;
  return (
    <>
      <section
        id="contact"
        aria-labelledby="about-contact"
        className="about-section about-contact about-split"
      >
        <Wave id="about-contact" lines={title.map(t)} />
        <div className="about-opening">
          <p className="about-lead" data-rise="">
            {t(lead)}
          </p>
          <div className="about-ways" data-rise="">
            <a href={email.href} className="space-glass space-button about-main-action">
              <span className="sr-only">{t(email.label)}: </span>
              {email.value}
            </a>
            <a href={phone.href} {...newTab} className="space-glass space-button">
              <span className="sr-only">{t(phone.label)}: </span>
              {phone.value}
              {opens}
            </a>
          </div>
        </div>
      </section>

      <footer className="about-end">
        <ul className="about-links">
          {[...footer.links.map((key) => profiles[key]), footer.atsCv].map((link) => {
            // A download stays on this page, wherever the file is kept.
            const leaves = !('download' in link) && outside(link.href);
            return (
              <li key={link.href}>
                <a
                  href={link.href}
                  download={'download' in link ? true : undefined}
                  {...(leaves ? newTab : undefined)}
                >
                  {t(link.label)}
                  {leaves ? opens : null}
                  <Arrow to={leaves ? 'out' : 'down'} />
                </a>
              </li>
            );
          })}
        </ul>
        <div className="about-small">
          <p>{footer.copyright}</p>
          {/* The home page's planet maps ask for this line, on the page the home links to. */}
          <p>
            {t(mapCredit.label)}{' '}
            <a href={mapCredit.source.href} {...newTab}>
              {mapCredit.source.name}
              {opens}
            </a>
            ,{' '}
            <a href={mapCredit.licence.href} target="_blank" rel="noreferrer license">
              {mapCredit.licence.name}
              {opens}
            </a>
          </p>
          <a href="#top">{t(footer.backToTop)}</a>
        </div>
      </footer>
    </>
  );
}
