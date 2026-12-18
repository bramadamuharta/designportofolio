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
 * The as-is system flow on a pane of glass (Brama, 2026-12-18; it was drawn in
 * pen on a paper sheet, and before that a white FigJam chart in Framer): the
 * steps outlined like the orbits, top to bottom so it reads the same on a
 * phone, the branch split into two columns, the branch that ends early in
 * sunlight. The boxes are real text in an ordered list, so it reads in order
 * without the picture.
 */
export function FlowSheet({ title, steps }: { title: string; steps: Step[] }) {
  return (
    <figure className="glass-pane">
      <figcaption className="text-center text-[0.9375rem] text-sunlight">{title}</figcaption>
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
                    <Arrow label={step.no.label} tone="warm" />
                    <Box tone="warm">{step.no.text}</Box>
                  </div>
                </div>
              </li>
            ) : (
              <li className="flex w-full flex-col items-center">
                {i > 0 ? <Arrow /> : null}
                <Box>{step.text}</Box>
                {step.note ? (
                  <p className="mt-2 font-tall text-[1.25rem] leading-tight text-sunlight">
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

function Box({ tone = 'light', children }: { tone?: 'light' | 'warm'; children: string }) {
  return (
    <span
      data-tone={tone}
      className="flow-box block w-full max-w-[19rem] px-4 py-2 text-center text-[1rem] leading-snug"
    >
      {children}
    </span>
  );
}

function Diamond({ label }: { label: string }) {
  return (
    <span className="flow-fork grid size-16 rotate-45 place-items-center rounded-[6px]">
      <span className="-rotate-45 font-tall text-[1.25rem]">{label}</span>
    </span>
  );
}

/** A dashed arrow pointing down, with an optional label beside it. */
function Arrow({ label, tone = 'light' }: { label?: string; tone?: 'light' | 'warm' }) {
  const colour = tone === 'warm' ? 'var(--sunlight)' : 'var(--starlight)';
  return (
    <span className="flex flex-col items-center py-1.5" aria-hidden={label ? undefined : true}>
      <svg width="16" height="34" viewBox="0 0 16 34" aria-hidden="true">
        <path
          d="M8 1 L8 31"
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
          className={`mt-0.5 text-center text-[0.8125rem] leading-tight font-semibold ${tone === 'warm' ? 'text-sunlight' : 'text-starlight-quiet'}`}
        >
          {label}
        </span>
      ) : null}
    </span>
  );
}
