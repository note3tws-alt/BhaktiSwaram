import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'gold' | 'outline' | 'ghost' | 'light';

const styles: Record<Variant, string> = {
  primary: 'bg-maroon text-white hover:bg-maroon-deep shadow-card',
  gold: 'bg-gradient-to-b from-gold-light to-gold text-maroon-night hover:brightness-105 shadow-card',
  outline: 'border border-maroon/25 text-maroon hover:border-maroon hover:bg-maroon/5',
  ghost: 'text-maroon hover:bg-maroon/5',
  light: 'border border-white/30 bg-white/10 text-white backdrop-blur hover:bg-white/20',
};

export function Button({ variant = 'primary', className = '', children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; children: ReactNode }) {
  return (
    <button
      {...rest}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition active:scale-[0.98] disabled:opacity-50 ${styles[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

export const buttonClass = (variant: Variant = 'primary', extra = '') =>
  `inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition active:scale-[0.98] ${styles[variant]} ${extra}`;
