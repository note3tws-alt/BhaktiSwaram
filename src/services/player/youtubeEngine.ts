import type { EngineCallbacks, PlaybackEngine } from './types';

let apiPromise: Promise<typeof YT> | null = null;

/** Lazily loads the official YouTube IFrame Player API exactly once. */
export function loadYouTubeApi(): Promise<typeof YT> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve, reject) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { prev?.(); resolve(window.YT!); };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.async = true;
    s.onerror = () => { apiPromise = null; reject(new Error('YouTube could not be reached')); };
    document.head.appendChild(s);
  });
  return apiPromise;
}

const ERRORS: Record<number, string> = {
  2: 'This video link is invalid.',
  5: 'This video cannot be played in your browser.',
  100: 'This video has been removed or made private on YouTube.',
  101: 'The owner of this video does not allow it to be played on other websites.',
  150: 'The owner of this video does not allow it to be played on other websites.',
};

/**
 * YouTube engine. Uses the official IFrame Player API; the video stays
 * visible in the player's video dock as required by YouTube's terms.
 */
export class YouTubeEngine implements PlaybackEngine {
  readonly kind = 'youtube' as const;
  private player: YT.Player | null = null;
  private ready = false;
  private queued: (() => void) | null = null;
  private timer: number | undefined;
  private volume = 80;
  private muted = false;

  constructor(private host: HTMLElement, private cb: EngineCallbacks) {}

  private ensurePlayer(videoId: string, autoplay: boolean, startAt: number) {
    if (this.player) return false;
    const mount = document.createElement('div');
    this.host.appendChild(mount);
    loadYouTubeApi()
      .then((YTApi) => {
        this.player = new YTApi.Player(mount, {
          width: '100%', height: '100%', videoId,
          host: 'https://www.youtube-nocookie.com',
          playerVars: {
            autoplay: autoplay ? 1 : 0, playsinline: 1, rel: 0, iv_load_policy: 3, fs: 1,
            controls: 0, start: Math.floor(startAt), origin: window.location.origin,
          },
          events: {
            onReady: () => {
              this.ready = true;
              this.applyVolume();
              if (autoplay) this.player?.playVideo();
              this.queued?.(); this.queued = null;
            },
            onStateChange: (e) => this.handleState(e.data),
            onError: (e) => {
              this.stopTimer();
              this.cb.onError(ERRORS[e.data] ?? 'This video could not be played.', true);
            },
          },
        });
      })
      .catch(() => this.cb.onError('YouTube could not be reached. Check your connection.', true));
    return true;
  }

  private handleState(s: number) {
    switch (s) {
      case 1: this.cb.onState('playing'); this.startTimer(); break;
      case 2: this.cb.onState('paused'); this.stopTimer(); this.tick(); break;
      case 0: this.stopTimer(); this.cb.onState('ended'); break;
      case 3: this.cb.onState('loading'); break;
      case 5: this.cb.onState('paused'); this.tick(); break;
    }
  }

  private tick = () => {
    const p = this.player;
    if (!p || !this.ready) return;
    this.cb.onTime(p.getCurrentTime() || 0, p.getDuration() || 0);
  };
  private startTimer() { this.stopTimer(); this.timer = window.setInterval(this.tick, 500); }
  private stopTimer() { if (this.timer) window.clearInterval(this.timer); this.timer = undefined; }

  private whenReady(fn: () => void) {
    if (this.ready && this.player) fn();
    else this.queued = fn;
  }

  private applyVolume() {
    if (!this.player) return;
    this.player.setVolume(this.volume);
    if (this.muted) this.player.mute(); else this.player.unMute();
  }

  load(videoId: string, { autoplay, startAt = 0 }: { autoplay: boolean; startAt?: number }) {
    this.cb.onState(autoplay ? 'loading' : 'paused');
    if (this.ensurePlayer(videoId, autoplay, startAt)) return;
    this.whenReady(() => {
      const opts = { videoId, startSeconds: Math.floor(startAt) };
      if (autoplay) this.player!.loadVideoById(opts); else this.player!.cueVideoById(opts);
    });
  }
  play() { this.whenReady(() => this.player!.playVideo()); }
  pause() { this.whenReady(() => this.player!.pauseVideo()); }
  stop() { this.stopTimer(); if (this.ready) this.player?.stopVideo(); }
  seek(s: number) { this.whenReady(() => { this.player!.seekTo(s, true); this.tick(); }); }
  setVolume(v: number) { this.volume = Math.round(v * 100); if (this.ready) this.applyVolume(); }
  setMuted(m: boolean) { this.muted = m; if (this.ready) this.applyVolume(); }
}
