import { Pause, Play, Shuffle } from 'lucide-react';
import type { Song } from '../../types/catalog';
import { isPlayable } from '../../services/catalog';
import { usePlayer } from '../../context/PlayerContext';
import { useLocale } from '../../context/LocaleContext';

/** "Play all" + "Shuffle" controls for any collection of songs. */
export function PlayAllBar({ songs, label, tone = 'light' }: { songs: Song[]; label?: string; tone?: 'light' | 'dark' }) {
  const player = usePlayer();
  const { t } = useLocale();
  const ids = songs.map((s) => s.id);
  const playingThis = player.current && ids.includes(player.current.id) &&
    player.queue.length === ids.length && player.queue.every((id) => ids.includes(id));
  const isPlaying = playingThis && player.status === 'playing';
  // Songs without documented permission are never played here, so offer Play all only when
  // at least one song in the list may play.
  if (!songs.some(isPlayable)) return <p className="max-w-md text-xs opacity-75">{t('src.listHint')}</p>;
  return (
    <div className="flex items-center gap-3">
      <button
        onClick={() => (playingThis ? player.togglePlay() : player.playQueue(songs, 0, { shuffle: false }))}
        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-gold-light to-gold py-3 pl-5 pr-6 text-sm font-bold text-maroon-night shadow-lift transition hover:brightness-105 active:scale-[0.98]"
      >
        {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
        {isPlaying ? t('action.pause') : label ?? t('action.playAll')}
      </button>
      <button
        onClick={() => player.playQueue(songs, 0, { shuffle: true })}
        className={`inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition ${
          tone === 'dark' ? 'border border-white/30 text-white hover:bg-white/10' : 'border border-maroon/25 text-maroon hover:bg-maroon/5'
        }`}
      >
        <Shuffle size={16} /> {t('action.shuffle')}
      </button>
    </div>
  );
}
