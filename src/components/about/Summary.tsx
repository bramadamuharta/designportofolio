import type { CSSProperties } from 'react';
import { about } from '@/content/about';
import { useI18n } from '@/lib/i18n';
import { Wave } from './Wave';
import { wordsOf } from './words';

/** The whole summary from the CV: its words light up as they are scrolled past. */
export function Summary() {
  const { t } = useI18n();
  const { title, paragraphs } = about.summary;
  return (
    <section aria-labelledby="about-summary" className="about-section about-split" data-planet="">
      <div className="about-side">
        <Wave id="about-summary" lines={[t(title)]} />
      </div>
      <div className="about-statement">
        {paragraphs.map((paragraph) => {
          const words = wordsOf(t(paragraph));
          return (
            <p key={paragraph.en} style={{ '--count': words.length } as CSSProperties}>
              {words.map((word, i) => (
                <span key={i}>
                  <span
                    className="about-word"
                    data-mark={word.mark}
                    style={{ '--i': i } as CSSProperties}
                  >
                    {word.mark ? (
                      <img
                        src={about.marks[word.mark]}
                        width={96}
                        height={96}
                        alt=""
                        loading="lazy"
                      />
                    ) : null}
                    {word.text}
                  </span>{' '}
                </span>
              ))}
            </p>
          );
        })}
      </div>
    </section>
  );
}
