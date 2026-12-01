import type { EngineCallbacks, PlaybackEngine } from './types';

/** HTML5 <audio> engine for self-hosted, licensed audio files. */
export class AudioEngine implements PlaybackEngine {
  readonly kind = 'audio' as const;
  private el: HTMLAudioElement;
  private pendingSeek = 0;

  constructor(private cb: EngineCallbacks) {
    const el = new Audio();
    el.preload = 'metadata';
    el.addEventListener('waiting', () => cb.onState('loading'));
    el.addEventListener('loadstart', () => cb.onState('loading'));
    el.addEventListener('playing', () => cb.onState('playing'));
    el.addEventListener('pause', () => { if (!el.ended) cb.onState('paused'); });
    el.addEventListener('ended', () => cb.onState('ended'));
    el.addEventListener('timeupdate', () => cb.onTime(el.currentTime, el.duration || 0));
    el.addEventListener('durationchange', () => cb.onTime(el.currentTime, el.duration || 0));
    el.addEventListener('loadedmetadata', () => {
      if (this.pendingSeek) { el.currentTime = this.pendingSeek; this.pendingSeek = 0; }
    });
    el.addEventListener('error', () => {
      if (!el.getAttribute('src')) return;
      cb.onError('This track could not be loaded. Check your connection or try another song.', true);
    });
    this.el = el;
  }

  load(src: string, { autoplay, startAt }: { autoplay: boolean; startAt?: number }) {
    this.pendingSeek = startAt && startAt > 1 ? startAt : 0;
    this.el.src = src;
    this.el.load();
    if (autoplay) this.play();
    else this.cb.onState('paused');
  }

  play() {
    this.el.play().catch((err: DOMException) => {
      if (err.name === 'NotAllowedError') this.cb.onState('paused'); // autoplay blocked – wait for a tap
      else if (err.name !== 'AbortError') this.cb.onError('Playback failed. Please try again.', true);
    });
  }
  pause() { this.el.pause(); }
  stop() { this.el.pause(); this.el.removeAttribute('src'); this.el.load(); }
  seek(s: number) { if (Number.isFinite(s)) this.el.currentTime = s; }
  setVolume(v: number) { this.el.volume = Math.min(1, Math.max(0, v)); }
  setMuted(m: boolean) { this.el.muted = m; }
}
