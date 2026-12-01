import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Clock, Heart, ListMusic } from 'lucide-react';
import { getSong } from '../services/catalog';
import { useLibrary } from '../context/LibraryContext';
import { useSeo } from '../hooks/useSeo';
import { libraryMeta } from '../seo/meta';
import { PageHeader } from '../components/ui/PageHeader';
import { SongList } from '../components/music/SongRow';
import { PlayAllBar } from '../components/music/PlayAllBar';
import { EmptyState } from '../components/ui/EmptyState';
import { CreatePlaylistForm } from '../components/music/CreatePlaylistForm';
import { UserPlaylistCard } from '../components/music/UserPlaylistCard';
import { buttonClass } from '../components/ui/Button';
import type { Song } from '../types/catalog';

const meta = libraryMeta();
const tabs = [
  { key: 'favourites', label: 'Favourites', icon: Heart },
  { key: 'recent', label: 'Recently played', icon: Clock },
  { key: 'playlists', label: 'Your playlists', icon: ListMusic },
] as const;

export default function LibraryPage() {
  useSeo(meta);
  const lib = useLibrary();
  const [params, setParams] = useSearchParams();
  const tab = (params.get('tab') as (typeof tabs)[number]['key']) || 'favourites';
  const favs = useMemo(() => lib.favourites.map(getSong).filter(Boolean) as Song[], [lib.favourites]);
  const recent = useMemo(() => lib.recent.map((r) => getSong(r.songId)).filter(Boolean) as Song[], [lib.recent]);

  return (
    <div className="mx-auto max-w-7xl px-4 md:px-6">
      <PageHeader eyebrow="Your Library" title="Your Library" subtitle="Favourites, playlists and listening history are saved on this device – no account needed." />
      <div role="tablist" aria-label="Library sections" className="scroll-row !gap-2 -mx-4 mb-6 px-4 md:mx-0 md:flex md:px-0">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button key={key} role="tab" aria-selected={tab === key} aria-controls={`panel-${key}`} id={`tab-${key}`}
            onClick={() => setParams({ tab: key }, { replace: true })}
            className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold transition ${tab === key ? 'bg-maroon text-white shadow-card' : 'bg-ivory text-brown ring-1 ring-sand-dark hover:ring-gold'}`}>
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === 'favourites' && (favs.length ? (
          <>
            <div className="mb-4"><PlayAllBar songs={favs} /></div>
            <div className="rounded-3xl bg-ivory p-2 shadow-card ring-1 ring-sand-dark/60 md:p-4">
              <SongList songs={favs} onRemove={(s) => lib.toggleFavourite(s.id)} removeLabel="Remove from favourites" />
            </div>
          </>
        ) : (
          <EmptyState icon={Heart} title="No favourites yet" action={<Link to="/explore" className={buttonClass('primary')}>Explore music</Link>}>
            Tap the heart on any song to keep it here for quick listening.
          </EmptyState>
        ))}

        {tab === 'recent' && (recent.length ? (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <PlayAllBar songs={recent} />
              <button onClick={lib.clearRecent} className="text-sm font-semibold text-maroon hover:underline">Clear history</button>
            </div>
            <div className="rounded-3xl bg-ivory p-2 shadow-card ring-1 ring-sand-dark/60 md:p-4"><SongList songs={recent} numbered={false} /></div>
          </>
        ) : (
          <EmptyState icon={Clock} title="Nothing played yet" action={<Link to="/" className={buttonClass('primary')}>Start listening</Link>}>
            Songs you play will appear here so you can return to them anytime.
          </EmptyState>
        ))}

        {tab === 'playlists' && (
          <div>
            <CreatePlaylistForm />
            {lib.playlists.length ? (
              <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
                {lib.playlists.map((p) => <UserPlaylistCard key={p.id} playlist={p} />)}
              </div>
            ) : (
              <div className="mt-8">
                <EmptyState icon={ListMusic} title="Create your first playlist">
                  Build playlists for morning prayer, evening aarti or your Sabarimala journey.
                </EmptyState>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
