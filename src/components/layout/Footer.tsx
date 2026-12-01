import { Link } from 'react-router-dom';
import { Logo } from './Logo';
import { deities, languages } from '../../services/catalog';

export function Footer() {
  return (
    <footer className="mt-20 border-t border-gold/20 bg-maroon-night text-white/75">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-6">
        <div>
          <Logo tone="dark" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed">
            Your daily dose of devotion – Malayalam devotional songs, bhajans and mantras from across Kerala and India, in one peaceful place.
          </p>
        </div>
        <div>
          <h2 className="mb-3 font-display text-lg font-bold text-gold-light">Deities</h2>
          <ul className="space-y-1.5 text-sm">
            {deities.slice(0, 6).map((d) => <li key={d.slug}><Link to={`/deities/${d.slug}`} className="hover:text-white">{d.shortName} songs</Link></li>)}
            <li><Link to="/deities" className="hover:text-white">All deities</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="mb-3 font-display text-lg font-bold text-gold-light">Languages</h2>
          <ul className="space-y-1.5 text-sm">
            {languages.map((l) => <li key={l.code}><Link to={`/language/${l.code}`} className="hover:text-white">{l.name} devotional songs</Link></li>)}
          </ul>
        </div>
        <div>
          <h2 className="mb-3 font-display text-lg font-bold text-gold-light">BhaktiSwaram</h2>
          <ul className="space-y-1.5 text-sm">
            <li><Link to="/explore" className="hover:text-white">Explore music</Link></li>
            <li><Link to="/playlists" className="hover:text-white">Playlists</Link></li>
            <li><Link to="/library" className="hover:text-white">Your library</Link></li>
            <li><Link to="/about" className="hover:text-white">About & content policy</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-white/50 md:flex-row md:justify-between md:px-6">
          <p>© {new Date().getFullYear()} BhaktiSwaram. Videos are streamed from YouTube via its official embedded player; rights belong to their owners.</p>
          <p>Tracks marked “Demo” are original placeholder audio, not actual devotional recordings.</p>
        </div>
      </div>
    </footer>
  );
}
