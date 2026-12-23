import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { useCountUp } from '@/lib/count-up';
import { useI18n } from '@/lib/i18n';

/** A measured number ("30%", "1,000+") that counts up once it is in view; read out as written. */
export function Figure({ value, className }: { value: string; className?: string }) {
  const { language } = useI18n();
  const reduced = useReducedMotion() ?? false;
  const holder = useRef<HTMLSpanElement>(null);
  const [seen, setSeen] = useState(false);
  const [, digits = '', after = ''] = /^([\d,]+)(.*)$/.exec(value) ?? [];
  const target = digits ? Number(digits.replaceAll(',', '')) : null;
  // Thousands are parted by a point in Indonesian.
  const written = language === 'id' ? value.replaceAll(',', '.') : value;
  const shown = useCountUp(target, seen, 1000, reduced);

  useEffect(() => {
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setSeen(true);
        watch.disconnect();
      },
      { rootMargin: '0px 0px -2% 0px' },
    );
    watch.observe(holder.current!);
    return () => watch.disconnect();
  }, []);

  return (
    <span ref={holder} className={className}>
      <span className="sr-only">{written}</span>
      <span aria-hidden="true" className="about-figure">
        {/* Holds the number's full width, so nothing moves while it counts. */}
        <span className="invisible">{written}</span>
        <span className="absolute inset-0">
          {target === null
            ? value
            : `${Math.round(shown ?? target).toLocaleString(language === 'id' ? 'id-ID' : 'en-US')}${after}`}
        </span>
      </span>
    </span>
  );
}
