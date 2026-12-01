import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Menu, Search, X, Heart } from 'lucide-react';
import { Logo } from './Logo';
import { useUI } from '../../context/UIContext';

export const navItems = [
  { to: '/', label: 'Home', end: true },
  { to: '/deities', label: 'Gods & Deities' },
  { to: '/explore', label: 'Explore Music' },
  { to: '/playlists', label: 'Playlists' },
  { to: '/about', label: 'About' },
];

export function Header() {
  const { openSearch } = useUI();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !(e.target as HTMLElement).closest('input, textarea'))) {
        e.preventDefault();
        openSearch();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openSearch]);

  return (
    <header className={`sticky top-0 z-40 transition-all ${scrolled ? 'border-b border-sand-dark/70 bg-cream/85 shadow-[0_6px_20px_-14px_rgb(59_36_24/0.35)] backdrop-blur-xl' : 'bg-cream/60 backdrop-blur'}`}
      style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-maroon focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:h-[72px] md:px-6">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {navItems.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end}
              className={({ isActive }) => `rounded-full px-4 py-2 text-sm font-semibold transition ${isActive ? 'bg-maroon text-white' : 'text-brown hover:bg-sand hover:text-maroon'}`}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-1.5">
          <button onClick={openSearch}
            className="hidden items-center gap-2 rounded-full border border-sand-dark bg-ivory px-4 py-2 text-sm text-muted shadow-sm transition hover:border-gold md:flex"
            aria-label="Search songs, deities, singers">
            <Search size={16} /> <span className="pr-6">Search songs, deities…</span>
            <kbd className="rounded border border-sand-dark px-1.5 text-[10px] font-semibold">/</kbd>
          </button>
          <button onClick={openSearch} className="grid size-10 place-items-center rounded-full text-brown hover:bg-sand md:hidden" aria-label="Search"><Search size={21} /></button>
          <NavLink to="/library" className={({ isActive }) => `hidden size-10 place-items-center rounded-full hover:bg-sand md:grid ${isActive ? 'text-maroon' : 'text-brown'}`} aria-label="Your library"><Heart size={20} /></NavLink>
          <button onClick={() => setMenuOpen((o) => !o)} className="grid size-10 place-items-center rounded-full text-brown hover:bg-sand lg:hidden" aria-label="Menu" aria-expanded={menuOpen} aria-controls="mobile-menu">
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav id="mobile-menu" aria-label="Mobile" className="animate-fade-up border-t border-sand-dark bg-ivory px-4 pb-5 pt-3 shadow-lift lg:hidden">
          {[...navItems, { to: '/library', label: 'Your Library' }].map((n) => (
            <NavLink key={n.to} to={n.to} end={'end' in n ? n.end : undefined}
              className={({ isActive }) => `block rounded-xl px-4 py-3 font-display text-xl font-bold ${isActive ? 'bg-sand text-maroon' : 'text-brown'}`}>
              {n.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
