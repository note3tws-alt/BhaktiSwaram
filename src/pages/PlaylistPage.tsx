import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { deityPhoto, getDeity, getPlaylist, playlistSongs } from '../services/catalog';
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
  return (
    <>
      <section className="relative overflow-hidden text-white" style={{ background: `linear-gradient(160deg, ${deity?.accent ?? '#4A0D18'}, #2A070E 70%)` }}>
        <div className="relative mx-auto flex max-w-7xl flex-col gap-6 px-4 pb-10 pt-8 md:flex-row md:items-end md:px-6 md:pb-12">
          <div className="md:hidden"><Breadcrumbs tone="dark" items={[{ to: '/', label: 'Home' }, { to: '/playlists', label: 'Playlists' }, { label: pl.title }]} /></div>
          <img src={deityPhoto(deity)} alt={`${deity?.name ?? ''} – traditional devotional painting`} width={240} height={320} className="aspect-[3/4] w-44 rounded-3xl object-cover object-top shadow-[0_30px_60px_-20px_rgb(0_0_0/0.7)] ring-1 ring-gold/30 md:w-56" />
          <div>
            <div className="hidden md:block"><Breadcrumbs tone="dark" items={[{ to: '/', label: 'Home' }, { to: '/playlists', label: 'Playlists' }, { label: pl.title }]} /></div>
            <p className="mt-3 text-xs font-bold uppercase tracking-[0.2em] text-gold-light">Curated playlist</p>
            <h1 className="mt-1 font-display text-5xl font-bold leading-none md:text-7xl">{pl.title}</h1>
            <p className="mt-3 max-w-xl text-white/75">{pl.description}</p>
            <p className="mt-2 text-sm text-white/55">{list.length} songs · {totalDuration(list.map((s) => s.durationSec))}</p>
            <div className="mt-6"><PlayAllBar songs={list} tone="dark" /></div>
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-4 pt-8 md:px-6">
        <div className="rounded-3xl bg-ivory p-2 shadow-card ring-1 ring-sand-dark/60 md:p-4"><SongList songs={list} /></div>
      </div>
    </>
  );
}
