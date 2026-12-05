import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useLocale } from '../../context/LocaleContext';

interface Props {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  to?: string;
  linkLabel?: string;
  children: ReactNode;
  className?: string;
  id?: string;
  as?: 'h2' | 'h3';
}

export function Section({ title, subtitle, eyebrow, to, linkLabel, children, className = '', id, as: H = 'h2' }: Props) {
  const { t, locale } = useLocale();
  const ml = locale === 'ml';
  return (
    <section className={`mt-12 first:mt-0 ${className}`} aria-labelledby={id}>
      <div className="mb-5 flex items-end justify-between gap-4">
        <div className="min-w-0">
          {eyebrow && <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-gold">{eyebrow}</p>}
          <H id={id} className={`font-bold leading-tight text-maroon-deep ${ml ? 'ml text-[1.45rem] md:text-[1.75rem]' : 'font-display text-[1.75rem] md:text-[2.1rem]'}`}>{title}</H>
          {subtitle && <p className={`mt-1 text-sm text-muted md:text-base ${ml ? 'ml' : ''}`}>{subtitle}</p>}
        </div>
        {to && (
          <Link to={to} className="group inline-flex shrink-0 items-center gap-0.5 text-sm font-semibold text-maroon hover:text-gold">
            {linkLabel ?? t('action.seeAll')}
            <ChevronRight size={16} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
