import { useSyncExternalStore } from 'react';
import { getSong, resolveSongId } from './catalog';
import type { Song } from '../types/catalog';

/**
 * Real play counts, kept by the site's own counter at /api/plays
 * (a Netlify Function on Netlify, a PHP script on Hostinger).
 *
 * A play is counted once a song has actually been playing for PLAY_SECONDS,
 * and at most once per song per device every DEDUPE_MS, so pausing, skipping
 * or replaying does not inflate the numbers. When the counter can't be reached
 * (local preview, offline) counts stay empty and the UI simply shows none.
 */
export const PLAY_SECONDS = 10;
const DEDUPE_MS = 30 * 60 * 1000;
const SENT_KEY = 'bs:plays-sent:v1';
const REFRESH_MS = 5 * 60 * 1000;
const ENDPOINT = '/api/plays';

type Counts = Record<string, number>;
let counts: Counts = {};
let loaded = false;
let lastFetch = 0;
let inflight: Promise<void> | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function merge(raw: Counts) {
  // Counts recorded under an old (merged) song id are added to the song that was kept.
  const next: Counts = {};
  for (const [id, n] of Object.entries(raw)) {
    if (typeof n !== 'number' || n <= 0) continue;
    const cur = resolveSongId(id);
    next[cur] = (next[cur] ?? 0) + n;
  }
  return next;
}

export function refreshPlayCounts(force = false): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (inflight) return inflight;
  if (!force && Date.now() - lastFetch < REFRESH_MS) return Promise.resolve();
  lastFetch = Date.now();
  inflight = fetch(ENDPOINT, { headers: { Accept: 'application/json' } })
    .then((r) => (r.ok && r.headers.get('content-type')?.includes('json') ? r.json() : null))
    .then((body) => {
      if (body && body.counts && typeof body.counts === 'object') {
        // keep local increments that the (cached) server answer doesn't include yet
        const server = merge(body.counts);
        for (const [id, n] of Object.entries(counts)) if ((server[id] ?? 0) < n) server[id] = n;
        counts = server;
        loaded = true;
        emit();
      }
    })
    .catch(() => {})
    .finally(() => { inflight = null; });
  return inflight;
}

function readSent(): Record<string, number> {
  try { return JSON.parse(localStorage.getItem(SENT_KEY) || '{}') ?? {}; } catch { return {}; }
}
function writeSent(sent: Record<string, number>) {
  try { localStorage.setItem(SENT_KEY, JSON.stringify(sent)); } catch { /* private mode */ }
}

/** Count one play of a song (called by the player after PLAY_SECONDS of real playback). */
export function recordPlay(songId: string) {
  if (typeof window === 'undefined') return;
  const id = resolveSongId(songId);
  if (!getSong(id)) return;
  const now = Date.now();
  const sent = readSent();
  if (sent[id] && now - sent[id] < DEDUPE_MS) return;
  for (const [k, t] of Object.entries(sent)) if (now - t > DEDUPE_MS) delete sent[k];
  sent[id] = now;
  writeSent(sent);
  fetch(ENDPOINT, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }), keepalive: true,
  })
    .then((r) => (r.ok && r.headers.get('content-type')?.includes('json') ? r.json() : null))
    .then((body) => {
      if (body && typeof body.count === 'number') {
        counts = { ...counts, [id]: Math.max(body.count, counts[id] ?? 0) };
        loaded = true;
        emit();
      }
    })
    .catch(() => {});
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  void refreshPlayCounts();
  const onVisible = () => { if (document.visibilityState === 'visible') void refreshPlayCounts(); };
  document.addEventListener('visibilitychange', onVisible);
  return () => { listeners.delete(fn); document.removeEventListener('visibilitychange', onVisible); };
}
const getCounts = () => counts;
const getServerCounts = () => ({} as Counts);

/** All counts (empty until the counter answers). */
export function usePlayCounts(): { counts: Counts; loaded: boolean } {
  const c = useSyncExternalStore(subscribe, getCounts, getServerCounts);
  return { counts: c, loaded };
}

/** Plays of one song, or undefined while unknown. */
export function usePlayCount(songId: string): number | undefined {
  const { counts: c, loaded: l } = usePlayCounts();
  return l ? c[resolveSongId(songId)] ?? 0 : undefined;
}

/** Songs ordered by real plays on BhaktiSwaram. */
export function mostPlayed(c: Counts, n = 10): { song: Song; plays: number }[] {
  return Object.entries(c)
    .map(([id, plays]) => ({ song: getSong(id), plays }))
    .filter((x): x is { song: Song; plays: number } => !!x.song && x.plays > 0)
    .sort((a, b) => b.plays - a.plays || a.song.title.localeCompare(b.song.title))
    .slice(0, n);
}

/** "1,234" / "12.4K" style numbers in the visitor's language. */
export function formatPlays(n: number, locale: 'en' | 'ml') {
  return new Intl.NumberFormat(locale === 'ml' ? 'ml-IN' : 'en-IN', n >= 10000 ? { notation: 'compact', maximumFractionDigits: 1 } : {}).format(n);
}
