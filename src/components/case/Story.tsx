import { useRef, type CSSProperties, type ReactNode } from 'react';
import { useInView } from 'motion/react';
import type { CaseImage } from './CaseContext';
import { Phone, type PhoneScene } from './Phone';
import { CountUp } from './Verdict';

/**
 * The blocks a case study tells its own story with, set from the left (School
 * Bus Tracker, Brama 2026-12-23). The older blocks, centred and the same for
 * every case, are in Notes, Solution and the boards.
 */

/** A passage with a picture beside it (under it, on a phone). */
export function Beside({ image, children }: { image: CaseImage; children: ReactNode }) {
  return (
    <div className="grid items-center gap-[clamp(2rem,5vw,4rem)] md:grid-cols-[1fr_20rem]">
      <div className="case-prose">{children}</div>
      <img
        src={image.src}
        srcSet={image.srcSet}
        sizes={image.sizes ?? '(min-width: 48rem) 20rem, 90vw'}
        width={image.width}
        height={image.height}
        alt={image.alt}
        loading="lazy"
        decoding="async"
        className="h-auto w-full rounded-3xl bg-starlight-quiet"
      />
    </div>
  );
}

/**
 * How news travels, hand to hand, and where it stops: the last stretch, dashed
 * in sunlight, is the one the visitor has to ask across.
 */
export function Relay({
  stops,
  gap,
}: {
  stops: { name: string; text: string }[];
  /** What happens on the last stretch, where nothing arrives by itself. */
  gap: string;
}) {
  return (
    <ol className="relay">
      {stops.map((stop, i) => {
        const last = i === stops.length - 1;
        return (
          <li key={stop.name} data-asks={last || undefined}>
            {last ? <p className="relay-gap">{gap}</p> : null}
            <div className="flow-box relay-stop" data-tone={last ? 'warm' : undefined}>
              <h3 className="font-tall text-[1.375rem] leading-[1.1] font-bold">{stop.name}</h3>
              <p className="mt-1.5 text-[1rem] leading-snug text-starlight">{stop.text}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** How the research was done: each way of finding out, on glass, with why it was used. */
export function Methods({
  title,
  methods,
}: {
  title: string;
  methods: readonly { name: string; text: string; why: string }[];
}) {
  return (
    <div>
      <h3 className="font-tall text-[1.375rem] leading-tight text-sunlight">{title}</h3>
      <ul className={`mt-5 grid gap-5 ${methods.length > 1 ? 'lg:grid-cols-3' : ''}`}>
        {methods.map((method) => (
          <li key={method.name} className="glass-tile px-6 py-6">
            <h4 className="font-tall text-[1.625rem] leading-[1.1] font-bold">{method.name}</h4>
            <p className="mt-3 text-[1rem] leading-relaxed">{method.text}</p>
            <p className="mt-3 text-[1rem] leading-relaxed text-starlight-quiet">{method.why}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Everything the research turned up, each finding under its own short name. */
export function Findings({
  title,
  findings,
}: {
  title: string;
  findings: readonly { name: string; text: string }[];
}) {
  return (
    <div>
      <h3 className="font-tall text-[1.375rem] leading-tight text-sunlight">{title}</h3>
      <dl className="mt-5 grid gap-x-[clamp(2rem,4vw,3.5rem)] gap-y-8 md:grid-cols-2">
        {findings.map((finding) => (
          <div key={finding.name}>
            <dt className="font-tall text-[1.625rem] leading-[1.1] font-bold">{finding.name}</dt>
            <dd className="mt-2 max-w-[34rem] text-[1.0625rem] leading-relaxed">{finding.text}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/**
 * What was decided and what it rests on, each read as one sentence (Brama,
 * 2026-12-23): "Given A and B," on the sky, "I decided to…" on glass.
 */
export function Decisions({
  decisions,
}: {
  decisions: readonly { given: string; decided: string }[];
}) {
  return (
    <ul className="grid gap-y-10 md:gap-y-5">
      {decisions.map((decision) => (
        <li
          key={decision.decided}
          className="grid items-center gap-x-[clamp(2rem,4vw,3.5rem)] gap-y-4 md:grid-cols-2"
        >
          <p className="text-[1.125rem] leading-relaxed">{decision.given}</p>
          <p className="glass-tile px-6 py-5 font-tall text-[1.5rem] leading-[1.2] font-bold text-pretty">
            {decision.decided}
          </p>
        </li>
      ))}
    </ul>
  );
}

/**
 * Something that got in the way while the solution was being worked out
 * (Brama, 2026-12-23): what it was, what he did about it and what that cost,
 * each named in the words of the case, and what shows it, if anything does,
 * beside or under them.
 */
export function Obstacle({
  title,
  parts,
  phone,
  aside,
  under,
}: {
  title: string;
  parts: readonly { name: string; text: string }[];
  phone?: PhoneScene;
  aside?: ReactNode;
  /** Shown under the words instead, for something as wide as the pane. */
  under?: ReactNode;
}) {
  return (
    <article
      className={`glass-pane grid items-center gap-[clamp(2rem,5vw,4rem)] ${phone ? 'md:grid-cols-[1fr_17rem] lg:grid-cols-[1fr_20rem]' : aside ? 'md:grid-cols-2' : ''}`}
    >
      <div className="md:pl-[clamp(0rem,2vw,1.5rem)]">
        <h3 className="font-tall text-[clamp(2rem,1.5rem+1.6vw,3rem)] leading-none font-bold text-balance uppercase">
          {title}
        </h3>
        <dl className={`mt-7 grid gap-x-8 gap-y-6 ${phone || aside ? '' : 'md:grid-cols-3'}`}>
          {parts.map((part) => (
            <NamedPart key={part.name} {...part} />
          ))}
        </dl>
      </div>
      {phone ? (
        <div className="mx-auto w-full max-w-[20rem]">
          <Phone {...phone} />
        </div>
      ) : (
        (under ?? aside)
      )}
    </article>
  );
}

/** A short passage under its name, as an entry of a description list. */
function NamedPart({ name, text }: { name: string; text: string }) {
  return (
    <div>
      <dt className="font-tall text-[1.375rem] leading-tight text-sunlight">{name}</dt>
      <dd className="mt-1.5 max-w-[38rem] text-[1.0625rem] leading-relaxed">{text}</dd>
    </div>
  );
}

/**
 * The ideas weighed against each other, each with the reason it was taken or
 * left (Brama, 2026-12-23): those taken end on glass, those left stay on the sky.
 */
export function Weighed({
  head,
  rows,
}: {
  head: readonly [idea: string, weight: string, why: string];
  rows: readonly { idea: string; weight: string; why: string; left?: boolean }[];
}) {
  return (
    <CaseTable
      head={head}
      rows={rows.map((row) => ({ cells: [row.idea, row.weight, row.why], quiet: row.left }))}
    />
  );
}

/** How a case ends: what stays with the designer, then the whole of it in a sentence or two. */
export function Ending({
  parts,
  conclusion,
}: {
  parts: readonly { name: string; text: string }[];
  conclusion: { name: string; text: string };
}) {
  return (
    <div className="grid gap-[clamp(3rem,5vw,4rem)]">
      <dl className="grid gap-x-[clamp(2rem,4vw,3.5rem)] gap-y-10 md:grid-cols-2">
        {parts.map((part) => (
          <NamedPart key={part.name} {...part} />
        ))}
      </dl>
      <div className="glass-pane">
        <h3 className="font-tall text-[1.375rem] leading-tight text-sunlight">{conclusion.name}</h3>
        <p className="mt-3 max-w-[62ch] font-tall text-[clamp(1.5rem,1.2rem+1.2vw,2.25rem)] leading-[1.2] text-pretty">
          {conclusion.text}
        </p>
      </div>
    </div>
  );
}

/** Two short lists, one on each side of a door: what stays in and what is let out. */
export function InAndOut({
  sides,
}: {
  sides: readonly { title: string; items: readonly string[]; lit?: boolean }[];
}) {
  return (
    <div className="grid gap-4">
      {sides.map((side) => (
        <div key={side.title} className="glass-tile px-6 py-5" data-direct={side.lit || undefined}>
          <h4 className="font-tall text-[1.375rem] leading-tight font-bold">{side.title}</h4>
          <ul className="mt-2 grid gap-1.5 text-[1rem] leading-snug">
            {side.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/**
 * A number that fell, as stars: one for each question a day, and once they are
 * on screen all but the few that are left go out.
 */
export function FadingStars({
  from,
  to,
  before,
  after,
}: {
  /** How many there were, and how many still shine. */
  from: number;
  to: number;
  before: { value: string; label: string };
  after: { value: string; label: string };
}) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  // The few that stay are scattered over the field, not left in a row.
  const staying = new Set(Array.from({ length: to }, (_, k) => (k * 17 + 5) % from));

  return (
    <div
      ref={ref}
      className="grid items-center gap-[clamp(2rem,5vw,4rem)] md:grid-cols-[1fr_auto]"
      data-seen={seen || undefined}
    >
      <div aria-hidden="true" className="fading-stars">
        {Array.from({ length: from }, (_, i) => (
          <span
            key={i}
            data-stays={staying.has(i) || undefined}
            style={{ '--i': i } as CSSProperties}
          />
        ))}
      </div>
      <dl className="flex gap-x-10 md:grid md:gap-y-8">
        {[before, after].map((side, i) => (
          <div key={side.label} className="flex flex-col-reverse justify-end">
            <dt className="mt-1 text-[1rem] text-starlight-quiet">{side.label}</dt>
            <dd
              className={`font-tall text-[clamp(4rem,3rem+4vw,6.5rem)] leading-[0.85] font-bold ${i ? 'text-sunlight' : ''}`}
            >
              {side.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Measured results in a row on the sky, counting up once they are on screen. Never estimates. */
export function Results({ results }: { results: { value: string; label: string }[] }) {
  const ref = useRef<HTMLDListElement>(null);
  const seen = useInView(ref, { once: true, margin: '-15%' });
  return (
    <dl ref={ref} className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
      {results.map((result) => (
        <div key={result.label} className="flex flex-col-reverse justify-end">
          <dt className="mt-2 max-w-[20ch] text-[1rem] leading-snug text-starlight-quiet">
            {result.label}
          </dt>
          <dd className="font-tall text-[clamp(3rem,2.4rem+2vw,4.25rem)] leading-none font-bold tabular-nums">
            <CountUp value={result.value} run={seen} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Each hand-off, how it went and how it goes now. */
export function HandOffs({
  head,
  rows,
}: {
  head: readonly [what: string, before: string, now: string];
  rows: readonly { what: string; before: string; now: string }[];
}) {
  return (
    <CaseTable head={head} rows={rows.map((row) => ({ cells: [row.what, row.before, row.now] }))} />
  );
}

type Three = readonly [string, string, string];

/** A table of three columns, the last on glass unless its row is quiet; its rows stack on a phone. */
function CaseTable({
  head,
  rows,
}: {
  head: Three;
  rows: readonly { cells: Three; quiet?: boolean }[];
}) {
  return (
    <table className="case-table">
      <thead>
        <tr>
          {head.map((h) => (
            <th key={h} scope="col">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(({ cells: [name, middle, last], quiet }) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            <td data-head={head[1]}>{middle}</td>
            <td data-head={head[2]} className={quiet ? undefined : 'glass-tile'}>
              {last}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Where something happens, place after place, each with what it is for. */
export function Places({ places }: { places: { name: string; text: string }[] }) {
  return (
    <dl className="places">
      {places.map((place) => (
        <div key={place.name}>
          <dt>{place.name}</dt>
          <dd>{place.text}</dd>
        </div>
      ))}
    </dl>
  );
}
