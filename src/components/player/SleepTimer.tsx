import { useEffect, useRef, useState } from 'react';
import { MoonStar } from 'lucide-react';
import { usePlayer } from '../../context/PlayerContext';
import { useLocale } from '../../context/LocaleContext';
import { formatTime } from '../../lib/format';

const OPTIONS = [15, 30, 45, 60, 90];

function useRemaining(endsAt: number | null) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!endsAt) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [endsAt]);
  return endsAt ? Math.max(0, Math.round((endsAt - now) / 1000)) : 0;
}

/** Moon button with a small menu: pause after N minutes or at the end of the song. */
export function SleepTimer({ variant = 'icon', up = true }: { variant?: 'icon' | 'pill'; up?: boolean }) {
  const p = usePlayer();
  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const remaining = useRemaining(p.sleep.endsAt);
  const active = p.sleep.mode !== 'off';

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', close); };
  }, [open]);

  const status = p.sleep.mode === 'timer' ? t('player.sleepLeft', { time: formatTime(remaining) }) : p.sleep.mode === 'end' ? t('player.sleepEnd') : '';
  const choose = (m: 'off' | 'end' | number) => { p.setSleep(m); setOpen(false); };
  const item = 'flex w-full items-center justify-between gap-3 px-3.5 py-2 text-left text-sm hover:bg-white/10';

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} aria-haspopup="menu" aria-expanded={open}
        aria-label={active ? `${t('player.sleep')}: ${status}` : t('player.sleep')} title={t('player.sleep')}
        className={variant === 'pill'
          ? `inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm hover:bg-white/10 ${active ? 'border-gold-light/60 text-gold-light' : 'border-white/20'}`
          : `relative grid size-9 place-items-center rounded-full hover:text-white ${active ? 'text-gold-light' : 'text-white/75'}`}>
        <MoonStar size={variant === 'pill' ? 16 : 18} />
        {variant === 'pill' && <span>{active ? status : t('player.sleep')}</span>}
        {variant === 'icon' && active && <span className="absolute right-1 top-1 size-1.5 rounded-full bg-gold-light" />}
      </button>
      {open && (
        <div role="menu" className={`absolute right-0 z-[70] w-56 overflow-hidden rounded-xl border border-white/15 bg-maroon-night py-1 text-white shadow-lift ${up ? 'bottom-11' : 'top-11'}`}>
          <p className="px-3.5 pb-1 pt-2 text-[11px] font-bold uppercase tracking-[0.18em] text-gold-light">{t('player.sleep')}</p>
          {active && <p className="px-3.5 pb-1 text-xs text-white/60">{status}</p>}
          {OPTIONS.map((m) => (
            <button key={m} role="menuitemradio" aria-checked={p.sleep.minutes === m} className={item} onClick={() => choose(m)}>
              {t('player.sleepMin', { n: m })} {p.sleep.minutes === m && <span className="text-gold-light">●</span>}
            </button>
          ))}
          <button role="menuitemradio" aria-checked={p.sleep.mode === 'end'} className={item} onClick={() => choose('end')}>
            {t('player.sleepEnd')} {p.sleep.mode === 'end' && <span className="text-gold-light">●</span>}
          </button>
          <button role="menuitemradio" aria-checked={!active} className={`${item} text-white/70`} onClick={() => choose('off')}>{t('player.sleepOff')}</button>
        </div>
      )}
    </div>
  );
}
