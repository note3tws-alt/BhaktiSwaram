import { playlists } from '../services/catalog';
import { useLibrary } from '../context/LibraryContext';
import { useSeo } from '../hooks/useSeo';
import { playlistsMeta } from '../seo/meta';
import { PageHeader } from '../components/ui/PageHeader';
import { PlaylistCard } from '../components/music/PlaylistCard';
import { Section } from '../components/ui/Section';
import { CreatePlaylistForm } from '../components/music/CreatePlaylistForm';
import { UserPlaylistCard } from '../components/music/UserPlaylistCard';

const meta = playlistsMeta();

export default function PlaylistsPage() {
  useSeo(meta);
  const lib = useLibrary();
  return (
    <div className="mx-auto max-w-7xl px-4 md:px-6">
      <PageHeader eyebrow="Playlists" title="Devotional Playlists" subtitle="Curated collections for every moment of prayer – and your own playlists." />
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
        {playlists.map((p) => <PlaylistCard key={p.slug} playlist={p} className="!w-full" />)}
      </div>
      <Section title="Your Playlists" subtitle="Saved on this device – no sign-up needed." id="your-playlists">
        <CreatePlaylistForm />
        {lib.playlists.length > 0 && (
          <div className="scroll-row mt-6 -mx-4 px-4 md:mx-0 md:px-0">{lib.playlists.map((p) => <UserPlaylistCard key={p.id} playlist={p} />)}</div>
        )}
      </Section>
    </div>
  );
}
