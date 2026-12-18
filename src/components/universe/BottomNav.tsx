import type { CSSProperties } from 'react';
import { NavLink } from 'react-router-dom';
import { nav, universe } from '@/content/site';
import { useI18n } from '@/lib/i18n';

/** The navigation at the bottom centre of the universe: one capsule of glass. */
export function BottomNav({
  className = '',
  style,
}: {
  className?: string;
  style?: CSSProperties;
}) {
  const { t } = useI18n();
  return (
    <nav aria-label={t(universe.navLabel)} className={className} style={style}>
      <ul className="space-glass space-nav">
        {[{ to: '/', label: nav.home }, ...nav.links].map((link) => (
          <li key={link.to}>
            <NavLink to={link.to} end={link.to === '/'}>
              {t(link.label)}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
