import { useEffect, useRef } from 'react';
import { usePlayer } from '../../context/PlayerContext';

/**
 * Hosts the single, persistent YouTube iframe. It is never unmounted, so
 * playback continues across page navigation. Its position changes with CSS
 * only (docked ↔ expanded) – moving an iframe in the DOM would reload it.
 * YouTube's terms require the player to stay visible (≥ 200×200) while it
 * plays, so it is only hidden when playback is paused.
 */
export function VideoDock() {
  const p = usePlayer();
  const ref = useRef<HTMLDivElement>(null);
  const isYT = p.source === 'youtube';
  const mode = !isYT || p.videoHidden ? 'hidden' : p.nowPlayingOpen ? 'expanded' : 'dock';

  useEffect(() => { p.registerVideoHost(ref.current); }, [p]);

  // Tell the layout how much space the docked video takes so content isn't covered.
  useEffect(() => {
    const el = ref.current;
    const root = document.documentElement;
    if (!el || mode !== 'dock') { root.style.setProperty('--video-h', '0px'); return; }
    const update = () => {
      const desktop = window.matchMedia('(min-width: 768px)').matches;
      root.style.setProperty('--video-h', `${el.offsetHeight + (desktop ? 16 : 0)}px`);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => { ro.disconnect(); root.style.setProperty('--video-h', '0px'); };
  }, [mode]);

  const thumb = isYT && p.current?.youtubeId ? `url(https://i.ytimg.com/vi/${p.current.youtubeId}/hqdefault.jpg)` : undefined;
  return (
    <div
      ref={ref}
      className={`video-dock video-dock--${mode} bg-cover bg-center`}
      style={{ backgroundImage: thumb }}
      aria-label={p.current ? `YouTube video: ${p.current.title}` : undefined}
      aria-hidden={mode === 'hidden'}
    />
  );
}
