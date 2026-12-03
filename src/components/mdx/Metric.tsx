import { useRef } from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import { useCountUp } from '@/lib/count-up';

type MetricProps = {
  /** The figure itself, e.g. "2.4x" or "61%". Rendered verbatim. */
  value: string;
  /** What the figure measures. */
  label: string;
};

/**
 * A single number pulled out of the prose. Counts up on first view when the
 * value has a leading number and the visitor has not asked for reduced motion;
 * otherwise it simply appears, which is the whole point of the guard.
 */
export function Metric({ value, label }: MetricProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-15%' });
  const reduceMotion = useReducedMotion();

  const match = /^(\d+(?:\.\d+)?)(.*)$/.exec(value);
  const target = match ? Number(match[1]) : null;
  const suffix = match ? (match[2] ?? '') : '';
  const decimals = match?.[1]?.includes('.') ? 1 : 0;

  const shown = useCountUp(target, inView, 900, reduceMotion ?? false);

  return (
    <div ref={ref} className="my-10">
      <div className="text-5xl font-semibold tracking-tight tabular-nums sm:text-6xl">
        {target === null || shown === null ? value : shown.toFixed(decimals) + suffix}
      </div>
      <div className="mt-2 text-sm text-muted">{label}</div>
    </div>
  );
}
