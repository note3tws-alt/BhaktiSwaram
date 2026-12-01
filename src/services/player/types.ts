export type EngineState = 'loading' | 'playing' | 'paused' | 'ended';

export interface EngineCallbacks {
  onState: (state: EngineState) => void;
  onTime: (current: number, duration: number) => void;
  /** `message` is a translation key. `permanent` = the video itself can't be played here (removed, private, embedding off). */
  onError: (message: string, recoverable: boolean, permanent?: boolean) => void;
}

/** A playback backend. The player UI never talks to YouTube/audio directly. */
export interface PlaybackEngine {
  readonly kind: 'youtube' | 'audio';
  load(source: string, opts: { autoplay: boolean; startAt?: number }): void;
  play(): void;
  pause(): void;
  stop(): void;
  seek(seconds: number): void;
  setVolume(volume01: number): void;
  setMuted(muted: boolean): void;
}
