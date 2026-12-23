import { about } from '@/content/about';
import { useI18n } from '@/lib/i18n';
import { Wave } from './Wave';

/** What others have signed: the awards large, the degree and the certificates under them. */
export function Credentials() {
  const { t } = useI18n();
  const { title, awards, degree, certificates } = about.credentials;
  return (
    <section
      aria-labelledby="about-credentials"
      className="about-section about-split"
      data-planet=""
    >
      <div className="about-side">
        <Wave id="about-credentials" lines={[t(title)]} />
      </div>
      <div>
        <ul className="about-awards">
          {awards.map((award) => (
            <li key={award.place.en} data-rise="">
              <p className="about-size">{t(award.place)}</p>
              <p>{t(award.what)}</p>
            </li>
          ))}
        </ul>
        <ul className="about-certificates" data-rise="">
          {[{ name: t(degree.name), by: degree.where }, ...certificates].map((one) => (
            <li key={one.name}>
              <span className="about-role">{one.name}</span>
              <span className="about-quiet">{one.by}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
