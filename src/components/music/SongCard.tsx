import { Link } from 'react-router-dom';
import { ExternalLink, LoaderCircle, Pause, Play } from 'lucide-react';
import type { Song } from '../../types/catalog';
import { artistNames, coverFor, getDeity, getLanguage, deityThumb, isPlayable } from '../../services/catalog';
import { usePlayer } from '../../context/PlayerContext';
import { useLocale } from '../../context/LocaleContext';
import { formatTime } from '../../lib/format';
import { Artwork } from '../ui/Artwork';

export function SongCard({ song, context, size = 'md' }: { song: Song; context?: Song[]; size?: 'md' | 'lg' }) {
  const player = usePlayer();
  const isCurrent = player.current?.id === song.id;
  const playing = isCurrent && player.status === 'playing';
  const loading = isCurrent && player.status === 'loading';
  const deity = getDeity(song.deity);
  const L = useLocale();
  const lang = getLanguage(song.language);
  return (
    <article className={`group relative ${size === 'lg' ? 'w-48 md:w-56' : 'w-40 md:w-48'}`}>
      <div className="relative aspect-square overflow-hidden rounded-2xl shadow-card transition duration-300 group-hover:-translate-y-1 group-hover:shadow-lift">
        <Artwork src={coverFor(song)} alt={`${song.title} – ${deity?.name ?? ''} devotional song artwork`} fallback={deityThumb(deity)} className="size-full transition duration-500 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-maroon-night/70 via-transparent to-transparent" />
        <span className="absolute bottom-2.5 left-3 text-xs font-medium text-white/90 tabular-nums">{formatTime(song.durationSec)}</span>
        <button
          onClick={() => player.playSong(song, context)}
          aria-label={!isPlayable(song) ? `${song.title}: ${L.t('src.badge')}` : playing ? `Pause ${song.title}` : `Play ${song.title}`}
          className={`absolute bottom-2.5 right-2.5 grid size-11 place-items-center rounded-full bg-gradient-to-b from-gold-light to-gold text-maroon-night shadow-lift transition duration-300 hover:scale-105 ${
            isCurrent ? 'opacity-100' : 'translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100 max-md:translate-y-0 max-md:opacity-100'
          }`}
        >
          {!isPlayable(song) ? <ExternalLink size={19} /> : loading ? <LoaderCircle size={20} className="animate-spin" /> : playing ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-0.5" />}
        </button>
      </div>
      <h3 className="mt-3 truncate font-semibold text-ink">
        <Link to={`/song/${song.id}`} className="hover:text-maroon">{L.songTitle(song)}</Link>
      </h3>
      <p className="truncate text-sm text-muted">{artistNames(song)}</p>
      <p className="truncate text-xs text-muted/80">{L.deityShort(deity)} · {L.locale === 'ml' ? lang?.nativeName : lang?.name}</p>
    </article>
  );
}
