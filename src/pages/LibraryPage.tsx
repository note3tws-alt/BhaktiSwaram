import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Clock, Heart, ListMusic } from 'lucide-react';
import { getSong } from '../services/catalog';
import { useLocale } from '../context/LocaleContext';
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
  { key: 'favourites', label: 'library.favourites', icon: Heart },
  { key: 'recent', label: 'library.recent', icon: Clock },
  { key: 'playlists', label: 'library.playlists', icon: ListMusic },
] as const;

export default function LibraryPage() {
  useSeo(meta);
  const lib = useLibrary();
  const { t } = useLocale();
  const [params, setParams] = useSearchParams();
  const tab = (params.get('tab') as (typeof tabs)[number]['key']) || 'favourites';
  const favs = useMemo(() => lib.favourites.map(getSong).filter(Boolean) as Song[], [lib.favourites]);
  const recent = useMemo(() => lib.recent.map((r) => getSong(r.songId)).filter(Boolean) as Song[], [lib.recent]);

  return (
    <div className="mx-auto max-w-7xl px-4 md:px-6">
      <PageHeader eyebrow="Library" title={t('library.title')} subtitle={t('library.subtitle')} />
      <div role="tablist" aria-label="Library sections" className="scroll-row !gap-2 -mx-4 mb-6 px-4 md:mx-0 md:flex md:px-0">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button key={key} role="tab" aria-selected={tab === key} aria-controls={`panel-${key}`} id={`tab-${key}`}
            onClick={() => setParams({ tab: key }, { replace: true })}
            className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold transition ${tab === key ? 'bg-maroon text-white shadow-card' : 'bg-ivory text-brown ring-1 ring-sand-dark hover:ring-gold'}`}>
            <Icon size={16} /> {t(label)}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === 'favourites' && (favs.length ? (
          <>
            <div className="mb-4"><PlayAllBar songs={favs} /></div>
            <div className="rounded-3xl bg-ivory p-2 shadow-card ring-1 ring-sand-dark/60 md:p-4">
              <SongList songs={favs} onRemove={(s) => lib.toggleFavourite(s.id)} removeLabel={t('action.removeFav')} />
            </div>
          </>
        ) : (
          <EmptyState icon={Heart} title={t('library.noFav')} action={<Link to="/explore" className={buttonClass('primary')}>{t('action.explore')}</Link>}>
            {t('library.noFavHint')}
          </EmptyState>
        ))}

        {tab === 'recent' && (recent.length ? (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <PlayAllBar songs={recent} />
              <button onClick={lib.clearRecent} className="text-sm font-semibold text-maroon hover:underline">{t('library.clearHistory')}</button>
            </div>
            <div className="rounded-3xl bg-ivory p-2 shadow-card ring-1 ring-sand-dark/60 md:p-4"><SongList songs={recent} numbered={false} /></div>
          </>
        ) : (
          <EmptyState icon={Clock} title={t('library.noRecent')} action={<Link to="/" className={buttonClass('primary')}>{t('action.listenNow')}</Link>}>
            {t('library.noRecentHint')}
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
                <EmptyState icon={ListMusic} title={t('playlists.create')}>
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
