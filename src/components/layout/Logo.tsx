import { Link } from 'react-router-dom';

export function Logo({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  return (
    <Link to="/" className="group flex shrink-0 items-center gap-2.5 whitespace-nowrap" aria-label="BhaktiSwaram home">
      <img src="/favicon.svg" alt="" width={36} height={36} className="size-9 rounded-xl shadow-card transition group-hover:rotate-[-4deg]" />
      <span className="leading-none">
        <span className={`block font-display text-[1.4rem] font-bold sm:text-[1.6rem] tracking-tight ${tone === 'dark' ? 'text-white' : 'text-maroon-deep'}`}>
          Bhakti<span className="text-gold">Swaram</span>
        </span>
        <span className={`ml block text-[10px] tracking-wide ${tone === 'dark' ? 'text-white/60' : 'text-muted'}`}>ഭക്തിസ്വരം</span>
      </span>
    </Link>
  );
}
