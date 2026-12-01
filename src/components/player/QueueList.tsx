import { ArrowDown, ArrowUp, X } from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';
import { artistNames, smallCoverFor, getDeity, getSong, deityThumb } from '../../services/catalog';
import { formatTime } from '../../lib/format';
import { Artwork } from '../ui/Artwork';
import { Equalizer } from '../ui/Equalizer';

export function QueueList({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  const p = usePlayer();
  const upcoming = p.queue.map((id, i) => ({ id, i })).filter(({ i }) => i > p.index);
  const muted = tone === 'dark' ? 'text-white/55' : 'text-muted';
  const hover = tone === 'dark' ? 'hover:bg-white/10' : 'hover:bg-sand';

  const Row = ({ id, i, current }: { id: string; i: number; current?: boolean }) => {
    const s = getSong(id);
    if (!s) return null;
    return (
      <li className={`group flex items-center gap-3 rounded-xl px-2 py-2 ${hover}`}>
        <button onClick={() => !current && p.jumpTo(i)} className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-label={current ? `${s.title} (now playing)` : `Play ${s.title}`}>
          <Artwork src={smallCoverFor(s)} alt="" fallback={deityThumb(getDeity(s.deity))} className="size-10 shrink-0 rounded-md" size={80} />
          <span className="min-w-0 flex-1">
            <span className={`block truncate text-sm font-semibold ${current ? 'text-gold-light' : ''}`}>{s.title}</span>
            <span className={`block truncate text-xs ${muted}`}>{artistNames(s)}</span>
          </span>
          {current && p.status === 'playing' ? <Equalizer className="text-gold-light" /> : <span className={`text-xs tabular-nums ${muted}`}>{formatTime(s.durationSec)}</span>}
        </button>
        {!current && (
          <span className="flex opacity-100 transition md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100">
            <button onClick={() => p.moveInQueue(i, i - 1)} disabled={i - 1 <= p.index} aria-label={`Move ${s.title} up`} className={`grid size-8 place-items-center rounded-full disabled:opacity-25 ${muted}`}><ArrowUp size={15} /></button>
            <button onClick={() => p.moveInQueue(i, i + 1)} disabled={i + 1 >= p.queue.length} aria-label={`Move ${s.title} down`} className={`grid size-8 place-items-center rounded-full disabled:opacity-25 ${muted}`}><ArrowDown size={15} /></button>
            <button onClick={() => p.removeFromQueue(i)} aria-label={`Remove ${s.title} from queue`} className={`grid size-8 place-items-center rounded-full ${muted}`}><X size={15} /></button>
          </span>
        )}
      </li>
    );
  };

  return (
    <div>
      <h3 className={`mb-2 text-xs font-bold uppercase tracking-[0.18em] ${muted}`}>Now playing</h3>
      <ul>{p.current && <Row id={p.current.id} i={p.index} current />}</ul>
      <div className="mb-2 mt-5 flex items-center justify-between">
        <h3 className={`text-xs font-bold uppercase tracking-[0.18em] ${muted}`}>Up next · {upcoming.length}</h3>
        {upcoming.length > 0 && <button onClick={p.clearUpcoming} className={`text-xs font-semibold underline-offset-2 hover:underline ${muted}`}>Clear</button>}
      </div>
      {upcoming.length === 0 ? (
        <p className={`rounded-xl border border-dashed px-4 py-6 text-center text-sm ${tone === 'dark' ? 'border-white/15 text-white/50' : 'border-sand-dark text-muted'}`}>
          Nothing queued. Use “Add to queue” on any song.
        </p>
      ) : (
        <ul>{upcoming.map(({ id, i }) => <Row key={`${id}-${i}`} id={id} i={i} />)}</ul>
      )}
    </div>
  );
}
