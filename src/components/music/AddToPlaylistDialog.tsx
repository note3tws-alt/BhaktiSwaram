import { useEffect, useRef, useState } from 'react';
import { Check, ListMusic, Plus, X } from 'lucide-react';
import { useUI } from '../../context/UIContext';
import { useLibrary } from '../../context/LibraryContext';
import { useToast } from '../../context/ToastContext';
import { getSong } from '../../services/catalog';

export function AddToPlaylistDialog() {
  const { addToPlaylistSongId: songId, closeAddToPlaylist } = useUI();
  const lib = useLibrary();
  const toast = useToast();
  const [name, setName] = useState('');
  const dialogRef = useRef<HTMLDivElement>(null);
  const song = songId ? getSong(songId) : null;

  useEffect(() => {
    if (!songId) return;
    setName('');
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeAddToPlaylist();
    window.addEventListener('keydown', onKey);
    dialogRef.current?.querySelector<HTMLElement>('input, button')?.focus();
    return () => window.removeEventListener('keydown', onKey);
  }, [songId, closeAddToPlaylist]);

  if (!song) return null;

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const pl = lib.createPlaylist(name, [song.id]);
    toast(`Added to “${pl.name}”`, 'success');
    closeAddToPlaylist();
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-maroon-night/60 backdrop-blur-sm sm:items-center" onClick={closeAddToPlaylist}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="atp-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md animate-fade-up rounded-t-3xl bg-ivory p-5 shadow-lift sm:rounded-3xl"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 id="atp-title" className="font-display text-2xl font-bold text-maroon-deep">Add to playlist</h2>
            <p className="text-sm text-muted">{song.title}</p>
          </div>
          <button onClick={closeAddToPlaylist} aria-label="Close" className="grid size-9 place-items-center rounded-full hover:bg-sand"><X size={18} /></button>
        </div>
        <form onSubmit={create} className="flex gap-2">
          <label htmlFor="new-pl" className="sr-only">New playlist name</label>
          <input
            id="new-pl"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="New playlist name"
            maxLength={60}
            className="flex-1 rounded-full border border-sand-dark bg-white px-4 py-2.5 text-sm outline-none focus:border-gold"
          />
          <button type="submit" disabled={!name.trim()} className="inline-flex items-center gap-1 rounded-full bg-maroon px-4 text-sm font-semibold text-white disabled:opacity-40">
            <Plus size={16} /> Create
          </button>
        </form>
        <ul className="mt-4 max-h-72 space-y-1 overflow-y-auto">
          {lib.playlists.length === 0 && <li className="py-6 text-center text-sm text-muted">You haven’t created any playlists yet.</li>}
          {lib.playlists.map((p) => {
            const has = p.songIds.includes(song.id);
            return (
              <li key={p.id}>
                <button
                  disabled={has}
                  onClick={() => { lib.addToPlaylist(p.id, song.id); toast(`Added to “${p.name}”`, 'success'); closeAddToPlaylist(); }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-sand/70 disabled:opacity-60"
                >
                  <span className="grid size-10 place-items-center rounded-lg bg-sand text-maroon"><ListMusic size={18} /></span>
                  <span className="flex-1">
                    <span className="block font-semibold">{p.name}</span>
                    <span className="text-xs text-muted">{p.songIds.length} songs</span>
                  </span>
                  {has && <Check size={18} className="text-gold" aria-label="Already added" />}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
