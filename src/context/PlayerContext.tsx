import {
  createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode,
} from 'react';
import { artistNames, coverFor, getSong, isPlayable, resolveSongId } from '../services/catalog';
import { hasYouTubeConsent, openConsentDialog, openSourceDialog } from '../services/dialogs';
import { AudioEngine } from '../services/player/audioEngine';
import { YouTubeEngine } from '../services/player/youtubeEngine';
import { PLAY_SECONDS, recordPlay } from '../services/plays';
import type { EngineCallbacks, PlaybackEngine } from '../services/player/types';
import { readJSON, writeJSON } from '../services/storage';
import type { Song } from '../types/catalog';
import { useLibrary } from './LibraryContext';
import { useToast } from './ToastContext';
import { useLocale } from './LocaleContext';
import type { StringKey } from '../i18n/strings';

export type RepeatMode = 'off' | 'all' | 'one';
export type PlayerStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

interface State {
  queue: string[];
  originalQueue: string[] | null; // set while shuffle is on
  index: number;
  status: PlayerStatus;
  volume: number;
  muted: boolean;
  repeat: RepeatMode;
  shuffle: boolean;
  error: string | null;
  videoHidden: boolean;
  nowPlayingOpen: boolean;
  queueOpen: boolean;
}

type Action =
  | { type: 'setQueue'; queue: string[]; index: number }
  | { type: 'setIndex'; index: number }
  | { type: 'status'; status: PlayerStatus; error?: string | null }
  | { type: 'volume'; volume: number }
  | { type: 'muted'; muted: boolean }
  | { type: 'repeat'; repeat: RepeatMode }
  | { type: 'shuffle'; shuffle: boolean; queue: string[]; originalQueue: string[] | null; index: number }
  | { type: 'ui'; patch: Partial<Pick<State, 'videoHidden' | 'nowPlayingOpen' | 'queueOpen'>> };

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'setQueue': return { ...s, queue: a.queue, index: a.index, originalQueue: s.shuffle ? a.queue.slice() : null };
    case 'setIndex': return { ...s, index: a.index };
    case 'status': return { ...s, status: a.status, error: a.error === undefined ? (a.status === 'error' ? s.error : null) : a.error };
    case 'volume': return { ...s, volume: a.volume, muted: a.volume === 0 ? s.muted : false };
    case 'muted': return { ...s, muted: a.muted };
    case 'repeat': return { ...s, repeat: a.repeat };
    case 'shuffle': return { ...s, shuffle: a.shuffle, queue: a.queue, originalQueue: a.originalQueue, index: a.index };
    case 'ui': return { ...s, ...a.patch };
  }
}

interface Persisted {
  queue: string[]; index: number; position: number; volume: number; muted: boolean; repeat: RepeatMode; shuffle: boolean;
}
const PERSIST_KEY = 'player:v1';
/** Songs whose video YouTube refused to play (removed, private, embedding disabled). Re-checked after 3 days. */
const UNAVAILABLE_KEY = 'unavailable:v1';
const UNAVAILABLE_TTL = 3 * 24 * 3600 * 1000;
/** If a song is still "loading" after this long, stop pretending and ask the listener to tap play. */
const LOADING_TIMEOUT = 15_000;

function shuffled<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export interface SleepState { mode: 'off' | 'timer' | 'end'; endsAt: number | null; minutes: number | null }

export interface PlayerApi extends State {
  current: Song | null;
  source: 'youtube' | 'audio' | null;
  resumePosition: number;
  playSong: (song: Song | string, context?: (Song | string)[]) => void;
  playQueue: (songs: (Song | string)[], startIndex?: number, opts?: { shuffle?: boolean }) => void;
  togglePlay: () => void;
  play: () => void;
  pause: () => void;
  next: () => void;
  prev: () => void;
  seek: (seconds: number) => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
  cycleRepeat: () => void;
  toggleShuffle: () => void;
  addToQueue: (song: Song | string) => void;
  playNext: (song: Song | string) => void;
  removeFromQueue: (index: number) => void;
  moveInQueue: (from: number, to: number) => void;
  clearUpcoming: () => void;
  jumpTo: (index: number) => void;
  setVideoHidden: (hidden: boolean) => void;
  setNowPlayingOpen: (open: boolean) => void;
  setQueueOpen: (open: boolean) => void;
  registerVideoHost: (el: HTMLDivElement | null) => void;
  retry: () => void;
  /** Sleep timer: pause after N minutes, or at the end of the current song. */
  sleep: SleepState;
  setSleep: (mode: 'off' | 'end' | number) => void;
  /** True when YouTube recently refused to play this song on other websites. */
  isUnavailable: (id: string) => boolean;
}

interface TimeState { currentTime: number; duration: number }

const PlayerContext = createContext<PlayerApi | null>(null);
const TimeContext = createContext<TimeState>({ currentTime: 0, duration: 0 });

const idOf = (s: Song | string) => (typeof s === 'string' ? s : s.id);
/** Only songs with documented permission (isPlayable) ever reach a playback engine. */
const sourceOf = (s: Song | null | undefined) => (!isPlayable(s) ? null : s!.youtubeId ? 'youtube' : s!.audioUrl ? 'audio' : null);
const playableId = (id: string) => isPlayable(getSong(id));

export function PlayerProvider({ children }: { children: ReactNode }) {
  const library = useLibrary();
  const toast = useToast();
  const { t } = useLocale();
  const tRef = useRef(t);
  tRef.current = t;
  const [sleep, setSleepState] = useState<SleepState>({ mode: 'off', endsAt: null, minutes: null });
  const sleepRef = useRef(sleep);
  sleepRef.current = sleep;
  const saved = useRef(readJSON<Partial<Persisted>>(PERSIST_KEY, {})).current;
  const validQueue = [...new Set((saved.queue ?? []).filter(playableId).map(resolveSongId))];

  const [state, dispatch] = useReducer(reducer, {
    queue: validQueue,
    originalQueue: null,
    index: Math.min(Math.max(saved.index ?? 0, 0), Math.max(validQueue.length - 1, 0)),
    status: validQueue.length ? 'paused' : 'idle',
    volume: saved.volume ?? 0.85,
    muted: saved.muted ?? false,
    repeat: saved.repeat ?? 'off',
    shuffle: false,
    error: null,
    videoHidden: false,
    nowPlayingOpen: false,
    queueOpen: false,
  });
  const [time, setTime] = useState<TimeState>({ currentTime: saved.position ?? 0, duration: 0 });

  const stateRef = useRef(state);
  stateRef.current = state;
  const timeRef = useRef(time);
  timeRef.current = time;
  const resumeRef = useRef(saved.position ?? 0);

  const current = state.queue[state.index] ? getSong(state.queue[state.index]) ?? null : null;
  const source = sourceOf(current);

  // ---- engines -----------------------------------------------------------
  const audioRef = useRef<AudioEngine | null>(null);
  const ytRef = useRef<YouTubeEngine | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const activeRef = useRef<PlaybackEngine | null>(null);
  const loadedIdRef = useRef<string | null>(null);
  const recordedRef = useRef<string | null>(null);
  /** Song whose play has been counted for this listen (see services/plays.ts). */
  const countedRef = useRef<string | null>(null);
  const advanceRef = useRef<(auto: boolean) => void>(() => {});
  const errorTimer = useRef<number | undefined>(undefined);
  const loadingTimer = useRef<number | undefined>(undefined);
  const [unavailable, setUnavailable] = useState<Record<string, number>>(() => {
    const now = Date.now();
    return Object.fromEntries(Object.entries(readJSON<Record<string, number>>(UNAVAILABLE_KEY, {})).filter(([, at]) => now - at < UNAVAILABLE_TTL));
  });
  const unavailableRef = useRef(unavailable);
  unavailableRef.current = unavailable;
  const markUnavailable = useCallback((id: string, bad: boolean) => {
    setUnavailable((u) => {
      if (bad === id in u) return u;
      const next = { ...u };
      if (bad) next[id] = Date.now(); else delete next[id];
      writeJSON(UNAVAILABLE_KEY, next);
      return next;
    });
  }, []);

  const callbacks = useCallback((kind: 'youtube' | 'audio'): EngineCallbacks => ({
    onState: (st) => {
      if (activeRef.current?.kind !== kind) return;
      if (st === 'ended') {
        countedRef.current = null;
        if (sleepRef.current.mode === 'end') {
          setSleepState({ mode: 'off', endsAt: null, minutes: null });
          dispatch({ type: 'status', status: 'paused' });
          toast(tRef.current('player.sleepDone'), 'info');
          return;
        }
        // YouTube's rules: no automatic playback while the player is not visible (background tab, locked screen).
        if (kind === 'youtube' && document.visibilityState === 'hidden') {
          dispatch({ type: 'status', status: 'paused' });
          return;
        }
        advanceRef.current(true);
        return;
      }
      dispatch({ type: 'status', status: st });
      if (st === 'playing') {
        const id = loadedIdRef.current;
        if (id) markUnavailable(id, false);
        if (id && recordedRef.current !== id) { recordedRef.current = id; library.addRecent(id); }
      }
    },
    onTime: (currentTime, duration) => {
      if (activeRef.current?.kind !== kind) return;
      setTime({ currentTime, duration: Number.isFinite(duration) ? duration : 0 });
      const id = loadedIdRef.current;
      if (id && currentTime >= PLAY_SECONDS && countedRef.current !== id && stateRef.current.status === 'playing') {
        countedRef.current = id;
        recordPlay(id);
      }
    },
    onError: (key, _recoverable, permanent) => {
      if (activeRef.current?.kind !== kind) return;
      const message = tRef.current(key as StringKey);
      if (permanent && loadedIdRef.current) markUnavailable(loadedIdRef.current, true);
      dispatch({ type: 'status', status: 'error', error: message });
      const s = stateRef.current;
      const hasNext = s.index < s.queue.length - 1 || s.repeat === 'all';
      toast(hasNext ? `${message} ${tRef.current('player.skipping')}` : message, 'error');
      window.clearTimeout(errorTimer.current);
      if (hasNext && s.queue.length > 1) errorTimer.current = window.setTimeout(() => advanceRef.current(true), 2500);
    },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [library.addRecent, toast, markUnavailable]);

  const getEngine = useCallback((kind: 'youtube' | 'audio'): PlaybackEngine | null => {
    if (kind === 'audio') {
      if (!audioRef.current) audioRef.current = new AudioEngine(callbacks('audio'));
      return audioRef.current;
    }
    if (!ytRef.current) {
      if (!hostRef.current) return null;
      ytRef.current = new YouTubeEngine(hostRef.current, callbacks('youtube'));
    }
    return ytRef.current;
  }, [callbacks]);

  const loadSongRef = useRef<(song: Song, autoplay: boolean, startAt?: number) => void>(() => {});
  const loadSong = useCallback((song: Song, autoplay: boolean, startAt = 0) => {
    window.clearTimeout(errorTimer.current);
    const kind = sourceOf(song);
    if (!kind) { dispatch({ type: 'status', status: 'error', error: tRef.current('player.err.noSource') }); return; }
    // Click-to-load: the YouTube player (and any connection to YouTube) is created only after
    // the visitor has agreed to load it.
    if (kind === 'youtube' && !hasYouTubeConsent()) {
      dispatch({ type: 'status', status: 'paused', error: null });
      openConsentDialog(() => loadSongRef.current(song, true, startAt));
      return;
    }
    const engine = getEngine(kind);
    if (!engine) { dispatch({ type: 'status', status: 'error', error: tRef.current('player.err.starting') }); return; }
    if (activeRef.current && activeRef.current !== engine) activeRef.current.stop();
    activeRef.current = engine;
    engine.setVolume(stateRef.current.volume);
    engine.setMuted(stateRef.current.muted);
    loadedIdRef.current = song.id;
    recordedRef.current = null;
    countedRef.current = null;
    setTime({ currentTime: startAt, duration: song.durationSec });
    dispatch({ type: 'status', status: autoplay ? 'loading' : 'paused', error: null });
    if (kind === 'youtube' && autoplay) dispatch({ type: 'ui', patch: { videoHidden: false } });
    engine.load(kind === 'youtube' ? song.youtubeId! : song.audioUrl!, { autoplay, startAt });
  }, [getEngine]);
  loadSongRef.current = loadSong;

  const playAt = useCallback((queue: string[], index: number) => {
    const song = getSong(queue[index]);
    if (!song) return;
    resumeRef.current = 0;
    loadSong(song, true);
  }, [loadSong]);

  // ---- transport ---------------------------------------------------------
  const advance = useCallback((auto: boolean) => {
    const s = stateRef.current;
    if (!s.queue.length) return;
    if (auto && s.repeat === 'one') {
      const song = getSong(s.queue[s.index]);
      if (song) loadSong(song, true);
      return;
    }
    let nextIndex = s.index + 1;
    // skip songs YouTube already refused to play, when moving on automatically
    while (auto && nextIndex < s.queue.length && unavailableRef.current[s.queue[nextIndex]]) nextIndex++;
    if (nextIndex >= s.queue.length) {
      if (s.repeat === 'all') nextIndex = 0;
      else {
        activeRef.current?.pause();
        dispatch({ type: 'status', status: 'paused' });
        if (auto) setTime((t) => ({ ...t, currentTime: 0 }));
        return;
      }
    }
    dispatch({ type: 'setIndex', index: nextIndex });
    playAt(s.queue, nextIndex);
  }, [loadSong, playAt]);
  advanceRef.current = advance;

  const playQueue = useCallback<PlayerApi['playQueue']>((songs, startIndex = 0, opts) => {
    const all = songs.map(idOf).filter((id) => getSong(id));
    let ids = all.filter(playableId);
    if (!ids.length) { if (all.length) openSourceDialog(getSong(all[0])!); return; }
    let index = Math.min(Math.max(startIndex, 0), ids.length - 1);
    const wantShuffle = opts?.shuffle ?? stateRef.current.shuffle;
    if (wantShuffle) {
      const first = opts?.shuffle ? ids[Math.floor(Math.random() * ids.length)] : ids[index];
      const original = ids.slice();
      ids = [first, ...shuffled(ids.filter((x) => x !== first))];
      index = 0;
      dispatch({ type: 'shuffle', shuffle: true, queue: ids, originalQueue: original, index });
    } else {
      dispatch({ type: 'setQueue', queue: ids, index });
    }
    playAt(ids, index);
  }, [playAt]);

  const playSong = useCallback<PlayerApi['playSong']>((song, context) => {
    const id = idOf(song);
    const target = getSong(id);
    if (!target) return;
    if (!isPlayable(target)) { openSourceDialog(target); return; }
    const s = stateRef.current;
    if (s.queue[s.index] === id && loadedIdRef.current === id) {
      // tapping the current song toggles it
      if (s.status === 'playing' || s.status === 'loading') activeRef.current?.pause();
      else activeRef.current?.play();
      return;
    }
    const ctx = context?.length ? context.map(idOf).filter((x) => x === id || playableId(x)) : [id];
    const start = Math.max(ctx.indexOf(id), 0);
    if (s.shuffle) {
      const rest = shuffled(ctx.filter((x) => x !== id));
      const q = [id, ...rest];
      dispatch({ type: 'shuffle', shuffle: true, queue: q, originalQueue: ctx, index: 0 });
      playAt(q, 0);
    } else {
      dispatch({ type: 'setQueue', queue: ctx, index: start });
      playAt(ctx, start);
    }
  }, [playAt]);

  const play = useCallback(() => {
    const s = stateRef.current;
    const song = getSong(s.queue[s.index]);
    if (!song) return;
    if (loadedIdRef.current !== song.id || s.status === 'error') {
      loadSong(song, true, s.status === 'error' ? 0 : resumeRef.current);
      resumeRef.current = 0;
      return;
    }
    if (song.youtubeId) dispatch({ type: 'ui', patch: { videoHidden: false } });
    activeRef.current?.play();
  }, [loadSong]);

  const pause = useCallback(() => activeRef.current?.pause(), []);

  const togglePlay = useCallback(() => {
    const st = stateRef.current.status;
    if (st === 'playing' || st === 'loading') pause(); else play();
  }, [play, pause]);

  const prev = useCallback(() => {
    const s = stateRef.current;
    if (timeRef.current.currentTime > 3 && loadedIdRef.current) { activeRef.current?.seek(0); return; }
    let i = s.index - 1;
    if (i < 0) i = s.repeat === 'all' ? s.queue.length - 1 : 0;
    dispatch({ type: 'setIndex', index: i });
    playAt(s.queue, i);
  }, [playAt]);

  const seek = useCallback((sec: number) => {
    if (!loadedIdRef.current) { resumeRef.current = sec; setTime((t) => ({ ...t, currentTime: sec })); return; }
    activeRef.current?.seek(sec);
    setTime((t) => ({ ...t, currentTime: sec }));
  }, []);

  const setVolume = useCallback((v: number) => {
    const vol = Math.min(1, Math.max(0, v));
    dispatch({ type: 'volume', volume: vol });
    activeRef.current?.setVolume(vol);
    if (vol > 0) activeRef.current?.setMuted(false);
  }, []);

  const toggleMute = useCallback(() => {
    const m = !stateRef.current.muted;
    dispatch({ type: 'muted', muted: m });
    activeRef.current?.setMuted(m);
  }, []);

  const cycleRepeat = useCallback(() => {
    const order: RepeatMode[] = ['off', 'all', 'one'];
    dispatch({ type: 'repeat', repeat: order[(order.indexOf(stateRef.current.repeat) + 1) % 3] });
  }, []);

  const toggleShuffle = useCallback(() => {
    const s = stateRef.current;
    const currentId = s.queue[s.index];
    if (!s.shuffle) {
      const rest = shuffled(s.queue.filter((_, i) => i !== s.index));
      const q = currentId ? [currentId, ...rest] : rest;
      dispatch({ type: 'shuffle', shuffle: true, queue: q, originalQueue: s.queue.slice(), index: 0 });
    } else {
      const original = s.originalQueue ?? s.queue;
      const idx = Math.max(original.indexOf(currentId), 0);
      dispatch({ type: 'shuffle', shuffle: false, queue: original, originalQueue: null, index: idx });
    }
  }, []);

  const addToQueue = useCallback((song: Song | string) => {
    const s = stateRef.current;
    const id = idOf(song);
    if (!playableId(id)) { const x = getSong(id); if (x) openSourceDialog(x); return; }
    if (!s.queue.length) { playQueue([id]); return; }
    dispatch({ type: 'setQueue', queue: [...s.queue, id], index: s.index });
    toast(tRef.current('player.addedToQueue'), 'success');
  }, [playQueue, toast]);

  const playNext = useCallback((song: Song | string) => {
    const s = stateRef.current;
    const id = idOf(song);
    if (!playableId(id)) { const x = getSong(id); if (x) openSourceDialog(x); return; }
    if (!s.queue.length) { playQueue([id]); return; }
    const q = s.queue.slice();
    q.splice(s.index + 1, 0, id);
    dispatch({ type: 'setQueue', queue: q, index: s.index });
    toast(tRef.current('player.willPlayNext'), 'success');
  }, [playQueue, toast]);

  const removeFromQueue = useCallback((i: number) => {
    const s = stateRef.current;
    if (i === s.index) return;
    const q = s.queue.filter((_, k) => k !== i);
    dispatch({ type: 'setQueue', queue: q, index: i < s.index ? s.index - 1 : s.index });
  }, []);

  const moveInQueue = useCallback((from: number, to: number) => {
    const s = stateRef.current;
    if (to < 0 || to >= s.queue.length) return;
    const q = s.queue.slice();
    const [item] = q.splice(from, 1);
    q.splice(to, 0, item);
    let idx = s.index;
    if (from === s.index) idx = to;
    else if (from < s.index && to >= s.index) idx--;
    else if (from > s.index && to <= s.index) idx++;
    dispatch({ type: 'setQueue', queue: q, index: idx });
  }, []);

  const clearUpcoming = useCallback(() => {
    const s = stateRef.current;
    dispatch({ type: 'setQueue', queue: s.queue.slice(0, s.index + 1), index: s.index });
  }, []);

  const jumpTo = useCallback((i: number) => {
    const s = stateRef.current;
    dispatch({ type: 'setIndex', index: i });
    playAt(s.queue, i);
  }, [playAt]);

  const setVideoHidden = useCallback((hidden: boolean) => {
    // YouTube's terms require the video to be visible while it plays, so hiding pauses it.
    if (hidden && sourceOf(getSong(stateRef.current.queue[stateRef.current.index])) === 'youtube') activeRef.current?.pause();
    dispatch({ type: 'ui', patch: { videoHidden: hidden } });
  }, []);

  const registerVideoHost = useCallback((el: HTMLDivElement | null) => { if (el) hostRef.current = el; }, []);

  const retry = useCallback(() => {
    const s = stateRef.current;
    const song = getSong(s.queue[s.index]);
    if (song) loadSong(song, true);
  }, [loadSong]);

  // ---- loading watchdog ---------------------------------------------------
  // Browsers can block autoplay, or a slow connection can stall the video.
  // Never show a spinner forever: after a while, pause and ask for a tap.
  useEffect(() => {
    window.clearTimeout(loadingTimer.current);
    if (state.status !== 'loading') return;
    loadingTimer.current = window.setTimeout(() => {
      if (stateRef.current.status !== 'loading') return;
      activeRef.current?.pause();
      dispatch({ type: 'status', status: 'paused' });
      toast(tRef.current('player.tapToStart'), 'info');
    }, LOADING_TIMEOUT);
    return () => window.clearTimeout(loadingTimer.current);
  }, [state.status, state.index, toast]);

  // ---- persistence -------------------------------------------------------
  useEffect(() => {
    writeJSON(PERSIST_KEY, {
      queue: state.originalQueue && state.shuffle ? state.queue : state.queue,
      index: state.index,
      position: loadedIdRef.current ? timeRef.current.currentTime : resumeRef.current,
      volume: state.volume, muted: state.muted, repeat: state.repeat, shuffle: false,
    } satisfies Persisted);
  }, [state.queue, state.index, state.volume, state.muted, state.repeat, state.shuffle, state.originalQueue, state.status]);

  useEffect(() => {
    const save = () => {
      const s = stateRef.current;
      const saved = readJSON<Partial<Persisted>>(PERSIST_KEY, {});
      writeJSON(PERSIST_KEY, { ...saved, index: s.index, position: loadedIdRef.current ? timeRef.current.currentTime : resumeRef.current });
    };
    const id = window.setInterval(save, 5000);
    window.addEventListener('pagehide', save);
    return () => { window.clearInterval(id); window.removeEventListener('pagehide', save); };
  }, []);

  // ---- Media Session (lock screen / headset controls) --------------------
  // Lock-screen controls are offered only for self-hosted audio. YouTube videos must not be
  // played from a background player (YouTube API Developer Policies III.I.9).
  const currentIsYT = sourceOf(current) === 'youtube';
  useEffect(() => {
    if (!('mediaSession' in navigator) || !current) return;
    const actions: MediaSessionAction[] = ['play', 'pause', 'previoustrack', 'nexttrack', 'seekto'];
    try {
      if (currentIsYT) {
        navigator.mediaSession.metadata = null;
        for (const a of actions) navigator.mediaSession.setActionHandler(a, null);
        return;
      }
      const cover = coverFor(current);
      const abs = cover.startsWith('http') ? cover : window.location.origin + cover;
      navigator.mediaSession.metadata = new MediaMetadata({
        title: current.title, artist: artistNames(current), album: 'BhaktiSwaram',
        artwork: [{ src: abs, sizes: '512x512' }],
      });
      const h: [MediaSessionAction, MediaSessionActionHandler][] = [
        ['play', () => play()], ['pause', () => pause()],
        ['previoustrack', () => prev()], ['nexttrack', () => advance(false)],
        ['seekto', (d) => { if (d.seekTime != null) seek(d.seekTime); }],
      ];
      for (const [a, fn] of h) navigator.mediaSession.setActionHandler(a, fn);
    } catch { /* unsupported action */ }
  }, [current, currentIsYT, play, pause, prev, advance, seek]);

  // A YouTube video pauses when the page is hidden (tab switched, screen locked):
  // the embedded player must stay visible while it plays.
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState !== 'hidden') return;
      const st = stateRef.current;
      if (sourceOf(getSong(st.queue[st.index])) === 'youtube' && (st.status === 'playing' || st.status === 'loading')) activeRef.current?.pause();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    if ('mediaSession' in navigator) {
      navigator.mediaSession.playbackState = state.status === 'playing' ? 'playing' : state.status === 'idle' ? 'none' : 'paused';
    }
  }, [state.status]);

  // ---- keyboard shortcuts --------------------------------------------------
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, select, [contenteditable="true"], button, a, [role="slider"]')) return;
      if (e.code === 'Space' && stateRef.current.queue.length) { e.preventDefault(); togglePlay(); }
      else if (e.shiftKey && e.key === 'ArrowRight') advance(false);
      else if (e.shiftKey && e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [togglePlay, advance, prev]);

  // Sleep timer countdown
  useEffect(() => {
    if (sleep.mode !== 'timer' || !sleep.endsAt) return;
    const id = window.setInterval(() => {
      if (Date.now() >= (sleepRef.current.endsAt ?? Infinity)) {
        activeRef.current?.pause();
        setSleepState({ mode: 'off', endsAt: null, minutes: null });
        toast(tRef.current('player.sleepDone'), 'info');
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [sleep.mode, sleep.endsAt, toast]);

  const setSleep = useCallback((mode: 'off' | 'end' | number) => {
    if (mode === 'off') setSleepState({ mode: 'off', endsAt: null, minutes: null });
    else if (mode === 'end') setSleepState({ mode: 'end', endsAt: null, minutes: null });
    else setSleepState({ mode: 'timer', endsAt: Date.now() + mode * 60_000, minutes: mode });
  }, []);

  const api = useMemo<PlayerApi>(() => ({
    ...state, current, source, resumePosition: resumeRef.current,
    playSong, playQueue, togglePlay, play, pause, next: () => advance(false), prev, seek, setVolume, toggleMute,
    cycleRepeat, toggleShuffle, addToQueue, playNext, removeFromQueue, moveInQueue, clearUpcoming, jumpTo,
    setVideoHidden,
    setNowPlayingOpen: (open) => dispatch({ type: 'ui', patch: { nowPlayingOpen: open } }),
    setQueueOpen: (open) => dispatch({ type: 'ui', patch: { queueOpen: open } }),
    registerVideoHost, retry, sleep, setSleep,
    isUnavailable: (id: string) => id in unavailable,
  }), [unavailable, sleep, setSleep, state, current, source, playSong, playQueue, togglePlay, play, pause, advance, prev, seek, setVolume,
    toggleMute, cycleRepeat, toggleShuffle, addToQueue, playNext, removeFromQueue, moveInQueue, clearUpcoming,
    jumpTo, setVideoHidden, registerVideoHost, retry]);

  return (
    <PlayerContext.Provider value={api}>
      <TimeContext.Provider value={time}>{children}</TimeContext.Provider>
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used inside PlayerProvider');
  return ctx;
}
export const usePlayerTime = () => useContext(TimeContext);
