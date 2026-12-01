import { LoaderCircle, Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward } from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';

export function PlayPauseButton({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const p = usePlayer();
  const busy = p.status === 'loading';
  const playing = p.status === 'playing' || busy;
  const dims = { sm: 'size-10', md: 'size-11', lg: 'size-16' }[size];
  const icon = { sm: 18, md: 20, lg: 28 }[size];
  return (
    <button
      onClick={p.togglePlay}
      disabled={!p.current}
      aria-label={playing ? 'Pause' : 'Play'}
      className={`${dims} grid shrink-0 place-items-center rounded-full bg-gradient-to-b from-gold-pale to-gold-light text-maroon-night shadow-lift transition hover:scale-105 active:scale-95 disabled:opacity-40`}
    >
      {busy ? <LoaderCircle size={icon} className="animate-spin" /> : playing ? <Pause size={icon} fill="currentColor" /> : <Play size={icon} fill="currentColor" className="ml-0.5" />}
    </button>
  );
}

export function TransportControls({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const p = usePlayer();
  const icon = size === 'lg' ? 26 : 20;
  const btn = 'grid place-items-center rounded-full text-white/75 transition hover:text-white disabled:opacity-30';
  const sq = size === 'lg' ? 'size-12' : 'size-9';
  const RepeatIcon = p.repeat === 'one' ? Repeat1 : Repeat;
  return (
    <div className={`flex items-center ${size === 'lg' ? 'gap-5' : 'gap-3'}`}>
      <button onClick={p.toggleShuffle} aria-label="Shuffle" aria-pressed={p.shuffle} className={`${btn} ${sq} ${p.shuffle ? '!text-gold-light' : ''}`}>
        <Shuffle size={icon - 4} />
      </button>
      <button onClick={p.prev} disabled={!p.current} aria-label="Previous song" className={`${btn} ${sq}`}>
        <SkipBack size={icon} fill="currentColor" />
      </button>
      <PlayPauseButton size={size === 'lg' ? 'lg' : 'md'} />
      <button onClick={p.next} disabled={!p.current} aria-label="Next song" className={`${btn} ${sq}`}>
        <SkipForward size={icon} fill="currentColor" />
      </button>
      <button
        onClick={p.cycleRepeat}
        aria-label={`Repeat: ${p.repeat}`}
        aria-pressed={p.repeat !== 'off'}
        className={`${btn} ${sq} relative ${p.repeat !== 'off' ? '!text-gold-light' : ''}`}
      >
        <RepeatIcon size={icon - 4} />
        {p.repeat !== 'off' && <span className="absolute bottom-0.5 size-1 rounded-full bg-gold-light" />}
      </button>
    </div>
  );
}
