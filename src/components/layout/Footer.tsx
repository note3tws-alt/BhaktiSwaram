import { Link } from 'react-router-dom';
import { Logo } from './Logo';
import { LanguageToggle } from './Header';
import { collections, deities, languages } from '../../services/catalog';
import { useLocale } from '../../context/LocaleContext';

export function Footer() {
  const L = useLocale();
  const { t } = L;
  const ml = L.locale === 'ml';
  const link = 'transition hover:text-gold-light';
  return (
    <footer className="relative mt-24 overflow-hidden bg-maroon-night text-white/75">
      <div aria-hidden className="h-1 bg-gradient-to-r from-saffron via-gold-light to-saffron" />
      <div aria-hidden className="pointer-events-none absolute -right-32 -top-32 size-96 rounded-full bg-saffron/10 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 md:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]">
        <div>
          <Logo tone="dark" />
          <p className={`mt-4 max-w-xs text-sm leading-relaxed ${ml ? 'ml' : ''}`}>{t('footer.tagline')}</p>
          <div className="mt-5 flex items-center gap-3">
            <span className="text-xs uppercase tracking-[0.18em] text-white/45">{t('footer.languageLabel')}</span>
            <LanguageToggle tone="dark" />
          </div>
        </div>
        <div>
          <h2 className="mb-3 font-display text-lg font-bold text-gold-light">{t('footer.deities')}</h2>
          <ul className={`space-y-1.5 text-sm ${ml ? 'ml' : ''}`}>
            {deities.filter((d) => d.slug !== 'others').map((d) => <li key={d.slug}><Link to={`/deities/${d.slug}`} className={link}>{t('footer.songsOf', { deity: L.deityShort(d) })}</Link></li>)}
            <li><Link to="/deities" className={link}>{t('footer.allDeities')}</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="mb-3 font-display text-lg font-bold text-gold-light">{t('footer.collections')}</h2>
          <ul className={`space-y-1.5 text-sm ${ml ? 'ml' : ''}`}>
            {collections.map((p) => <li key={p.slug}><Link to={`/playlists/${p.slug}`} className={link}>{L.playlistTitle(p)}</Link></li>)}
          </ul>
        </div>
        <div>
          <h2 className="mb-3 font-display text-lg font-bold text-gold-light">{t('footer.site')}</h2>
          <ul className={`space-y-1.5 text-sm ${ml ? 'ml' : ''}`}>
            <li><Link to="/explore" className={link}>{t('nav.explore')}</Link></li>
            <li><Link to="/library" className={link}>{t('nav.library')}</Link></li>
            <li><Link to="/search" className={link}>{t('search.title')}</Link></li>
            <li><Link to="/about" className={link}>{t('nav.about')}</Link></li>
            {languages.slice(0, 3).map((l) => <li key={l.code}><Link to={`/language/${l.code}`} className={link}>{ml ? l.nativeName : `${l.name} devotional songs`}</Link></li>)}
          </ul>
        </div>
        <div>
          <h2 className="mb-3 font-display text-lg font-bold text-gold-light">{t('footer.legal')}</h2>
          <ul className={`space-y-1.5 text-sm ${ml ? 'ml' : ''}`}>
            <li><Link to="/copyright" className={link}>{t('footer.copyright')}</Link></li>
            <li><Link to="/copyright/report" className={link}>{t('footer.report')}</Link></li>
            <li><Link to="/artwork-credits" className={link}>{t('footer.artwork')}</Link></li>
            <li><Link to="/privacy-policy" className={link}>{t('footer.privacy')}</Link></li>
            <li><Link to="/terms" className={link}>{t('footer.terms')}</Link></li>
            <li><Link to="/contact" className={link}>{t('footer.contact')}</Link></li>
            <li><Link to="/suggest-a-song" className={link}>{t('footer.suggest')}</Link></li>
          </ul>
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-white/50 md:flex-row md:justify-between md:px-6">
          <p>© {new Date().getFullYear()} BhaktiSwaram · ഭക്തിസ്വരം</p>
          <p className={`md:max-w-xl md:text-right ${ml ? 'ml' : ''}`}>{t('footer.independent')} {t('footer.rights')}</p>
        </div>
      </div>
    </footer>
  );
}
