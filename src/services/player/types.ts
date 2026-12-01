export type EngineState = 'loading' | 'playing' | 'paused' | 'ended';

export interface EngineCallbacks {
  onState: (state: EngineState) => void;
  onTime: (current: number, duration: number) => void;
  onError: (message: string, recoverable: boolean) => void;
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
