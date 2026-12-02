import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import brushStroke from '@/assets/fasteners/brush-stroke.svg';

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
  const external = /^https?:\/\//.test(href);
  return (
    <a
      href={href}
      className={className}
      download={download || undefined}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
    >
      {children}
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
  className = '',
  children,
  download,
  ...target
}: Target & { tone?: 'white' | 'lime'; className?: string; children: ReactNode; download?: boolean }) {
  const toneClass = tone === 'lime' ? 'bg-accent text-accent-ink' : 'bg-ink text-ground';
  return (
    <Anchor
      {...target}
      download={download}
      className={`inline-flex min-h-11 items-center rounded-full whitespace-nowrap px-5 text-[0.875rem] leading-none font-bold no-underline transition-transform duration-200 ease-[cubic-bezier(.22,1,.36,1)] motion-safe:hover:-translate-y-0.5 ${toneClass} ${className}`}
    >
      {children}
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
