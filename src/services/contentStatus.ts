import { useSyncExternalStore } from 'react';
import { setDisabledSongs } from './catalog';

/**
 * Songs disabled at runtime while a copyright complaint is investigated.
 * /api/content-status returns only song ids (never complainant details). The site owner
 * adds or removes ids through the private admin page; the change takes effect without a
 * rebuild. A permanent decision is then recorded in rights.json (dispute / manualStatus).
 */
let disabled: string[] = [];
let started = false;
const listeners = new Set<() => void>();

function load() {
  if (started || typeof window === 'undefined') return;
  started = true;
  fetch('/api/content-status', { headers: { Accept: 'application/json' } })
    .then((r) => (r.ok && r.headers.get('content-type')?.includes('json') ? r.json() : null))
    .then((body) => {
      if (body && Array.isArray(body.disabled)) {
        disabled = body.disabled.filter((x: unknown) => typeof x === 'string');
        setDisabledSongs(disabled);
        listeners.forEach((l) => l());
      }
    })
    .catch(() => {});
}

export function useDisabledSongs(): string[] {
  return useSyncExternalStore((fn) => { listeners.add(fn); load(); return () => listeners.delete(fn); }, () => disabled, () => disabled);
}
