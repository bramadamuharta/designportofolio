import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import brushStroke from '@/assets/fasteners/brush-stroke.svg';
import { ui } from '@/content/site';
import { useI18n } from '@/lib/i18n';

type Target = { to: string; href?: never } | { href: string; to?: never };

/** Internal paths go through the router; anything else is a plain anchor. */
function Anchor({
  to,
  href,
  className,
  children,
  download,
}: Target & { className: string; children: ReactNode; download?: boolean }) {
  if (to !== undefined) {
    return (
      <Link to={to} className={className}>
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
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
    >
      {children}
      {external ? <span className="sr-only"> ({t(ui.opensInNewTab)})</span> : null}
    </a>
  );
}

/**
 * The one button shape on the site: a filled, fully round pill. Never
 * outlined. White for the secondary action, lime for the primary one — at
 * most one lime pill per screen.
 */
export function Pill({
  tone = 'white',
  size = 'md',
  arrow = false,
  className = '',
  children,
  download,
  ...target
}: Target & {
  tone?: 'white' | 'lime';
  /** `lg` is the section call to action (Figma: 24×16 padding, 15px). */
  size?: 'md' | 'lg';
  /** A trailing ↗, for links that leave the section. */
  arrow?: boolean;
  className?: string;
  children: ReactNode;
  download?: boolean;
}) {
  const toneClass = tone === 'lime' ? 'bg-accent text-accent-ink' : 'bg-ink text-ground';
  const sizeClass = size === 'lg' ? 'min-h-[3.25rem] gap-2.5 px-6 text-[0.9375rem]' : 'min-h-11 gap-2 px-5 text-[0.875rem]';
  return (
    <Anchor
      {...target}
      download={download}
      className={`inline-flex items-center rounded-full leading-none font-bold whitespace-nowrap no-underline transition-transform duration-200 ease-[cubic-bezier(.22,1,.36,1)] motion-safe:hover:-translate-y-0.5 ${sizeClass} ${toneClass} ${className}`}
    >
      {children}
      {arrow ? (
        <span aria-hidden="true" className="font-medium">
          ↗
        </span>
      ) : null}
    </Anchor>
  );
}

/**
 * Marker lettering on a lime brush stroke — Figma "CTA / Read about me
 * (brush)". The stroke is the button's whole surface, so the hit area is the
 * full 238×69 picture, not just the words.
 */
export function BrushLink({
  className = '',
  children,
  ...target
}: Target & { className?: string; children: ReactNode }) {
  return (
    <Anchor
      {...target}
      className={`group relative inline-grid h-[69px] w-[238px] rotate-2 place-items-center no-underline ${className}`}
    >
      <img
        src={brushStroke}
        width={238}
        height={69}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] motion-safe:group-hover:scale-x-[1.04]"
      />
      <span className="relative font-marker text-[1.125rem] leading-none text-accent-ink">{children}</span>
    </Anchor>
  );
}
