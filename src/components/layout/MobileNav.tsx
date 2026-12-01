import { NavLink } from 'react-router-dom';
import { Compass, Flower2, House, Library, ListMusic } from 'lucide-react';

const items = [
  { to: '/', label: 'Home', icon: House, end: true },
  { to: '/deities', label: 'Deities', icon: Flower2 },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/playlists', label: 'Playlists', icon: ListMusic },
  { to: '/library', label: 'Library', icon: Library },
];

export function MobileNav() {
  return (
    <nav aria-label="Primary" className="fixed inset-x-0 bottom-0 z-50 border-t border-gold/20 bg-maroon-night text-white md:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <ul className="grid h-[58px] grid-cols-5">
        {items.map(({ to, label, icon: Icon, end }) => (
          <li key={to}>
            <NavLink to={to} end={end}
              className={({ isActive }) => `flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition ${isActive ? 'text-gold-light' : 'text-white/60'}`}>
              <Icon size={21} aria-hidden />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
