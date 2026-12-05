import { memo, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, LoaderCircle, Pause, Play } from 'lucide-react';
import type { Song } from '../../types/catalog';
import { artistNames, smallCoverFor, getDeity, getLanguage, deityThumb, isPlayable } from '../../services/catalog';
import { usePlayer } from '../../context/PlayerContext';
import { useLocale } from '../../context/LocaleContext';
import { formatTime } from '../../lib/format';
import { Artwork } from '../ui/Artwork';
import { Equalizer } from '../ui/Equalizer';
import { FavouriteButton } from './FavouriteButton';
import { SongMenu } from './SongMenu';
import { PlayCount } from './PlayCount';

interface Props {
  song: Song;
  index?: number;
  context?: Song[];
  showDeity?: boolean;
  onRemove?: () => void;
  removeLabel?: string;
}

export const SongRow = memo(function SongRow({ song, index, context, showDeity = true, onRemove, removeLabel }: Props) {
  const player = usePlayer();
  const isCurrent = player.current?.id === song.id;
  const isPlaying = isCurrent && player.status === 'playing';
  const isLoading = isCurrent && player.status === 'loading';
  const unavailable = player.isUnavailable(song.id) && !(isCurrent && player.status === 'playing');
  const playable = isPlayable(song);
  const deity = getDeity(song.deity);
  const lang = getLanguage(song.language);
  const L = useLocale();
  const title = L.songTitle(song);
  const langName = L.locale === 'ml' ? lang?.nativeName : lang?.name;

  return (
    <li
      className={`group grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-sand/60 md:grid-cols-[2rem_auto_1fr_8rem_4rem_auto] md:px-3 ${isCurrent ? 'bg-sand/70' : ''}`}
    >
      <span className="hidden w-8 text-center text-sm tabular-nums text-muted md:block">
        {isPlaying ? <Equalizer className="text-maroon" /> : index != null ? index + 1 : ''}
      </span>
      <button
        onClick={() => player.playSong(song, context)}
        className="relative size-12 shrink-0 overflow-hidden rounded-lg shadow-card md:size-11"
        aria-label={!playable ? `${song.title}: ${L.t('src.badge')}` : isPlaying ? `Pause ${song.title}` : `Play ${song.title}`}
      >
        <Artwork src={smallCoverFor(song)} alt="" fallback={deityThumb(deity)} className="size-full" size={96} />
        <span className={`absolute inset-0 grid place-items-center bg-maroon-night/55 text-white transition ${isCurrent ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'}`}>
          {!playable ? <ExternalLink size={17} /> : isLoading ? <LoaderCircle size={18} className="animate-spin" /> : isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
        </span>
      </button>
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <Link to={`/song/${song.id}`} className={`truncate font-semibold hover:underline ${isCurrent ? 'text-maroon' : 'text-ink'}`}>
            {title}
          </Link>
          {!playable && <ExternalLink size={13} className="shrink-0 text-muted" aria-label={L.t('src.badge')} />}
          {unavailable && (
            <span title={L.t('song.unavailableHint')} className="shrink-0 rounded-full bg-sand px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted">
              {L.t('song.unavailable')}
            </span>
          )}
        </div>
        <p className="truncate text-sm text-muted">
          {artistNames(song)}
          {showDeity && deity && <> · <Link to={`/deities/${deity.slug}`} className="hover:text-maroon hover:underline">{L.deityShort(deity)}</Link></>}
          <span className="tabular-nums md:hidden"> · {formatTime(song.durationSec)}</span>
          <PlayCount songId={song.id} className="before:content-['_·_']" />
        </p>
      </div>
      <Link to={`/language/${song.language}`} className="hidden truncate text-sm text-muted hover:text-maroon md:block">{langName}</Link>
      <span className="hidden text-right text-sm tabular-nums text-muted md:block">{formatTime(song.durationSec)}</span>
      <div className="flex items-center">
        <FavouriteButton songId={song.id} title={title} className="hidden sm:grid" />
        <SongMenu song={song} onRemove={onRemove} removeLabel={removeLabel} />
      </div>
    </li>
  );
});

export function SongList({ songs, context, showDeity, numbered = true, onRemove, removeLabel, pageSize = 50 }: {
  songs: Song[]; context?: Song[]; showDeity?: boolean; numbered?: boolean;
  onRemove?: (song: Song) => void; removeLabel?: string;
  /** Rows shown before "Show more"; long catalogues render in pages to stay fast on phones. */
  pageSize?: number;
}) {
  const { t } = useLocale();
  const [shown, setShown] = useState(pageSize);
  useEffect(() => setShown(pageSize), [songs, pageSize]);
  const visible = songs.length > shown ? songs.slice(0, shown) : songs;
  return (
    <>
      <ol className="space-y-0.5">
        {visible.map((s, i) => (
          <SongRow
            key={s.id}
            song={s}
            index={numbered ? i : undefined}
            context={context ?? songs}
            showDeity={showDeity}
            onRemove={onRemove ? () => onRemove(s) : undefined}
            removeLabel={removeLabel}
          />
        ))}
      </ol>
      {songs.length > shown && (
        <div className="flex justify-center p-3">
          <button type="button" onClick={() => setShown((n) => n + pageSize)}
            className="rounded-full border border-sand-dark bg-ivory px-5 py-2 text-sm font-semibold text-maroon hover:bg-sand">
            {t('action.showMore', { n: songs.length - shown })}
          </button>
        </div>
      )}
    </>
  );
}
