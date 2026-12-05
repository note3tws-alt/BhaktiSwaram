// Minimal typings for the YouTube IFrame Player API (https://developers.google.com/youtube/iframe_api_reference)
declare namespace YT {
  interface PlayerVars {
    autoplay?: 0 | 1; controls?: 0 | 1 | 2; disablekb?: 0 | 1; enablejsapi?: 0 | 1; fs?: 0 | 1;
    iv_load_policy?: 1 | 3; playsinline?: 0 | 1; rel?: 0 | 1; origin?: string; start?: number;
  }
  interface PlayerEvent { target: Player; data?: number }
  interface PlayerOptions {
    width?: number | string; height?: number | string; videoId?: string; host?: string;
    playerVars?: PlayerVars;
    events?: {
      onReady?: (e: PlayerEvent) => void;
      onStateChange?: (e: PlayerEvent & { data: number }) => void;
      onError?: (e: PlayerEvent & { data: number }) => void;
    };
  }
  class Player {
    constructor(el: HTMLElement | string, opts: PlayerOptions);
    loadVideoById(o: { videoId: string; startSeconds?: number }): void;
    cueVideoById(o: { videoId: string; startSeconds?: number }): void;
    playVideo(): void; pauseVideo(): void; stopVideo(): void;
    seekTo(seconds: number, allowSeekAhead: boolean): void;
    setVolume(v: number): void; mute(): void; unMute(): void;
    getCurrentTime(): number; getDuration(): number; getPlayerState(): number;
    destroy(): void;
  }
  const PlayerState: { UNSTARTED: -1; ENDED: 0; PLAYING: 1; PAUSED: 2; BUFFERING: 3; CUED: 5 };
}
interface Window { YT?: typeof YT; onYouTubeIframeAPIReady?: () => void }
