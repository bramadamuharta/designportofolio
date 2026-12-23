import { useRef } from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import { caseStudyUi } from '@/content/site';
import { useI18n } from '@/lib/i18n';
import { useCountUp } from '@/lib/count-up';

type Metric = { value: string; label: string };

/**
 * The verdict, on a pane of glass (Figma "Verdict sheet", 71:1034, taken off
 * the paper, 2026-12-18): up to four figures in Big Shoulders, what was learned
 * and what comes next. The figures count up once the pane is in view.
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

  return (
    <div ref={ref} className="glass-pane text-center">
      {statement ? (
        <p className="mx-auto max-w-[40ch] font-tall text-[clamp(1.5rem,1.2rem+1vw,2.25rem)] leading-[1.1] text-balance">
          {statement}
        </p>
      ) : null}
      {metrics.length ? (
        <dl className="grid grid-cols-2 gap-x-5 gap-y-8 sm:gap-x-8 lg:grid-cols-4">
          {metrics.map((m) => (
            <div key={m.label} className="flex flex-col-reverse justify-end">
              <dt className="mx-auto mt-2 max-w-[22ch] text-[0.9375rem] leading-snug font-medium text-starlight-quiet">
                {m.label}
              </dt>
              <dd className="font-tall text-[clamp(3.25rem,2.4rem+2.6vw,4.75rem)] leading-none font-bold tabular-nums">
                <CountUp value={m.value} run={inView} />
              </dd>
            </div>
          ))}
        </dl>
      ) : null}

      <div className={`mt-[clamp(3rem,6vw,4.5rem)] grid gap-8 ${next ? 'md:grid-cols-2' : ''}`}>
        <div>
          <h3 className="font-tall text-[1.875rem] leading-none font-bold uppercase">
            {t(caseStudyUi.learned)}
          </h3>
          <p
            className={`mx-auto mt-3 text-[1rem] leading-relaxed ${next ? 'max-w-[48ch]' : 'max-w-[66ch]'}`}
          >
            {learned}
          </p>
        </div>
        {next ? (
          <div>
            <h3 className="font-tall text-[1.875rem] leading-none font-bold uppercase">
              {t(caseStudyUi.whatsNext)}
            </h3>
            <p className="mx-auto mt-3 max-w-[48ch] text-[1rem] leading-relaxed">{next}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** "+45", "85%", "3h": counts the number up once, keeping what sits around it. */
export function CountUp({ value, run }: { value: string; run: boolean }) {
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
