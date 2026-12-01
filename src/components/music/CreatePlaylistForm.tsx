import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { useToast } from '../../context/ToastContext';

export function CreatePlaylistForm() {
  const lib = useLibrary();
  const toast = useToast();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) return;
        const pl = lib.createPlaylist(name);
        toast(`Created “${pl.name}”`, 'success');
        setName('');
        navigate(`/library/playlists/${pl.id}`);
      }}
      className="flex max-w-md gap-2"
    >
      <label htmlFor="create-pl" className="sr-only">Playlist name</label>
      <input id="create-pl" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="Name your playlist, e.g. Sandhya Prayers"
        className="flex-1 rounded-full border border-sand-dark bg-ivory px-4 py-2.5 text-sm outline-none focus:border-gold" />
      <button type="submit" disabled={!name.trim()} className="inline-flex items-center gap-1.5 rounded-full bg-maroon px-5 text-sm font-semibold text-white disabled:opacity-40">
        <Plus size={16} /> Create
      </button>
    </form>
  );
}
