import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ExternalLink, ListPlus, Pause, Play, Share2, ShieldAlert } from 'lucide-react';
import {
  artistNames, hasSinger, categoryLabel, coverFor, getAlbum, getDeity, getLanguage, getSong, relatedSongs, deityThumb, isPlayable, isDisabled, sourceUrl } from '../services/catalog';
import { useDisabledSongs } from '../services/contentStatus';
import { usePlayer } from '../context/PlayerContext';
import { useUI } from '../context/UIContext';
import { useLocale } from '../context/LocaleContext';
import { shareSong, whatsappUrl } from '../lib/share';
import { WhatsAppIcon } from '../components/ui/WhatsAppIcon';
import { useToast } from '../context/ToastContext';
import { useSeo } from '../hooks/useSeo';
import { songMeta } from '../seo/meta';
import { formatTime } from '../lib/format';
import { PlayCount } from '../components/music/PlayCount';
import { usePlayCount } from '../services/plays';
import { Artwork } from '../components/ui/Artwork';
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
  const L = useLocale();
  const { t } = L;
  const ml = L.locale === 'ml';
  const title = L.songTitle(song);
  const lang = getLanguage(song.language);
  const langName = ml ? lang?.nativeName : lang?.name;
  const singer = hasSinger(song);
  const deity = getDeity(song.deity);
  const album = song.albumId ? getAlbum(song.albumId) : undefined;
  const related = useMemo(() => relatedSongs(song, 8), [song]);
  useDisabledSongs();
  const playable = isPlayable(song);
  const disabled = isDisabled(song);
  const src = sourceUrl(song);
  const isCurrent = player.current?.id === song.id;
  const playing = isCurrent && player.status === 'playing';

  const share = async () => { if ((await shareSong(song)) === 'copied') toast(t('action.linkCopied'), 'success'); };

  return (
    <>
      <section className="relative overflow-hidden text-white" style={{ background: `linear-gradient(160deg, ${deity?.accent ?? '#4A0D18'}, #2A070E 70%)` }}>
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 pb-10 pt-8 md:flex-row md:items-end md:gap-10 md:px-6 md:pb-14">
          <Artwork src={coverFor(song)} alt={`${song.title} – ${deity?.name} devotional song artwork`} fallback={deityThumb(deity)} eager
            className="size-56 rounded-3xl shadow-[0_30px_60px_-20px_rgb(0_0_0/0.7)] ring-1 ring-gold/30 md:size-72" size={576} />
          <div className="min-w-0">
            <Breadcrumbs tone="dark" items={[{ to: '/', label: t('nav.home') }, { to: `/deities/${song.deity}`, label: L.deityName(deity) }, { label: title }]} />
            <p className="mt-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-light">
              {categoryLabel[song.category]}
            </p>
            <h1 className={`mt-1 font-bold ${ml && song.titleNative ? 'ml text-3xl leading-snug md:text-5xl' : 'font-display text-[2.6rem] leading-none md:text-7xl'}`}>{title}</h1>
            {song.titleNative && song.titleNative !== title && <p className={`mt-2 text-lg text-gold-pale ${ml ? '' : 'ml'}`}>{ml ? song.title : song.titleNative}</p>}
            <p className="mt-3 text-white/75">
              <Link to={`/deities/${song.deity}`} className="font-semibold text-white hover:underline">{L.deityName(deity)}</Link>
              {' · '}{artistNames(song)}{' · '}
              <Link to={`/language/${song.language}`} className="hover:underline">{langName}</Link>
              {' · '}{formatTime(song.durationSec)}
              <PlayCount songId={song.id} className="before:content-['_·_']" />
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {disabled ? (
                <span className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-3 text-sm font-semibold"><ShieldAlert size={18} /> {t('src.disabled')}</span>
              ) : playable ? (
                <button onClick={() => player.playSong(song, [song, ...related])} className={buttonClass('gold', 'px-7 py-3 text-base')}>
                  {playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />} {playing ? t('action.pause') : t('action.play')}
                </button>
              ) : src ? (
                <a href={src} target="_blank" rel="noopener noreferrer" className={buttonClass('gold', 'px-7 py-3 text-base')}>
                  <ExternalLink size={18} /> {t('src.open')}
                </a>
              ) : null}
              <FavouriteButton songId={song.id} title={title} tone="dark" size={22} className="!size-11 border border-white/25" />
              <button onClick={() => ui.openAddToPlaylist(song.id)} className="grid size-11 place-items-center rounded-full border border-white/25 hover:bg-white/10" aria-label={t('action.addToPlaylist')}><ListPlus size={20} /></button>
              <button onClick={share} className="grid size-11 place-items-center rounded-full border border-white/25 hover:bg-white/10" aria-label={t('action.share')}><Share2 size={19} /></button>
              <a href={whatsappUrl(song, L.locale)} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 rounded-full bg-[#25D366] px-4 text-sm font-semibold text-[#073b1c] hover:brightness-105" aria-label={t('action.whatsapp')}><WhatsAppIcon size={18} /> WhatsApp</a>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 pt-10 md:px-6 lg:grid-cols-[1fr_340px]">
        <div>
          <Section title={t('song.related')} id="related">
            <div className="rounded-3xl bg-ivory p-2 shadow-card ring-1 ring-sand-dark/60 md:p-4"><SongList songs={related} /></div>
          </Section>
        </div>
        <aside className="h-max rounded-3xl bg-ivory p-6 shadow-card ring-1 ring-sand-dark/60">
          <h2 className="font-display text-2xl font-bold text-maroon-deep">{t('action.details')}</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4"><dt className="text-muted">{t('song.deity')}</dt><dd className="text-right font-semibold"><Link to={`/deities/${song.deity}`} className="hover:underline">{L.deityName(deity)}</Link></dd></div>
            <div className="flex justify-between gap-4"><dt className="text-muted">{singer ? t('song.singer') : 'Label'}</dt><dd className="text-right font-semibold">{artistNames(song)}</dd></div>
            {album && <div className="flex justify-between gap-4"><dt className="text-muted">{t('song.album')}</dt><dd className="text-right font-semibold">{album.title}</dd></div>}
            <div className="flex justify-between gap-4"><dt className="text-muted">{t('song.language')}</dt><dd className="text-right font-semibold">{langName}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-muted">{t('explore.type')}</dt><dd className="text-right font-semibold">{categoryLabel[song.category]}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-muted">{t('song.duration')}</dt><dd className="text-right font-semibold">{formatTime(song.durationSec)}</dd></div>
            <PlaysRow songId={song.id} label={t('song.plays')} />
            <div className="flex justify-between gap-4"><dt className="text-muted">{t('song.source')}</dt><dd className="text-right font-semibold">
              {src && !disabled ? (
                <a href={src} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-maroon hover:underline"><ExternalLink size={14} /> {song.sourceChannel ? `YouTube · ${song.sourceChannel}` : 'YouTube'}</a>
              ) : song.sourceChannel ? `YouTube · ${song.sourceChannel}` : '—'}
            </dd></div>
          </dl>
          {song.tags.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-1.5">
              {song.tags.map((tag) => <li key={tag}><Link to={`/search?q=${encodeURIComponent(tag)}`} className="rounded-full bg-sand px-3 py-1 text-xs font-semibold text-brown hover:bg-sand-dark">#{tag}</Link></li>)}
            </ul>
          )}
          <div className="mt-5 border-t border-sand-dark pt-4 text-xs text-muted">
            {disabled ? <p className="font-semibold text-maroon-deep">{t('song.disabledNotice')} {t('src.disabledBody')}</p>
              : playable ? <p>{t('song.rightsVerified')} {song.license}</p>
              : <p>{t('song.rightsReview')}</p>}
            {song.sourceChannel && <p className="mt-2">{t('song.channelNote')}</p>}
            <p className="mt-2"><Link to={`/copyright?type=copyright&song=${song.id}#request`} className="font-semibold text-maroon hover:underline">{t('song.reportIssue')}</Link></p>
          </div>
        </aside>
      </div>
    </>
  );
}

/** Details row for the real play count; hidden when the counter can't be reached. */
function PlaysRow({ songId, label }: { songId: string; label: string }) {
  const n = usePlayCount(songId);
  if (n === undefined) return null;
  return (
    <div className="flex justify-between gap-4"><dt className="text-muted">{label}</dt>
      <dd className="text-right font-semibold"><PlayCount songId={songId} showZero /></dd></div>
  );
}
