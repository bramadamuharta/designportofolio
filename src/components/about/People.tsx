import type { CSSProperties } from 'react';
import { about } from '@/content/about';
import { useI18n } from '@/lib/i18n';
import { Wave } from './Wave';

/** The teams and communities: the photographs come up over one another into a stack. */
export function People() {
  const { t } = useI18n();
  const { title, lead, photos } = about.people;
  return (
    <section aria-labelledby="about-people" className="about-section" data-planet="">
      <div className="about-split">
        <Wave id="about-people" lines={[t(title)]} />
        <p className="about-lead" data-rise="">
          {t(lead)}
        </p>
      </div>
      <div className="about-moments">
        {photos.map((photo, i) => (
          <figure
            key={photo.src}
            className="about-moment"
            data-last={i === photos.length - 1 || undefined}
            style={{ '--i': i } as CSSProperties}
          >
            <img
              src={photo.src}
              srcSet={photo.srcSet}
              sizes="(width >= 64rem) 64rem, 95vw"
              width={photo.width}
              height={photo.height}
              alt={t(photo.alt)}
              loading="lazy"
              decoding="async"
            />
            <figcaption>{t(photo.caption)}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
