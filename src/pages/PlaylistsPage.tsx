import { collections, playlists } from '../services/catalog';
import { useLocale } from '../context/LocaleContext';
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
  const { t } = useLocale();
  const others = playlists.filter((p) => p.kind !== 'collection');
  return (
    <div className="mx-auto max-w-7xl px-4 md:px-6">
      <PageHeader eyebrow="Collections" title={t('playlists.title')} subtitle={t('playlists.subtitle')} />
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
        {collections.map((p) => <PlaylistCard key={p.slug} playlist={p} className="!w-full" />)}
      </div>
      <Section title={t('nav.playlists')} id="deity-playlists">
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
          {others.map((p) => <PlaylistCard key={p.slug} playlist={p} className="!w-full" />)}
        </div>
      </Section>
      <Section title={t('playlists.yours')} subtitle={t('playlists.yoursSub')} id="your-playlists">
        <CreatePlaylistForm />
        {lib.playlists.length > 0 && (
          <div className="scroll-row mt-6 -mx-4 px-4 md:mx-0 md:px-0">{lib.playlists.map((p) => <UserPlaylistCard key={p.id} playlist={p} />)}</div>
        )}
      </Section>
    </div>
  );
}
