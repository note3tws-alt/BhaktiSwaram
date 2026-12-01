import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { collections, deityPhoto, getDeity, getPlaylist, playlistSongs } from '../services/catalog';
import { useLocale } from '../context/LocaleContext';
import { Section } from '../components/ui/Section';
import { PlaylistCard } from '../components/music/PlaylistCard';
import { EmptyState } from '../components/ui/EmptyState';
import { ListMusic } from 'lucide-react';
import { useSeo } from '../hooks/useSeo';
import { playlistMeta } from '../seo/meta';
import { totalDuration } from '../lib/format';
import { SongList } from '../components/music/SongRow';
import { PlayAllBar } from '../components/music/PlayAllBar';
import { Breadcrumbs } from '../components/ui/PageHeader';
import NotFoundPage from './NotFoundPage';

export default function PlaylistPage() {
  const { slug = '' } = useParams();
  const pl = getPlaylist(slug);
  if (!pl) return <NotFoundPage />;
  return <PlaylistView key={slug} slug={slug} />;
}

function PlaylistView({ slug }: { slug: string }) {
  const pl = getPlaylist(slug)!;
  const meta = useMemo(() => playlistMeta(pl), [pl]);
  useSeo(meta);
  const list = useMemo(() => playlistSongs(pl), [pl]);
  const deity = getDeity(pl.theme);
  const L = useLocale();
  const { t } = L;
  const ml = L.locale === 'ml';
  const title = L.playlistTitle(pl);
  const related = collections.filter((c) => c.slug !== pl.slug && (c.theme === pl.theme || c.kind === pl.kind)).slice(0, 8);
  const crumbs = [{ to: '/', label: t('nav.home') }, { to: '/playlists', label: t('nav.collections') }, { label: title }];
  return (
    <>
      <section className="relative overflow-hidden text-white" style={{ background: `linear-gradient(160deg, ${deity?.accent ?? '#4A0D18'}, #2A070E 70%)` }}>
        <div className="relative mx-auto flex max-w-7xl flex-col gap-6 px-4 pb-10 pt-8 md:flex-row md:items-end md:px-6 md:pb-12">
          <div className="md:hidden"><Breadcrumbs tone="dark" items={crumbs} /></div>
          <img src={deityPhoto(deity)} alt={`${deity?.name ?? ''} – ${t('deity.painting')}`} width={240} height={320} className="aspect-[3/4] w-44 rounded-t-[999px] rounded-b-3xl border-2 border-gold/50 object-cover object-top shadow-[0_30px_60px_-20px_rgb(0_0_0/0.7)] ring-1 ring-gold/30 md:w-56" />
          <div>
            <div className="hidden md:block"><Breadcrumbs tone="dark" items={crumbs} /></div>
            <p className="mt-3 text-xs font-bold uppercase tracking-[0.2em] text-gold-light">{t('playlists.curated')}</p>
            <h1 className={`mt-1 font-bold ${ml ? 'ml text-4xl leading-tight md:text-6xl' : 'font-display text-5xl leading-none md:text-7xl'}`}>{title}</h1>
            {!ml && pl.titleMl && <p className="ml mt-2 text-lg text-gold-pale">{pl.titleMl}</p>}
            <p className={`mt-3 max-w-xl text-white/75 ${ml ? 'ml' : ''}`}>{L.playlistDescription(pl)}</p>
            <p className="mt-2 text-sm text-white/55">{t('unit.songs', { n: list.length })} · {totalDuration(list.map((s) => s.durationSec))}</p>
            <div className="mt-6"><PlayAllBar songs={list} tone="dark" /></div>
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-4 pt-8 md:px-6">
        {list.length ? (
          <div className="rounded-3xl bg-ivory p-2 shadow-card ring-1 ring-sand-dark/60 md:p-4"><SongList songs={list} /></div>
        ) : (
          <EmptyState icon={ListMusic} title={t('deity.soon')}>BhaktiSwaram only streams official or licensed recordings.</EmptyState>
        )}
        {related.length > 0 && (
          <Section title={t('deity.related')} id="related" to="/playlists">
            <div className="scroll-row -mx-4 px-4 md:mx-0 md:px-0">{related.map((p) => <PlaylistCard key={p.slug} playlist={p} />)}</div>
          </Section>
        )}
      </div>
    </>
  );
}
