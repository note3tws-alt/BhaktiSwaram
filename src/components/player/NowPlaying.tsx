import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ListMusic, ListPlus, RotateCcw, Share2, TvMinimalPlay } from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';
import { useUI } from '../../context/UIContext';
import { useToast } from '../../context/ToastContext';
import { artistNames, coverFor, getDeity, getLanguage, deityThumb } from '../../services/catalog';
import { Artwork } from '../ui/Artwork';
import { DemoBadge } from '../ui/DemoBadge';
import { FavouriteButton } from '../music/FavouriteButton';
import { TransportControls } from './Controls';
import { SeekBar } from './SeekBar';
import { VolumeControl } from './VolumeControl';
import { QueueList } from './QueueList';

export function NowPlaying() {
  const p = usePlayer();
  const ui = useUI();
  const toast = useToast();
  const [showQueue, setShowQueue] = useState(false);
  const song = p.current;

  useEffect(() => {
    if (!p.nowPlayingOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && p.setNowPlayingOpen(false);
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prevOverflow; window.removeEventListener('keydown', onKey); };
  }, [p.nowPlayingOpen, p]);

  if (!p.nowPlayingOpen || !song) return null;
  const deity = getDeity(song.deity);
  const isYT = p.source === 'youtube';
  const close = () => p.setNowPlayingOpen(false);

  const share = async () => {
    const url = `${window.location.origin}/song/${song.id}`;
    try {
      if (navigator.share) await navigator.share({ title: song.title, url });
      else { await navigator.clipboard.writeText(url); toast('Link copied', 'success'); }
    } catch { /* cancelled */ }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Now playing: ${song.title}`}
      className="fixed inset-0 z-[60] overflow-y-auto text-white animate-fade-up"
      style={{ background: `radial-gradient(120% 80% at 50% 0%, ${deity?.accent ?? '#4A0D18'} 0%, #2A070E 55%, #14040a 100%)` }}
    >
      <div className="mx-auto flex min-h-full max-w-3xl flex-col px-5 pb-10" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 0.75rem)' }}>
        <header className="flex h-12 items-center justify-between">
          <button onClick={close} aria-label="Close now playing" className="grid size-10 place-items-center rounded-full hover:bg-white/10"><ChevronDown size={26} /></button>
          <div className="text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">Now playing</p>
            {deity && <Link to={`/deities/${deity.slug}`} onClick={close} className="text-sm font-semibold hover:underline">{deity.name}</Link>}
          </div>
          <button onClick={() => setShowQueue((s) => !s)} aria-pressed={showQueue} aria-label="Toggle queue" className={`grid size-10 place-items-center rounded-full hover:bg-white/10 ${showQueue ? 'text-gold-light' : ''}`}><ListMusic size={22} /></button>
        </header>

        {/* Artwork, or reserved space where the YouTube video dock is positioned */}
        <div className="mt-6 flex justify-center">
          {isYT && !p.videoHidden ? (
            <div className="w-[min(94vw,760px)] max-w-none" style={{ height: 'max(200px, calc(min(94vw, 760px) * 0.5625))' }} aria-hidden />
          ) : (
            <div className="relative w-full max-w-sm">
              <Artwork src={coverFor(song)} alt={`${song.title} artwork`} fallback={deityThumb(deity)} eager className="aspect-square w-full rounded-3xl shadow-[0_30px_60px_-20px_rgb(0_0_0/0.7)] ring-1 ring-gold/30" size={600} />
              {isYT && (
                <button onClick={() => p.setVideoHidden(false)} className="absolute inset-x-0 bottom-4 mx-auto flex w-max items-center gap-2 rounded-full bg-black/60 px-4 py-2 text-sm backdrop-blur">
                  <TvMinimalPlay size={16} /> Show video
                </button>
              )}
            </div>
          )}
        </div>

        <div className="mt-8 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="truncate font-display text-3xl font-bold md:text-4xl">{song.title}</h2>
              {song.isDemo && <DemoBadge className="bg-gold-pale/90" />}
            </div>
            <p className="mt-1 truncate text-white/65">{artistNames(song)} · {getLanguage(song.language)?.name}</p>
          </div>
          <FavouriteButton songId={song.id} title={song.title} tone="dark" size={22} className="!size-11" />
        </div>

        {p.status === 'error' && (
          <div role="alert" className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-white/10 px-4 py-3 text-sm">
            <span>{p.error}</span>
            <button onClick={p.retry} className="inline-flex items-center gap-1 font-semibold text-gold-light"><RotateCcw size={15} /> Retry</button>
          </div>
        )}

        <div className="mt-6"><SeekBar /></div>
        <div className="mt-4 flex justify-center"><TransportControls size="lg" /></div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <button onClick={() => ui.openAddToPlaylist(song.id)} className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm hover:bg-white/10"><ListPlus size={16} /> Add to playlist</button>
          <button onClick={share} className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm hover:bg-white/10"><Share2 size={16} /> Share</button>
          {isYT && (
            <button onClick={() => p.setVideoHidden(!p.videoHidden)} className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm hover:bg-white/10">
              <TvMinimalPlay size={16} /> {p.videoHidden ? 'Show video' : 'Hide video'}
            </button>
          )}
          <VolumeControl className="hidden md:flex" />
        </div>
        {isYT && <p className="mt-3 text-center text-xs text-white/45">Playing from YouTube. Hiding the video pauses playback, as required by YouTube.</p>}
        {song.isDemo && <p className="mt-3 text-center text-xs text-white/45">This is placeholder demo audio created for BhaktiSwaram, not an actual devotional recording.</p>}

        {showQueue && <div className="mt-8 rounded-2xl bg-black/20 p-3"><QueueList /></div>}
      </div>
    </div>
  );
}
