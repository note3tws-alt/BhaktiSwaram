import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronUp, ListMusic, RotateCcw, SkipForward, TvMinimalPlay, Maximize2 } from 'lucide-react';
import { usePlayer, usePlayerTime } from '../../context/PlayerContext';
import { artistNames, smallCoverFor, getDeity, deityThumb } from '../../services/catalog';
import { Artwork } from '../ui/Artwork';
import { FavouriteButton } from '../music/FavouriteButton';
import { PlayPauseButton, TransportControls } from './Controls';
import { SeekBar } from './SeekBar';
import { VolumeControl } from './VolumeControl';
import { SleepTimer } from './SleepTimer';
import { useLocale } from '../../context/LocaleContext';

function MobileProgress() {
  const { currentTime, duration } = usePlayerTime();
  const { current } = usePlayer();
  const total = duration || current?.durationSec || 1;
  return (
    <div className="absolute inset-x-2 top-0 h-[2px] overflow-hidden rounded-full bg-white/15">
      <div className="h-full bg-gold-light transition-[width] duration-500 ease-linear" style={{ width: `${Math.min(100, (currentTime / total) * 100)}%` }} />
    </div>
  );
}

export function PlayerBar() {
  const p = usePlayer();
  const song = p.current;
  const L = useLocale();

  useEffect(() => {
    document.documentElement.classList.toggle('has-player', !!song);
  }, [song]);

  if (!song) return null;
  const deity = getDeity(song.deity);
  const isYT = p.source === 'youtube';
  const title = L.songTitle(song);

  return (
    <div
      className="fixed inset-x-0 z-50 border-t border-gold/25 bg-gradient-to-r from-maroon-night via-[#3a0b14] to-maroon-night text-white shadow-[0_-10px_30px_-12px_rgb(0_0_0/0.5)]"
      style={{ bottom: 'var(--mobile-nav-h)' }}
      role="region"
      aria-label="Music player"
    >
      {/* ---------- mobile mini player ---------- */}
      <div className="relative flex h-16 items-center gap-3 px-3 md:hidden">
        <MobileProgress />
        <button onClick={() => p.setNowPlayingOpen(true)} className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-label="Open now playing">
          <Artwork src={smallCoverFor(song)} alt="" fallback={deityThumb(deity)} className="size-11 rounded-lg" size={88} />
          <span className="min-w-0">
            <span className="flex items-center gap-1.5">
              <span className="truncate text-sm font-semibold">{title}</span>
            </span>
            <span className="block truncate text-xs text-white/60">
              {p.status === 'error' ? <span className="text-[#ffb4a8]">{L.t('player.couldntPlay')}</span>
                : p.status === 'loading' ? <span className="text-gold-light">{L.t('empty.loading')}</span> : artistNames(song)}
            </span>
          </span>
        </button>
        {p.status === 'error' ? (
          <button onClick={p.retry} aria-label={L.t('player.retry')} className="grid size-10 place-items-center rounded-full text-white/80"><RotateCcw size={20} /></button>
        ) : (
          <PlayPauseButton size="sm" />
        )}
        <button onClick={p.next} aria-label="Next song" className="grid size-10 place-items-center rounded-full text-white/80"><SkipForward size={20} fill="currentColor" /></button>
      </div>

      {/* ---------- desktop bar ---------- */}
      <div className="mx-auto hidden h-[88px] max-w-[1600px] grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1fr)] items-center gap-6 px-5 md:grid">
        <div className="flex min-w-0 items-center gap-3.5">
          <button onClick={() => p.setNowPlayingOpen(true)} className="group relative shrink-0" aria-label="Open now playing">
            <Artwork src={smallCoverFor(song)} alt="" fallback={deityThumb(deity)} className="size-14 rounded-lg shadow-lift" size={112} />
            <span className="absolute inset-0 grid place-items-center rounded-lg bg-black/50 opacity-0 transition group-hover:opacity-100"><ChevronUp size={20} /></span>
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Link to={`/song/${song.id}`} className="truncate font-semibold hover:underline">{title}</Link>
            </div>
            <p className="truncate text-sm text-white/60">
              {p.status === 'loading' && <span className="text-gold-light">{L.t('empty.loading')} · </span>}
              {artistNames(song)}
              {deity && <> · <Link to={`/deities/${deity.slug}`} className="hover:text-white hover:underline">{L.deityShort(deity)}</Link></>}
            </p>
            {p.status === 'error' && (
              <p className="flex items-center gap-2 truncate text-xs text-[#ffb4a8]" role="alert">
                {p.error}
                <button onClick={p.retry} className="underline">{L.t('player.retry')}</button>
              </p>
            )}
          </div>
          <FavouriteButton songId={song.id} title={song.title} tone="dark" />
        </div>

        <div className="flex flex-col items-center gap-1">
          <TransportControls />
          <SeekBar />
        </div>

        <div className="flex items-center justify-end gap-1">
          {isYT && (
            <button
              onClick={() => p.setVideoHidden(!p.videoHidden)}
              aria-pressed={!p.videoHidden}
              aria-label={p.videoHidden ? 'Show video' : 'Hide video (pauses playback)'}
              title={p.videoHidden ? 'Show video' : 'Hide video – YouTube videos pause when hidden'}
              className={`grid size-9 place-items-center rounded-full hover:text-white ${p.videoHidden ? 'text-white/60' : 'text-gold-light'}`}
            >
              <TvMinimalPlay size={18} />
            </button>
          )}
          <button
            onClick={() => p.setQueueOpen(!p.queueOpen)}
            aria-label="Queue"
            aria-pressed={p.queueOpen}
            className={`grid size-9 place-items-center rounded-full hover:text-white ${p.queueOpen ? 'text-gold-light' : 'text-white/75'}`}
          >
            <ListMusic size={18} />
          </button>
          <SleepTimer />
          <VolumeControl />
          <button onClick={() => p.setNowPlayingOpen(true)} aria-label="Open full-screen player" className="grid size-9 place-items-center rounded-full text-white/75 hover:text-white">
            <Maximize2 size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}
