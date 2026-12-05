import { useSyncExternalStore } from 'react';
import type { Song } from '../types/catalog';

/**
 * Small global store for the two playback-related dialogs:
 *  - "source": a song that is not played on BhaktiSwaram (rights not documented); shows
 *    title, artist, channel and a link to the original upload.
 *  - "consent": asks before the YouTube player is loaded for the first time (click-to-load).
 */
export type PlaybackDialog =
  | { kind: 'source'; song: Song }
  | { kind: 'consent'; onAccept: () => void }
  | null;

let current: PlaybackDialog = null;
const listeners = new Set<() => void>();
const set = (d: PlaybackDialog) => { current = d; listeners.forEach((l) => l()); };

export const openSourceDialog = (song: Song) => set({ kind: 'source', song });
export const openConsentDialog = (onAccept: () => void) => set({ kind: 'consent', onAccept });
export const closeDialog = () => set(null);
export const usePlaybackDialog = () =>
  useSyncExternalStore((fn) => { listeners.add(fn); return () => listeners.delete(fn); }, () => current, () => null);

// ---- YouTube consent (click-to-load) -------------------------------------------------------
const CONSENT_KEY = 'bs:yt-consent:v1';
let sessionConsent = false;
export function hasYouTubeConsent(): boolean {
  if (sessionConsent) return true;
  try { return localStorage.getItem(CONSENT_KEY) === 'yes'; } catch { return false; }
}
export function giveYouTubeConsent(remember: boolean) {
  sessionConsent = true;
  try { if (remember) localStorage.setItem(CONSENT_KEY, 'yes'); else localStorage.removeItem(CONSENT_KEY); } catch { /* private mode */ }
}
export function withdrawYouTubeConsent() {
  sessionConsent = false;
  try { localStorage.removeItem(CONSENT_KEY); } catch { /* private mode */ }
}
