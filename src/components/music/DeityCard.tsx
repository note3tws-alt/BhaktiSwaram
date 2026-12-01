import { Link } from 'react-router-dom';
import type { Deity } from '../../types/catalog';
import { deityThumb, songsByDeity } from '../../services/catalog';
import { useLocale } from '../../context/LocaleContext';

export function DeityCard({ deity, compact }: { deity: Deity; compact?: boolean }) {
  const count = songsByDeity(deity.slug).length;
  const { locale, t } = useLocale();
  const ml = locale === 'ml';
  return (
    <Link
      to={`/deities/${deity.slug}`}
      className={`group relative block overflow-hidden rounded-2xl shadow-card ring-1 ring-gold/20 transition duration-300 hover:-translate-y-1 hover:shadow-lift ${compact ? 'w-36 md:w-40' : ''}`}
      aria-label={`${deity.name} – ${count} devotional songs`}
    >
      <div className="aspect-[4/5]">
        <img src={deityThumb(deity)} alt={`${deity.name} – traditional devotional painting`} width={300} height={400} loading="lazy" decoding="async"
          className="size-full object-cover object-top transition duration-700 group-hover:scale-110" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-3.5 md:p-4">
        <p className={`text-xs text-gold-pale/90 ${ml ? '' : 'ml'}`}>{ml ? deity.shortName : deity.nativeName}</p>
        <h3 className={`font-bold leading-tight text-white ${ml ? 'ml text-lg md:text-xl' : 'font-display text-xl md:text-2xl'}`}>{ml ? deity.nativeName : deity.shortName}</h3>
        <p className="mt-0.5 text-xs text-white/70">{t('unit.songs', { n: count })}</p>
      </div>
    </Link>
  );
}
