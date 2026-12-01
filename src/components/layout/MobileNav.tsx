import { NavLink } from 'react-router-dom';
import { Compass, Flower2, House, Library, ListMusic } from 'lucide-react';
import { useLocale } from '../../context/LocaleContext';
import type { StringKey } from '../../i18n/strings';

const items: { to: string; key: StringKey; icon: typeof House; end?: boolean }[] = [
  { to: '/', key: 'nav.home', icon: House, end: true },
  { to: '/deities', key: 'nav.deitiesShort', icon: Flower2 },
  { to: '/playlists', key: 'nav.collections', icon: ListMusic },
  { to: '/explore', key: 'nav.exploreShort', icon: Compass },
  { to: '/library', key: 'nav.libraryShort', icon: Library },
];

export function MobileNav() {
  const { t, locale } = useLocale();
  return (
    <nav aria-label="Primary" className="fixed inset-x-0 bottom-0 z-50 border-t border-gold/25 bg-maroon-night/95 text-white backdrop-blur-lg md:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <ul className="grid h-[58px] grid-cols-5">
        {items.map(({ to, key, icon: Icon, end }) => (
          <li key={to} className="min-w-0">
            <NavLink to={to} end={end}
              className={({ isActive }) => `relative flex h-full flex-col items-center justify-center gap-0.5 px-0.5 font-semibold transition ${locale === 'ml' ? 'ml text-[10px]' : 'text-[11px]'} ${isActive ? 'text-gold-light' : 'text-white/60'}`}>
              {({ isActive }) => (
                <>
                  {isActive && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-gradient-to-r from-saffron to-gold-light" />}
                  <Icon size={21} aria-hidden />
                  <span className="w-full truncate text-center">{t(key)}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
