import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useLocale } from '../../context/LocaleContext';

export function Breadcrumbs({ items, tone = 'light' }: { items: { to?: string; label: string }[]; tone?: 'light' | 'dark' }) {
  return (
    <nav aria-label="Breadcrumb" className={`text-xs ${tone === 'dark' ? 'text-white/60' : 'text-muted'}`}>
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1">
            {i > 0 && <ChevronRight size={12} aria-hidden />}
            {it.to ? <Link to={it.to} className="hover:underline">{it.label}</Link> : <span aria-current="page">{it.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHeader({ eyebrow, title, subtitle, children }: { eyebrow?: string; title: string; subtitle?: string; children?: ReactNode }) {
  const ml = useLocale().locale === 'ml';
  return (
    <header className="pb-8 pt-8 md:pb-10 md:pt-12">
      {eyebrow && <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-gold">{eyebrow}</p>}
      <h1 className={`font-bold leading-tight text-maroon-deep ${ml ? 'ml text-3xl md:text-5xl' : 'font-display text-4xl md:text-6xl'}`}>{title}</h1>
      {subtitle && <p className={`mt-3 max-w-2xl text-muted md:text-lg ${ml ? 'ml' : ''}`}>{subtitle}</p>}
      <div className="temple-divider mt-6 max-w-xs" aria-hidden><span>✦</span></div>
      {children}
    </header>
  );
}
