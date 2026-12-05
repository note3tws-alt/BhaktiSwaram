import { useEffect } from 'react';
import { X } from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';
import { useLocale } from '../../context/LocaleContext';
import { QueueList } from './QueueList';

/** Side drawer (desktop) / sheet (mobile). Stops above the player and video dock so it never covers the video. */
export function QueuePanel() {
  const { t } = useLocale();
  const p = usePlayer();
  useEffect(() => {
    if (!p.queueOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && p.setQueueOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [p.queueOpen, p]);
  if (!p.queueOpen || p.nowPlayingOpen) return null;
  return (
    <aside
      className="fixed right-0 top-0 z-[55] flex w-full flex-col border-l border-gold/20 bg-maroon-night/97 text-white shadow-lift backdrop-blur-xl animate-fade-up sm:w-[400px]"
      style={{ bottom: 'calc(var(--player-h) + var(--mobile-nav-h) + var(--video-h))' }}
      aria-label="Play queue"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <h2 className="font-display text-2xl font-bold">{t('player.queue')}</h2>
        <button onClick={() => p.setQueueOpen(false)} aria-label="Close queue" className="grid size-9 place-items-center rounded-full hover:bg-white/10"><X size={18} /></button>
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-4"><QueueList /></div>
    </aside>
  );
}
