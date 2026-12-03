import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { caseStudyUi } from '@/content/site';
import { useI18n } from '@/lib/i18n';
import { ease } from '@/lib/motion';
import { useCountUp } from '@/lib/count-up';

type Metric = { value: string; label: string };

/**
 * The verdict sheet — Figma "Verdict sheet" (71:1034): up to four figures
 * lettered in marker, what was learned and what comes next, and the red CASE
 * CLOSED stamp, which thumps down once the sheet is in view.
 */
export function Verdict({
  metrics = [],
  statement,
  learned,
  next,
}: {
  /** Up to four measured results. Leave out when none were measured; never estimate. */
  metrics?: Metric[];
  /** What the case delivered, handwritten, for a case without measured results. */
  statement?: string;
  learned: string;
  next?: string;
}) {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-20%' });
  const reduced = useReducedMotion() ?? false;

  return (
    <div
      ref={ref}
      className="paper relative rounded-[2px] px-[clamp(1.25rem,4vw,3rem)] pt-[clamp(1.75rem,4vw,3rem)] pb-[clamp(6rem,9vw,7rem)]"
    >
      {statement ? (
        <p className="max-w-[32ch] font-hand text-[clamp(1.875rem,1.4rem+1.6vw,2.75rem)] leading-[1.1] text-balance text-paper-ink">
          {statement}
        </p>
      ) : null}
      {metrics.length ? (
        <dl className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map((m) => (
            <div key={m.label} className="flex flex-col-reverse">
              <dt className="mt-2 max-w-[22ch] text-[0.9375rem] leading-snug font-medium text-paper-ink">
                {m.label}
              </dt>
              <dd className="font-marker text-[clamp(2.75rem,2rem+2.4vw,4rem)] leading-none text-paper-ink tabular-nums">
                <CountUp value={m.value} run={inView} />
              </dd>
            </div>
          ))}
        </dl>
      ) : null}

      <div
        className={`mt-[clamp(2.5rem,5vw,3.5rem)] grid gap-8 border-t border-paper-ink/15 pt-8 ${next ? 'md:grid-cols-2' : ''}`} /* taste-skill-ignore: rule on the verdict sheet */
      >
        <div>
          <h3 className="font-hand text-[1.75rem] leading-none text-paper-ink">
            {t(caseStudyUi.learned)}
          </h3>
          <p
            className={`mt-3 text-[1rem] leading-relaxed text-paper-ink ${next ? 'max-w-[48ch]' : 'max-w-[66ch]'}`}
          >
            {learned}
          </p>
        </div>
        {next ? (
          <div>
            <h3 className="font-hand text-[1.75rem] leading-none text-paper-ink">
              {t(caseStudyUi.whatsNext)}
            </h3>
            <p className="mt-3 max-w-[48ch] text-[1rem] leading-relaxed text-paper-ink">{next}</p>
          </div>
        ) : null}
      </div>

      <motion.p
        aria-hidden="true"
        initial={reduced ? false : { opacity: 0, scale: 1.8 }}
        animate={inView || reduced ? { opacity: 0.88, scale: 1 } : undefined}
        transition={{ delay: 0.9, duration: 0.35, ease: ease.accelerate }}
        className="absolute right-[clamp(1rem,4vw,3rem)] bottom-[clamp(1rem,2.5vw,1.75rem)] rotate-[8deg] rounded-[6px] border-[3px] border-evidence px-4 py-1 font-marker text-[clamp(1.75rem,1.4rem+1.2vw,2.5rem)] whitespace-nowrap text-evidence"
      >
        {t(caseStudyUi.caseClosed)}
      </motion.p>
    </div>
  );
}

/** "+45", "85%", "3h": counts the number up once, keeping what sits around it. */
function CountUp({ value, run }: { value: string; run: boolean }) {
  const reduced = useReducedMotion() ?? false;
  const match = /^([^\d]*)(\d+(?:\.\d+)?)(.*)$/.exec(value);
  const target = match ? Number(match[2]) : null;
  const counted = useCountUp(target, run, 1100, reduced);
  const shown = counted === null ? null : Math.round(counted);

  if (!match || shown === null) return <>{value}</>;
  return (
    <>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true">
        {match[1]}
        {shown}
        {match[3]}
      </span>
    </>
  );
}
