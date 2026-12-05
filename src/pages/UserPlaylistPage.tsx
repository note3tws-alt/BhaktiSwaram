import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ListMusic, Pencil, Trash } from 'lucide-react';
import { getSong } from '../services/catalog';
import { useLibrary } from '../context/LibraryContext';
import { useToast } from '../context/ToastContext';
import { useSeo } from '../hooks/useSeo';
import { totalDuration } from '../lib/format';
import { SongList } from '../components/music/SongRow';
import { PlayAllBar } from '../components/music/PlayAllBar';
import { EmptyState } from '../components/ui/EmptyState';
import { Breadcrumbs } from '../components/ui/PageHeader';
import { buttonClass } from '../components/ui/Button';
import type { Song } from '../types/catalog';

export default function UserPlaylistPage() {
  const { id = '' } = useParams();
  const lib = useLibrary();
  const toast = useToast();
  const navigate = useNavigate();
  const pl = lib.playlists.find((p) => p.id === id);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(pl?.name ?? '');
  const [confirmDelete, setConfirmDelete] = useState(false);
  useSeo({ title: pl ? pl.name : 'Playlist', description: 'Your BhaktiSwaram playlist.', path: `/library/playlists/${id}`, noindex: true });
  const songs = useMemo(() => (pl?.songIds.map(getSong).filter(Boolean) as Song[]) ?? [], [pl]);

  if (!pl) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState icon={ListMusic} title="Playlist not found" action={<Link to="/library?tab=playlists" className={buttonClass('primary')}>Your playlists</Link>}>
          Playlists are saved on the device where you created them.
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 md:px-6">
      <div className="pt-6"><Breadcrumbs items={[{ to: '/', label: 'Home' }, { to: '/library?tab=playlists', label: 'Your Library' }, { label: pl.name }]} /></div>
      <header className="flex flex-col gap-6 py-8 md:flex-row md:items-end">
        <span className="grid size-44 shrink-0 place-items-center rounded-3xl bg-gradient-to-br from-maroon to-maroon-night text-gold-light shadow-lift"><ListMusic size={64} /></span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">Your playlist</p>
          {editing ? (
            <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (name.trim()) { lib.renamePlaylist(pl.id, name.trim()); setEditing(false); toast('Playlist renamed', 'success'); } }}>
              <label htmlFor="rename" className="sr-only">Playlist name</label>
              <input id="rename" autoFocus value={name} onChange={(e) => setName(e.target.value)} maxLength={60} className="flex-1 rounded-xl border border-sand-dark bg-ivory px-4 py-2 font-display text-3xl font-bold outline-none focus:border-gold" />
              <button className={buttonClass('primary')}>Save</button>
              <button type="button" onClick={() => setEditing(false)} className={buttonClass('ghost')}>Cancel</button>
            </form>
          ) : (
            <h1 className="mt-1 break-words font-display text-5xl font-bold text-maroon-deep md:text-6xl">{pl.name}</h1>
          )}
          <p className="mt-2 text-sm text-muted">{songs.length} songs · {totalDuration(songs.map((s) => s.durationSec))}</p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <PlayAllBar songs={songs} />
            <button onClick={() => { setName(pl.name); setEditing(true); }} className={buttonClass('ghost')}><Pencil size={16} /> Rename</button>
            {confirmDelete ? (
              <span className="flex items-center gap-2 text-sm">
                Delete this playlist?
                <button onClick={() => { lib.deletePlaylist(pl.id); toast('Playlist deleted', 'info'); navigate('/library?tab=playlists'); }} className="rounded-full bg-maroon px-4 py-2 font-semibold text-white">Delete</button>
                <button onClick={() => setConfirmDelete(false)} className="rounded-full px-3 py-2 font-semibold text-maroon">Keep</button>
              </span>
            ) : (
              <button onClick={() => setConfirmDelete(true)} className={buttonClass('ghost')}><Trash size={16} /> Delete</button>
            )}
          </div>
        </div>
      </header>
      {songs.length ? (
        <div className="rounded-3xl bg-ivory p-2 shadow-card ring-1 ring-sand-dark/60 md:p-4">
          <SongList songs={songs} onRemove={(s) => { lib.removeFromPlaylist(pl.id, s.id); toast('Removed from playlist', 'info'); }} />
        </div>
      ) : (
        <EmptyState icon={ListMusic} title="This playlist is empty" action={<Link to="/explore" className={buttonClass('primary')}>Find songs</Link>}>
          Use the ••• menu on any song and choose “Add to playlist”.
        </EmptyState>
      )}
    </div>
  );
}
