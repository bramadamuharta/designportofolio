import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ui } from "@/content/site";
import { useI18n } from "@/lib/i18n";
import { useSlide } from "@/lib/slide";

type Target = { to: string; href?: never } | { href: string; to?: never };

export type BrushTone = "primary" | "white" | "paper";

/** Fill and lettering for each tone. */
const TONES: Record<BrushTone, { fill: string; streak: string; ink: string }> =
  {
    primary: { fill: "text-cta", streak: "#e09f00", ink: "text-cta-ink" },
    white: { fill: "text-ink", streak: "#d9dde6", ink: "text-ground" },
    paper: { fill: "text-paper", streak: "#e6dcc4", ink: "text-[#12141c]" },
  };

/**
 * The brush stroke every button on the site is painted with — the shape of
 * the "Read about me" call to action. It stretches to the button, so one
 * shape serves a short "CV" and a long "Go to Playground" alike.
 */
export function BrushShape({
  tone,
  className = "",
}: {
  tone: BrushTone;
  className?: string;
}) {
  const t = TONES[tone];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 238 69"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute inset-0 size-full ${t.fill} ${className}`}
    >
      <path
        fill="currentColor"
        d="M8 6H230l5 7-4 8 6 9-5 9 5 9-4 8 3 7H8l-5-7 4-8-6-9 5-9-5-9 4-8z"
      />
      <path
        d="M24 13H150M36 56H196M176 13H214"
        fill="none"
        stroke={t.streak}
        strokeWidth="2"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        opacity=".7"
      />
    </svg>
  );
}

/** Classes for anything shaped as a brush button (links, buttons, toggles). */
export function brushClasses(tone: BrushTone, size: "sm" | "md" | "lg" = "md") {
  const sizeClass = {
    sm: "min-h-10 px-5 text-[0.875rem]",
    md: "min-h-11 px-6 text-[0.9375rem]",
    lg: "min-h-[3.75rem] px-8 text-[1.0625rem]",
  }[size];
  return `group relative isolate inline-flex items-center justify-center gap-2 font-marker leading-none whitespace-nowrap no-underline ${sizeClass} ${TONES[tone].ink}`;
}

/** The stroke behind a brush button, with its small hover stretch. */
export function BrushFill({ tone }: { tone: BrushTone }) {
  return (
    <BrushShape
      tone={tone}
      className="-z-10 transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] motion-safe:group-hover:scale-x-[1.05] motion-safe:group-focus-visible:scale-x-[1.05]"
    />
  );
}

/** A plain anchor; an outside link opens a new tab and says so to screen readers. */
function ExternalAnchor({
  href,
  className,
  children,
  download,
}: {
  href: string;
  className: string;
  children: ReactNode;
  download?: boolean;
}) {
  const { t } = useI18n();
  const external = /^https?:\/\//.test(href);
  return (
    <a
      href={href}
      className={className}
      download={download || undefined}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
    >
      {children}
      {external ? (
        <span className="sr-only"> ({t(ui.opensInNewTab)})</span>
      ) : null}
    </a>
  );
}

/** Internal paths go through the router; anything else is a plain anchor. */
function Anchor({
  to,
  href,
  className,
  children,
  download,
}: Target & { className: string; children: ReactNode; download?: boolean }) {
  // Links along the site bar's order slide sideways (src/lib/slide.ts).
  const slide = useSlide();
  if (to !== undefined) {
    return (
      <Link to={to} className={className} onClick={slide(to)}>
        {children}
      </Link>
    );
  }
  return (
    <ExternalAnchor href={href} className={className} download={download}>
      {children}
    </ExternalAnchor>
  );
}

/**
 * The button of the site: marker lettering on a brush stroke. Lime for the
 * primary action, white for the secondary one, paper for the footer's links.
 * (Named Pill for history; it is a brush now.)
 */
export function Pill({
  tone = "white",
  size = "md",
  className = "",
  children,
  download,
  ...target
}: Target & {
  tone?: BrushTone;
  size?: "sm" | "md" | "lg";
  className?: string;
  children: ReactNode;
  download?: boolean;
}) {
  return (
    <Anchor
      {...target}
      download={download}
      className={`${brushClasses(tone, size)} ${className}`}
    >
      <BrushFill tone={tone} />
      {children}
    </Anchor>
  );
}

/**
 * The large brush call to action — Figma "CTA / Read about me (brush)", at
 * its drawn size of 238×69.
 */
export function BrushLink({
  className = "",
  children,
  ...target
}: Target & { className?: string; children: ReactNode }) {
  return (
    <Anchor
      {...target}
      className={`${brushClasses("primary", "lg")} h-[69px] min-w-[238px] rotate-2 ${className}`}
    >
      <BrushFill tone="primary" />
      {children}
    </Anchor>
  );
}
