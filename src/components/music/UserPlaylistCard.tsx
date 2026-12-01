import { Link } from 'react-router-dom';
import { ListMusic } from 'lucide-react';
import type { UserPlaylist } from '../../services/library';
import { smallCoverFor, getSong } from '../../services/catalog';

export function UserPlaylistCard({ playlist }: { playlist: UserPlaylist }) {
  const covers = playlist.songIds.slice(0, 4).map((id) => getSong(id)).filter(Boolean).map((s) => smallCoverFor(s!));
  return (
    <Link to={`/library/playlists/${playlist.id}`} className="group block w-44 md:w-52">
      <div className="grid aspect-square grid-cols-2 overflow-hidden rounded-2xl bg-maroon shadow-card ring-1 ring-gold/20 transition group-hover:-translate-y-1 group-hover:shadow-lift">
        {covers.length >= 4 ? covers.map((c, i) => <img key={i} src={c} alt="" loading="lazy" className="size-full object-cover" />) : (
          <span className="col-span-2 grid place-items-center text-gold-light"><ListMusic size={44} /></span>
        )}
      </div>
      <h3 className="mt-2.5 truncate font-semibold">{playlist.name}</h3>
      <p className="text-xs text-muted">{playlist.songIds.length} songs · Your playlist</p>
    </Link>
  );
}
