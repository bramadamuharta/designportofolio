import { NavLink } from 'react-router-dom';
import { universe } from '@/content/site';
import { useI18n } from '@/lib/i18n';

/** The navigation at the bottom centre of the universe: one solid capsule. */
export function BottomNav({ className = '' }: { className?: string }) {
  const { t } = useI18n();
  return (
    <nav aria-label={t(universe.navLabel)} className={className}>
      <ul className="space-nav">
        {universe.nav.map((link) => (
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
