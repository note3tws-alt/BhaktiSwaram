import { readJSON, writeJSON } from './storage';
import { resolveSongId } from './catalog';

const uniq = (ids: string[]) => [...new Set(ids.map(resolveSongId))];

export interface UserPlaylist {
  id: string;
  name: string;
  description?: string;
  songIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface RecentEntry { songId: string; playedAt: string }

export interface LibraryData {
  favourites: string[];
  recent: RecentEntry[];
  playlists: UserPlaylist[];
  recentSearches: string[];
}

/**
 * Repository abstraction for the user's library. The guest implementation
 * uses localStorage; a CloudLibraryRepository (Supabase, Firebase, own API)
 * can implement the same interface once accounts are introduced.
 */
export interface LibraryRepository {
  load(): LibraryData;
  save(data: LibraryData): void;
}

export const EMPTY_LIBRARY: LibraryData = { favourites: [], recent: [], playlists: [], recentSearches: [] };

export const LIBRARY_KEY = 'library:v1';

export class LocalLibraryRepository implements LibraryRepository {
  load(): LibraryData {
    const data = { ...EMPTY_LIBRARY, ...readJSON<Partial<LibraryData>>(LIBRARY_KEY, {}) };
    // Songs merged during duplicate clean-up keep working under their new id.
    const seen = new Set<string>();
    return {
      ...data,
      favourites: uniq(data.favourites),
      recent: data.recent
        .map((r) => ({ ...r, songId: resolveSongId(r.songId) }))
        .filter((r) => !seen.has(r.songId) && seen.add(r.songId)),
      playlists: data.playlists.map((p) => ({ ...p, songIds: uniq(p.songIds) })),
    };
  }
  save(data: LibraryData) {
    writeJSON(LIBRARY_KEY, data);
  }
}

export const newId = () =>
  (typeof crypto !== 'undefined' && 'randomUUID' in crypto)
    ? crypto.randomUUID().slice(0, 8)
    : Math.random().toString(36).slice(2, 10);
