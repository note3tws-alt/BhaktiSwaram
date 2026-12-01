import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  LIBRARY_KEY, LocalLibraryRepository, newId, type LibraryData, type LibraryRepository, type UserPlaylist,
} from '../services/library';
import { storageKey } from '../services/storage';

interface LibraryApi extends LibraryData {
  isFavourite: (id: string) => boolean;
  toggleFavourite: (id: string) => void;
  addRecent: (id: string) => void;
  clearRecent: () => void;
  createPlaylist: (name: string, songIds?: string[]) => UserPlaylist;
  renamePlaylist: (id: string, name: string) => void;
  deletePlaylist: (id: string) => void;
  addToPlaylist: (playlistId: string, songId: string) => boolean;
  removeFromPlaylist: (playlistId: string, songId: string) => void;
  addRecentSearch: (q: string) => void;
  clearRecentSearches: () => void;
}

const LibraryContext = createContext<LibraryApi | null>(null);

export function LibraryProvider({ children, repository }: { children: ReactNode; repository?: LibraryRepository }) {
  const repo = useRef<LibraryRepository>(repository ?? new LocalLibraryRepository()).current;
  const [data, setData] = useState<LibraryData>(() => repo.load());

  const update = useCallback((fn: (d: LibraryData) => LibraryData) => {
    setData((prev) => {
      const next = fn(prev);
      repo.save(next);
      return next;
    });
  }, [repo]);

  // Keep multiple open tabs in sync.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => { if (e.key === storageKey(LIBRARY_KEY)) setData(repo.load()); };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [repo]);

  const api = useMemo<LibraryApi>(() => {
    const now = () => new Date().toISOString();
    return {
      ...data,
      isFavourite: (id) => data.favourites.includes(id),
      toggleFavourite: (id) => update((d) => ({
        ...d,
        favourites: d.favourites.includes(id) ? d.favourites.filter((f) => f !== id) : [id, ...d.favourites],
      })),
      addRecent: (id) => update((d) => ({
        ...d,
        recent: [{ songId: id, playedAt: now() }, ...d.recent.filter((r) => r.songId !== id)].slice(0, 50),
      })),
      clearRecent: () => update((d) => ({ ...d, recent: [] })),
      createPlaylist: (name, songIds = []) => {
        const pl: UserPlaylist = { id: newId(), name: name.trim() || 'My playlist', songIds, createdAt: now(), updatedAt: now() };
        update((d) => ({ ...d, playlists: [pl, ...d.playlists] }));
        return pl;
      },
      renamePlaylist: (id, name) => update((d) => ({
        ...d, playlists: d.playlists.map((p) => (p.id === id ? { ...p, name, updatedAt: now() } : p)),
      })),
      deletePlaylist: (id) => update((d) => ({ ...d, playlists: d.playlists.filter((p) => p.id !== id) })),
      addToPlaylist: (pid, sid) => {
        const pl = data.playlists.find((p) => p.id === pid);
        if (!pl || pl.songIds.includes(sid)) return false;
        update((d) => ({
          ...d, playlists: d.playlists.map((p) => (p.id === pid ? { ...p, songIds: [...p.songIds, sid], updatedAt: now() } : p)),
        }));
        return true;
      },
      removeFromPlaylist: (pid, sid) => update((d) => ({
        ...d, playlists: d.playlists.map((p) => (p.id === pid ? { ...p, songIds: p.songIds.filter((s) => s !== sid), updatedAt: now() } : p)),
      })),
      addRecentSearch: (q) => {
        const t = q.trim();
        if (t.length < 2) return;
        update((d) => ({ ...d, recentSearches: [t, ...d.recentSearches.filter((s) => s.toLowerCase() !== t.toLowerCase())].slice(0, 8) }));
      },
      clearRecentSearches: () => update((d) => ({ ...d, recentSearches: [] })),
    };
  }, [data, update]);

  return <LibraryContext.Provider value={api}>{children}</LibraryContext.Provider>;
}

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error('useLibrary must be used inside LibraryProvider');
  return ctx;
}
