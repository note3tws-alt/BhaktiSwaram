import { Headphones } from 'lucide-react';
import { formatPlays, usePlayCount } from '../../services/plays';
import { useLocale } from '../../context/LocaleContext';

/** "1,234 plays" from the site's real play counter. Renders nothing while counts are unknown. */
export function PlayCount({ songId, showZero = false, icon = false, className = '' }: {
  songId: string; showZero?: boolean; icon?: boolean; className?: string;
}) {
  const n = usePlayCount(songId);
  const L = useLocale();
  if (n === undefined || (n === 0 && !showZero)) return null;
  const label = n === 0 ? L.t('plays.none') : n === 1 ? L.t('plays.one') : L.t('plays.count', { n: formatPlays(n, L.locale) });
  return (
    <span className={`tabular-nums ${className}`} title={L.t('footer.playsNote')}>
      {icon && <Headphones size={13} className="mr-1 inline -translate-y-px" aria-hidden />}
      {label}
    </span>
  );
}
