import { Volume1, Volume2, VolumeX } from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';

export function VolumeControl({ className = '' }: { className?: string }) {
  const { volume, muted, setVolume, toggleMute } = usePlayer();
  const v = muted ? 0 : volume;
  const Icon = v === 0 ? VolumeX : v < 0.5 ? Volume1 : Volume2;
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <button onClick={toggleMute} aria-label={muted ? 'Unmute' : 'Mute'} className="grid size-9 place-items-center rounded-full text-white/75 hover:text-white">
        <Icon size={18} />
      </button>
      <input
        type="range" min={0} max={1} step={0.01} value={v}
        onChange={(e) => setVolume(Number(e.target.value))}
        aria-label="Volume"
        className="range w-24"
        style={{ ['--pct' as string]: `${v * 100}%` }}
      />
    </div>
  );
}
