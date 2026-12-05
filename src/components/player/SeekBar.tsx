import { useEffect, useState } from 'react';
import { usePlayer, usePlayerTime } from '../../context/PlayerContext';
import { formatTime } from '../../lib/format';

export function SeekBar({ tone = 'dark', compact }: { tone?: 'dark' | 'light'; compact?: boolean }) {
  const { seek, current } = usePlayer();
  const { currentTime, duration } = usePlayerTime();
  const total = duration || current?.durationSec || 0;
  const [drag, setDrag] = useState<number | null>(null);
  const value = drag ?? Math.min(currentTime, total);
  const pct = total ? (value / total) * 100 : 0;
  useEffect(() => setDrag(null), [current?.id]);

  return (
    <div className={`flex w-full items-center gap-2.5 text-[11px] tabular-nums ${tone === 'dark' ? 'text-white/60' : 'text-muted'}`}>
      {!compact && <span className="w-10 text-right">{formatTime(value)}</span>}
      <input
        type="range"
        min={0}
        max={Math.max(total, 1)}
        step={1}
        value={value}
        disabled={!current}
        aria-label="Seek"
        aria-valuetext={`${formatTime(value)} of ${formatTime(total)}`}
        onChange={(e) => setDrag(Number(e.target.value))}
        onPointerUp={() => { if (drag != null) { seek(drag); setDrag(null); } }}
        onKeyUp={() => { if (drag != null) { seek(drag); setDrag(null); } }}
        onBlur={() => { if (drag != null) { seek(drag); setDrag(null); } }}
        className={`range ${tone === 'light' ? 'range--light' : ''}`}
        style={{ ['--pct' as string]: `${pct}%` }}
      />
      {!compact && <span className="w-10">{formatTime(total)}</span>}
    </div>
  );
}
