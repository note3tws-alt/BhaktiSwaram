import { Link } from 'react-router-dom';
import { Play } from 'lucide-react';
import type { Playlist } from '../../types/catalog';
import { deityThumb, getDeity, isPlayable, playlistSongs } from '../../services/catalog';
import { usePlayer } from '../../context/PlayerContext';
import { useLocale } from '../../context/LocaleContext';

export function PlaylistCard({ playlist, className = '' }: { playlist: Playlist; className?: string }) {
  const player = usePlayer();
  const deity = getDeity(playlist.theme);
  const songs = playlistSongs(playlist);
  const L = useLocale();
  const ml = L.locale === 'ml';
  const title = L.playlistTitle(playlist);
  return (
    <article className={`group relative w-44 md:w-52 ${className}`}>
      <Link to={`/playlists/${playlist.slug}`} className="block">
        <div className="relative aspect-square overflow-hidden rounded-2xl shadow-card ring-1 ring-gold/20 transition duration-300 group-hover:-translate-y-1 group-hover:shadow-lift">
          <img src={deityThumb(deity)} alt={`${deity?.name ?? ''} painting`} width={300} height={400} loading="lazy" decoding="async" className="size-full object-cover object-top transition duration-700 group-hover:scale-110" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-maroon-night/20 to-maroon-night/95" />
          <div className="absolute inset-x-0 bottom-0 p-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-light">{playlist.kind === 'collection' ? L.t('nav.collections') : L.t('nav.playlists')}</p>
            <h3 className={`font-bold text-white ${ml ? 'ml text-lg leading-snug' : 'font-display text-2xl leading-[1.05]'}`}>{title}</h3>
            {!ml && playlist.titleMl && <p className="ml mt-0.5 text-xs text-gold-pale/80">{playlist.titleMl}</p>}
          </div>
        </div>
      </Link>
      <button
        onClick={() => player.playQueue(songs)}
        aria-label={`Play ${playlist.title}`}
        hidden={!songs.some(isPlayable)}
        className="absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-gradient-to-b from-gold-light to-gold text-maroon-night opacity-0 shadow-lift transition group-hover:opacity-100 focus-visible:opacity-100 max-md:opacity-100"
      >
        <Play size={18} fill="currentColor" className="ml-0.5" />
      </button>
      <p className="mt-2.5 line-clamp-2 text-sm text-muted">{L.playlistDescription(playlist)}</p>
      <p className="mt-0.5 text-xs text-muted/80">{L.t('unit.songs', { n: songs.length })}</p>
    </article>
  );
}
