import { Fragment } from 'react';

type Step =
  | { text: string; note?: string }
  | {
      /** A fork: the trip carries on with `yes`; `no` ends on its own box. */
      decision: string;
      yes: { label: string; text: string };
      no: { label: string; text: string };
    };

/**
 * The as-is system flow redrawn on a sheet of paper. The Framer original was a
 * white FigJam-style chart with blue pills, which jarred on the dark ground;
 * here the steps are drawn in pen on the case sheet, top to bottom so it reads
 * the same on a phone, and the branch splits into two columns. The boxes are
 * real text in an ordered list, so it reads in order without the picture.
 */
export function FlowSheet({ title, steps }: { title: string; steps: Step[] }) {
  return (
    <figure className="paper -rotate-[0.6deg] rounded-[2px] px-[clamp(1rem,3vw,2rem)] py-[clamp(1.5rem,3vw,2rem)]">
      <figcaption className="text-small font-semibold text-evidence">{title}</figcaption>
      <ol className="mt-5 flex flex-col items-center">
        {steps.map((step, i) => (
          <Fragment key={i}>
            {'decision' in step ? (
              <li className="flex w-full flex-col items-center">
                {i > 0 ? <Arrow /> : null}
                <Diamond label={step.decision} />
                <div className="grid w-full grid-cols-2 gap-3 sm:gap-6">
                  <div className="flex flex-col items-center">
                    <Arrow label={step.yes.label} />
                    <Box>{step.yes.text}</Box>
                  </div>
                  <div className="flex flex-col items-center">
                    <Arrow label={step.no.label} tone="red" />
                    <Box tone="red">{step.no.text}</Box>
                  </div>
                </div>
              </li>
            ) : (
              <li className="flex w-full flex-col items-center">
                {i > 0 ? <Arrow /> : null}
                <Box>{step.text}</Box>
                {step.note ? (
                  <p className="mt-2 -rotate-2 font-hand text-[1.125rem] leading-tight text-evidence">
                    ↺ {step.note}
                  </p>
                ) : null}
              </li>
            )}
          </Fragment>
        ))}
      </ol>
    </figure>
  );
}

function Box({ tone = 'ink', children }: { tone?: 'ink' | 'red'; children: string }) {
  return (
    <span
      className={`block w-full max-w-[19rem] rounded-[14px_9px_16px_11px] border-2 px-4 py-2 text-center font-hand text-[1.1875rem] leading-snug ${tone === 'red' ? 'border-evidence/70 text-evidence' : 'border-paper-ink/70 text-paper-ink'}`} /* taste-skill-ignore: pen-drawn box on the case sheet */
    >
      {children}
    </span>
  );
}

function Diamond({ label }: { label: string }) {
  return (
    <span className="grid size-16 rotate-45 place-items-center rounded-[6px] border-2 border-paper-ink/70 bg-[#ffd75e]">
      <span className="-rotate-45 font-hand text-[1.125rem] text-paper-ink">{label}</span>
    </span>
  );
}

/** A dashed pen arrow pointing down, with an optional label beside it. */
function Arrow({ label, tone = 'ink' }: { label?: string; tone?: 'ink' | 'red' }) {
  const colour = tone === 'red' ? 'var(--evidence)' : 'var(--paper-ink)';
  return (
    <span className="flex flex-col items-center py-1.5" aria-hidden={label ? undefined : true}>
      <svg width="16" height="34" viewBox="0 0 16 34" aria-hidden="true">
        <path
          d="M8 1 C 9 12, 7 20, 8 31"
          fill="none"
          stroke={colour}
          strokeWidth="1.8"
          strokeDasharray="4 4"
          strokeLinecap="round"
          opacity="0.75"
        />
        <path
          d="M3 25 L8 32 L13 25"
          fill="none"
          stroke={colour}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.75"
        />
      </svg>
      {label ? (
        <span
          className={`mt-0.5 text-center text-[0.8125rem] leading-tight font-semibold ${tone === 'red' ? 'text-evidence' : 'text-paper-ink-soft'}`}
        >
          {label}
        </span>
      ) : null}
    </span>
  );
}
