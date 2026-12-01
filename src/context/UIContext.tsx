import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

interface UIApi {
  searchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;
  addToPlaylistSongId: string | null;
  openAddToPlaylist: (songId: string) => void;
  closeAddToPlaylist: () => void;
}

const UIContext = createContext<UIApi | null>(null);

export function UIProvider({ children }: { children: ReactNode }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [addToPlaylistSongId, setSongId] = useState<string | null>(null);
  const openSearch = useCallback(() => setSearchOpen(true), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const openAddToPlaylist = useCallback((id: string) => setSongId(id), []);
  const closeAddToPlaylist = useCallback(() => setSongId(null), []);
  const value = useMemo(
    () => ({ searchOpen, openSearch, closeSearch, addToPlaylistSongId, openAddToPlaylist, closeAddToPlaylist }),
    [searchOpen, openSearch, closeSearch, addToPlaylistSongId, openAddToPlaylist, closeAddToPlaylist],
  );
  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error('useUI must be used inside UIProvider');
  return ctx;
}
