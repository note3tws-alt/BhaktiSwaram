/** Safe localStorage wrapper – never throws (private mode, quota, SSR). */
const PREFIX = 'bs:';

export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage unavailable – preferences simply won't persist */
  }
}

export const storageKey = (key: string) => PREFIX + key;
