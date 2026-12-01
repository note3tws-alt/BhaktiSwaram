import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ListPlus, Pause, Play, Share2, TvMinimalPlay } from 'lucide-react';
import {
  artistNames, categoryLabel, coverFor, getAlbum, getDeity, getLanguage, getSong, relatedSongs, deityThumb } from '../services/catalog';
import { usePlayer } from '../context/PlayerContext';
import { useUI } from '../context/UIContext';
import { useToast } from '../context/ToastContext';
import { useSeo } from '../hooks/useSeo';
import { songMeta } from '../seo/meta';
import { formatTime } from '../lib/format';
import { Artwork } from '../components/ui/Artwork';
import { DemoBadge } from '../components/ui/DemoBadge';
import { Breadcrumbs } from '../components/ui/PageHeader';
import { Section } from '../components/ui/Section';
import { SongList } from '../components/music/SongRow';
import { FavouriteButton } from '../components/music/FavouriteButton';
import { buttonClass } from '../components/ui/Button';
import NotFoundPage from './NotFoundPage';

export default function SongPage() {
  const { id = '' } = useParams();
  if (!getSong(id)) return <NotFoundPage />;
  return <SongView key={id} id={id} />;
}

function SongView({ id }: { id: string }) {
  const song = getSong(id)!;
  const meta = useMemo(() => songMeta(song), [song]);
  useSeo(meta);
  const player = usePlayer();
  const ui = useUI();
  const toast = useToast();
  const deity = getDeity(song.deity);
  const album = song.albumId ? getAlbum(song.albumId) : undefined;
  const related = useMemo(() => relatedSongs(song, 8), [song]);
  const isCurrent = player.current?.id === song.id;
  const playing = isCurrent && player.status === 'playing';

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: song.title, url });
      else { await navigator.clipboard.writeText(url); toast('Link copied', 'success'); }
    } catch { /* cancelled */ }
  };

  return (
    <>
      <section className="relative overflow-hidden text-white" style={{ background: `linear-gradient(160deg, ${deity?.accent ?? '#4A0D18'}, #2A070E 70%)` }}>
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 pb-10 pt-8 md:flex-row md:items-end md:gap-10 md:px-6 md:pb-14">
          <Artwork src={coverFor(song)} alt={`${song.title} – ${deity?.name} devotional song artwork`} fallback={deityThumb(deity)} eager
            className="size-56 rounded-3xl shadow-[0_30px_60px_-20px_rgb(0_0_0/0.7)] ring-1 ring-gold/30 md:size-72" size={576} />
          <div className="min-w-0">
            <Breadcrumbs tone="dark" items={[{ to: '/', label: 'Home' }, { to: `/deities/${song.deity}`, label: deity?.name ?? '' }, { label: song.title }]} />
            <p className="mt-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-light">
              {categoryLabel[song.category]} {song.isDemo && <DemoBadge className="bg-gold-pale/90" />}
            </p>
            <h1 className="mt-1 font-display text-5xl font-bold leading-none md:text-7xl">{song.title}</h1>
            <p className="mt-3 text-white/75">
              <Link to={`/deities/${song.deity}`} className="font-semibold text-white hover:underline">{deity?.name}</Link>
              {' · '}{artistNames(song)}{' · '}
              <Link to={`/language/${song.language}`} className="hover:underline">{getLanguage(song.language)?.name}</Link>
              {' · '}{formatTime(song.durationSec)}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button onClick={() => player.playSong(song, [song, ...related])} className={buttonClass('gold', 'px-7 py-3 text-base')}>
                {playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />} {playing ? 'Pause' : 'Play'}
              </button>
              <FavouriteButton songId={song.id} title={song.title} tone="dark" size={22} className="!size-11 border border-white/25" />
              <button onClick={() => ui.openAddToPlaylist(song.id)} className="grid size-11 place-items-center rounded-full border border-white/25 hover:bg-white/10" aria-label="Add to playlist"><ListPlus size={20} /></button>
              <button onClick={share} className="grid size-11 place-items-center rounded-full border border-white/25 hover:bg-white/10" aria-label="Share"><Share2 size={19} /></button>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 pt-10 md:px-6 lg:grid-cols-[1fr_340px]">
        <div>
          <Section title="You may also like" id="related">
            <div className="rounded-3xl bg-ivory p-2 shadow-card ring-1 ring-sand-dark/60 md:p-4"><SongList songs={related} /></div>
          </Section>
        </div>
        <aside className="h-max rounded-3xl bg-ivory p-6 shadow-card ring-1 ring-sand-dark/60">
          <h2 className="font-display text-2xl font-bold text-maroon-deep">Song details</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4"><dt className="text-muted">Deity</dt><dd className="text-right font-semibold">{deity?.name}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-muted">Singer</dt><dd className="text-right font-semibold">{artistNames(song)}</dd></div>
            {album && <div className="flex justify-between gap-4"><dt className="text-muted">Album</dt><dd className="text-right font-semibold">{album.title}</dd></div>}
            <div className="flex justify-between gap-4"><dt className="text-muted">Language</dt><dd className="text-right font-semibold">{getLanguage(song.language)?.name}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-muted">Type</dt><dd className="text-right font-semibold">{categoryLabel[song.category]}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-muted">Duration</dt><dd className="text-right font-semibold">{formatTime(song.durationSec)}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-muted">Source</dt><dd className="text-right font-semibold">
              {song.youtubeId ? (
                <a href={`https://www.youtube.com/watch?v=${song.youtubeId}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-maroon hover:underline"><TvMinimalPlay size={14} /> {song.sourceChannel ?? 'YouTube'}</a>
              ) : 'BhaktiSwaram audio'}
            </dd></div>
          </dl>
          {song.tags.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-1.5">
              {song.tags.map((t) => <li key={t}><Link to={`/search?q=${encodeURIComponent(t)}`} className="rounded-full bg-sand px-3 py-1 text-xs font-semibold text-brown hover:bg-sand-dark">#{t}</Link></li>)}
            </ul>
          )}
          {song.license && <p className="mt-5 border-t border-sand-dark pt-4 text-xs text-muted">{song.license}</p>}
        </aside>
      </div>
    </>
  );
}
